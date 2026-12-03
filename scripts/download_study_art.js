const fs = require('fs');
const path = require('path');

const data = JSON.parse(fs.readFileSync('scripts/cache/tri.json', 'utf8'));
const urls = new Set();

data.subjects.forEach(s => {
  s.chapters.forEach(c => {
    if (c.cover) urls.add(c.cover);
    if (c.cards) Object.values(c.cards).forEach(u => urls.add(u));
    (c.blocks || []).forEach(b => {
      if (b.t === 'figure' && b.src) urls.add(b.src);
    });
  });
});

const urlList = [...urls];
console.log('Total unique image URLs to download:', urlList.length);

async function downloadOne(relUrl) {
  // relUrl looks like /assets/dhamma-edu/study/art/cards/dhamma-intro-0.webp
  const subPath = relUrl.replace(/^\/assets\/dhamma-edu\/study\//, '');
  const dest = path.join('public', 'study-art', subPath);
  if (fs.existsSync(dest) && fs.statSync(dest).size > 0) {
    return { status: 'cached', dest };
  }
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  const fullUrl = 'https://thunder.purivaro.com' + relUrl;
  const res = await fetch(fullUrl, { headers: { 'User-Agent': 'Mozilla/5.0' } });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} for ${fullUrl}`);
  }
  const buf = Buffer.from(await res.arrayBuffer());
  fs.writeFileSync(dest, buf);
  return { status: 'downloaded', dest, size: buf.length };
}

async function run() {
  let ok = 0, fail = 0, totalBytes = 0;
  const concurrency = 12;
  for (let i = 0; i < urlList.length; i += concurrency) {
    const batch = urlList.slice(i, i + concurrency);
    const results = await Promise.allSettled(batch.map(u => downloadOne(u)));
    results.forEach((r, idx) => {
      if (r.status === 'fulfilled') {
        ok++;
        if (r.value.size) totalBytes += r.value.size;
      } else {
        fail++;
        console.error('Failed:', batch[idx], r.reason.message);
      }
    });
  }
  console.log(`Done! OK: ${ok}, Failed: ${fail}, Newly downloaded MB: ${(totalBytes / 1024 / 1024).toFixed(2)}`);
}

run();
