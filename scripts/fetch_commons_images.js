const fs = require('fs');
const path = require('path');
const { DECK_QUERIES } = require('./data/commons_queries');

const slidesPath = 'lib/teachingSlidesData.ts';
const raw = fs.readFileSync(slidesPath, 'utf8');
const match = raw.match(/(export const NAKDHAMMA_TRI_DECKS:\s*SlideDeck\[\]\s*=\s*)(\[[\s\S]*\])(;[\s]*)$/);
if (!match) {
  console.error('Could not parse NAKDHAMMA_TRI_DECKS');
  process.exit(1);
}

const prefix = raw.slice(0, match.index) + match[1];
const decks = JSON.parse(match[2]);

const FALLBACK_POOLS = {
  dhamma: [
    'Thai Buddhist temple Wat architecture',
    'Buddha statue Thailand temple gold',
    'Lotus flower Buddhist pond Thailand',
    'Thai Buddhist mural painting Wat',
    'Dharmachakra Thailand temple',
    'Thai monastery garden peace'
  ],
  buddha: [
    'Buddhist archaeological site India stupa',
    'Gandhara Buddha relief museum',
    'Thai Buddhist mural life of Buddha',
    'Ancient stupa Nepal India Buddhism',
    'Amaravati or Bharhut Buddhist sculpture'
  ],
  ceremony: [
    'Buddhist ceremony Thailand Wat',
    'Thai temple candle incense altar',
    'Thai monks chanting ceremony',
    'Tak Bat Buddhist alms Thailand'
  ],
  vinai: [
    'Thai Buddhist monk saffron robe',
    'Ubosot Wat ordination hall Thailand',
    'Ancient Pali Buddhist scripture palm leaf',
    'Thai monastery architecture peaceful'
  ],
  kratu: [
    'Thai Buddhist palm leaf manuscript',
    'Thai calligraphy golden temple mural',
    'Buddhist temple library Hor Trai Thailand'
  ]
};

const USER_AGENT = 'NakdhammaLearningApp/1.0 (https://localhost:3000; educational-dhamma-study)';
const searchCache = new Map();

async function searchCommons(query) {
  if (searchCache.has(query)) return searchCache.get(query);

  const q = encodeURIComponent(query);
  const url = `https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrnamespace=6&gsrsearch=${q}&gsrlimit=15&prop=imageinfo&iiprop=url|size|mime|extmetadata&iiurlwidth=960&format=json&origin=*`;

  for (let attempt = 0; attempt < 3; attempt++) {
    const res = await fetch(url, { headers: { 'User-Agent': USER_AGENT } });
    if (res.status === 429 || res.status >= 500) {
      await new Promise(r => setTimeout(r, 1200 * (attempt + 1)));
      continue;
    }
    if (!res.ok) throw new Error(`HTTP ${res.status} searching "${query}"`);
    const data = await res.json();
    const pages = Object.values(data.query?.pages || {});
    const valid = pages
      .map(p => {
        const info = p.imageinfo?.[0];
        if (!info || !info.thumburl) return null;
        const mime = info.mime || '';
        if (!['image/jpeg', 'image/png', 'image/webp'].includes(mime)) return null;
        if ((info.width || 0) < 480 || (info.height || 0) < 300) return null;
        const tLower = p.title.toLowerCase();
        if (tLower.includes('map') || tLower.includes('logo') || tLower.includes('icon') || tLower.includes('flag') || tLower.includes('coat_of_arms') || tLower.includes('chart')) return null;

        const meta = info.extmetadata || {};
        const artistRaw = (meta.Artist?.value || meta.Credit?.value || 'Wikimedia Commons contributor')
          .replace(/<[^>]+>/g, ' ')
          .replace(/\s+/g, ' ')
          .trim();
        const artist = artistRaw.length > 60 ? artistRaw.slice(0, 57) + '...' : artistRaw;
        const license = (meta.LicenseShortName?.value || 'Wikimedia Commons License').trim();
        const descRaw = (meta.ObjectName?.value || meta.ImageDescription?.value || p.title.replace(/^File:/, '').replace(/\.[^.]+$/, '').replace(/_/g, ' '))
          .replace(/<[^>]+>/g, ' ')
          .replace(/\s+/g, ' ')
          .trim();

        return {
          title: p.title,
          thumburl: info.thumburl,
          descriptionurl: info.descriptionurl || `https://commons.wikimedia.org/wiki/${encodeURIComponent(p.title.replace(/ /g, '_'))}`,
          mime,
          artist,
          license,
          desc: descRaw.length > 120 ? descRaw.slice(0, 117) + '...' : descRaw
        };
      })
      .filter(Boolean);

    searchCache.set(query, valid);
    return valid;
  }
  return [];
}

