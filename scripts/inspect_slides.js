const fs = require('fs');
const content = fs.readFileSync('lib/teachingSlidesData.ts', 'utf8');
const match = content.match(/export const NAKDHAMMA_TRI_DECKS:\s*SlideDeck\[\]\s*=\s*(\[[\s\S]*\]);/);
const decks = JSON.parse(match[1]);

console.log(`Total decks: ${decks.length}, Total slides: ${decks.reduce((s, d) => s + d.slides.length, 0)}`);
decks.forEach(d => {
  console.log(`\n[${d.id}] (${d.subjectId}) ${d.title} [${d.slides.length} slides]`);
  d.slides.forEach(s => {
    console.log(`  - Slide ${s.id}: ${s.title} | ill: ${s.illustrationId || 'NONE'} | bullets: ${s.bulletPoints.length}`);
  });
});
