const fs = require('fs');
const path = require('path');
const { NEW_DECKS } = require('./data/tri_enrichment_decks');
const { EXTRA_SLIDES, IMAGE_MAP } = require('./data/tri_enrichment_slides');

const slidesPath = 'lib/teachingSlidesData.ts';
const raw = fs.readFileSync(slidesPath, 'utf8');
const match = raw.match(/(export const NAKDHAMMA_TRI_DECKS:\s*SlideDeck\[\]\s*=\s*)(\[[\s\S]*\])(;[\s]*)$/);

if (!match) {
  console.error('Could not parse NAKDHAMMA_TRI_DECKS in lib/teachingSlidesData.ts');
  process.exit(1);
}

const prefix = raw.slice(0, match.index) + match[1];
let decks = JSON.parse(match[2]);

// Helper to upsert a deck at a specific position relative to targetDeckId
function upsertDeck(deckObj, anchorId, position = 'before') {
  decks = decks.filter(d => d.id !== deckObj.id);
  const idx = decks.findIndex(d => d.id === anchorId);
  if (idx === -1) {
    decks.push(deckObj);
  } else {
    const insertIdx = position === 'before' ? idx : idx + 1;
    decks.splice(insertIdx, 0, deckObj);
  }
}

upsertDeck(NEW_DECKS['deck-tri-dhamma-00'], 'deck-tri-dhamma-01', 'before');
upsertDeck(NEW_DECKS['deck-tri-dhamma-10'], 'deck-tri-dhamma-07', 'after');
upsertDeck(NEW_DECKS['deck-tri-buddha-00'], 'deck-tri-buddha-01', 'before');
upsertDeck(NEW_DECKS['deck-tri-buddha-15'], 'deck-tri-buddha-14', 'after');
upsertDeck(NEW_DECKS['deck-tri-kratu-03'], 'deck-tri-kratu-02', 'after');

// First apply IMAGE_MAP to existing slides (before inserting new slides, so indices match original slides)
for (const deck of decks) {
  const imgEntries = IMAGE_MAP[deck.id];
  if (imgEntries) {
    deck.slides.forEach((slide, i) => {
      // Only map if slide doesn't already belong to EXTRA_SLIDES
      const isExtra = (EXTRA_SLIDES[deck.id] || []).some(es => es.title === slide.title);
      if (!isExtra && imgEntries[i]) {
        slide.imageUrl = imgEntries[i].url;
        slide.imageCaption = imgEntries[i].caption;
      }
    });
  }
}

// Now insert EXTRA_SLIDES into existing decks
for (const [deckId, extraList] of Object.entries(EXTRA_SLIDES)) {
  const deck = decks.find(d => d.id === deckId);
  if (!deck) continue;

  for (const extra of extraList) {
    const existingIdx = deck.slides.findIndex(s => s.title === extra.title);
    if (existingIdx !== -1) {
      deck.slides[existingIdx] = { ...extra, id: existingIdx + 1 };
    } else if (deckId === 'deck-tri-vinai-01') {
      // Put คำปรารมภ์ as slide 1
      deck.slides.unshift({ ...extra, id: 1 });
    } else if (deckId === 'deck-tri-dhamma-08') {
      // Insert สัมปรายิกัตถประโยชน์ ๔ after ทิฏฐธัมมิกัตถประโยชน์ ๔ (index 2)
      deck.slides.splice(2, 0, { ...extra, id: 3 });
    } else if (deckId === 'deck-tri-buddha-14') {
      deck.slides.push({ ...extra, id: deck.slides.length + 1 });
    } else {
      deck.slides.push({ ...extra, id: deck.slides.length + 1 });
    }
  }
}

// Renumber all slide IDs and slidesCount, and verify 100% imageUrl coverage + disk existence
let totalSlides = 0;
let missingImg = [];
let missingDisk = [];

decks.forEach(deck => {
  deck.slides.forEach((slide, idx) => {
    slide.id = idx + 1;
    totalSlides++;
    if (!slide.imageUrl) {
      missingImg.push(`${deck.id} Slide ${slide.id} (${slide.title})`);
    } else {
      const diskPath = path.join('public', slide.imageUrl.replace(/^\//, ''));
      if (!fs.existsSync(diskPath)) {
        missingDisk.push(`${deck.id} Slide ${slide.id}: ${diskPath}`);
      }
    }
  });
  deck.slidesCount = deck.slides.length;
});

if (missingImg.length > 0 || missingDisk.length > 0) {
  console.error('Image verification failed!');
  if (missingImg.length) console.error('Missing imageUrl:', missingImg);
  if (missingDisk.length) console.error('Missing file on disk:', missingDisk);
  process.exit(1);
}

const output = prefix + JSON.stringify(decks, null, 2) + ';\n';
fs.writeFileSync(slidesPath, output, 'utf8');

console.log(`SUCCESS! Updated ${slidesPath}:`);
console.log(` - Total decks: ${decks.length}`);
console.log(` - Total slides: ${totalSlides}`);
const bySub = {};
decks.forEach(d => {
  bySub[d.subjectId] = (bySub[d.subjectId] || 0) + d.slides.length;
});
console.log(' - Slides per subject:', bySub);