async function downloadFile(url, dest) {
  for (let attempt = 0; attempt < 4; attempt++) {
    const res = await fetch(url, { headers: { 'User-Agent': USER_AGENT } });
    if (res.status === 429 || res.status >= 500) {
      await new Promise(r => setTimeout(r, 1500 * (attempt + 1)));
      continue;
    }
    if (!res.ok) throw new Error(`Download HTTP ${res.status} for ${url}`);
    const buf = Buffer.from(await res.arrayBuffer());
    if (buf.length < 1500) throw new Error(`File too small (${buf.length} bytes) for ${url}`);
    fs.writeFileSync(dest, buf);
    return buf.length;
  }
  throw new Error(`Failed after retries: ${url}`);
}

async function run() {
  const outDir = path.join('public', 'commons');
  fs.mkdirSync(outDir, { recursive: true });

  const usedTitles = new Set();
  const tasks = [];

  // Phase 1: Search & assign unique Wikimedia image per slide
  for (const deck of decks) {
    const queries = DECK_QUERIES[deck.id] || [];
    const subjectFallbacks = FALLBACK_POOLS[deck.subjectId] || FALLBACK_POOLS.dhamma;

    for (let i = 0; i < deck.slides.length; i++) {
      const slide = deck.slides[i];
      const primaryQuery = queries[i] || queries[i % Math.max(1, queries.length)] || subjectFallbacks[0];
      const candidateQueries = [
        primaryQuery,
        ...subjectFallbacks
      ];

      let chosen = null;
      for (const q of candidateQueries) {
        const results = await searchCommons(q);
        const pick = results.find(r => !usedTitles.has(r.title));
        if (pick) {
          chosen = pick;
          usedTitles.add(pick.title);
          break;
        }
      }

      if (!chosen) {
        console.error(`No unique image found for ${deck.id} slide ${slide.id} (${slide.title})`);
        process.exit(1);
      }

      const ext = chosen.mime === 'image/png' ? 'png' : chosen.mime === 'image/webp' ? 'webp' : 'jpg';
      const filename = `${deck.id}-s${slide.id}.${ext}`;
      const localRelUrl = `/commons/${filename}`;
      const destPath = path.join(outDir, filename);

      tasks.push({ deck, slide, chosen, localRelUrl, destPath });
    }
  }

  console.log(`Matched ${tasks.length} UNIQUE Wikimedia Commons images across ${decks.length} decks!`);

  // Phase 2: Polite download (batches of 5 with tiny delay so Wikimedia never rate-limits)
  let ok = 0;
  let totalBytes = 0;
  const batchSize = 5;
  for (let i = 0; i < tasks.length; i += batchSize) {
    const batch = tasks.slice(i, i + batchSize);
    await Promise.all(
      batch.map(async (t) => {
        if (!fs.existsSync(t.destPath) || fs.statSync(t.destPath).size < 1500) {
          const sz = await downloadFile(t.chosen.thumburl, t.destPath);
          totalBytes += sz;
        }
        t.slide.imageUrl = t.localRelUrl;
        t.slide.imageSourceUrl = t.chosen.descriptionurl;
        t.slide.imageCaption = `${t.slide.title} · ที่มา: Wikimedia Commons ("${t.chosen.desc}" โดย ${t.chosen.artist}, สัญญาอนุญาต ${t.chosen.license})`;
        ok++;
      })
    );
    if (i % 25 === 0) {
      console.log(`Downloaded ${ok}/${tasks.length}...`);
    }
    await new Promise(r => setTimeout(r, 250));
  }

  // Remove old public/illustrations SVGs
  const oldSvgDir = path.join('public', 'illustrations');
  if (fs.existsSync(oldSvgDir)) {
    fs.rmSync(oldSvgDir, { recursive: true, force: true });
    console.log('Removed old public/illustrations SVG directory.');
  }

  fs.writeFileSync(slidesPath, prefix + JSON.stringify(decks, null, 2) + ';\n', 'utf8');
  console.log(`DONE! Saved ${ok} unique Wikimedia Commons images (${(totalBytes / 1024 / 1024).toFixed(2)} MB) and updated lib/teachingSlidesData.ts.`);
}

run().catch(e => {
  console.error('Error:', e);
  process.exit(1);
});
