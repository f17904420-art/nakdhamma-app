const fs = require('fs');
const path = require('path');

const illustrationsContent = fs.readFileSync('components/DhammaIllustrations.tsx', 'utf8');
const idMatch = illustrationsContent.match(/export type IllustrationId\s*=\s*([\s\S]*?);/);
const cleaned = idMatch[1]
  .replace(/\/\/[^\n]*/g, '')
  .split('|')
  .map(s => s.trim().replace(/^['"]|['"]$/g, ''))
  .filter(Boolean);
const validIds = new Set(cleaned);

const slidesContent = fs.readFileSync('lib/teachingSlidesData.ts', 'utf8');
const jsonMatch = slidesContent.match(/export const NAKDHAMMA_TRI_DECKS:\s*SlideDeck\[\]\s*=\s*(\[[\s\S]*\]);/);
const decks = JSON.parse(jsonMatch[1]);

let errors = [];
let imgCount = 0;
const uniqueImages = new Set();
const uniqueSources = new Set();

decks.forEach(deck => {
  if (deck.slidesCount !== deck.slides.length) {
    errors.push(`Deck [${deck.id}]: slidesCount ${deck.slidesCount} !== slides.length ${deck.slides.length}`);
  }
  deck.slides.forEach(slide => {
    if (slide.illustrationId && !validIds.has(slide.illustrationId)) {
      errors.push(`Deck [${deck.id}] Slide ${slide.id}: Unknown illustrationId '${slide.illustrationId}'`);
    }
    if (!slide.imageUrl) {
      errors.push(`Deck [${deck.id}] Slide ${slide.id}: Missing imageUrl`);
    } else {
      const diskPath = path.join('public', slide.imageUrl.replace(/^\//, ''));
      if (!fs.existsSync(diskPath) || fs.statSync(diskPath).size < 1500) {
        errors.push(`Deck [${deck.id}] Slide ${slide.id}: Missing/invalid image file on disk ${diskPath}`);
      } else {
        imgCount++;
        uniqueImages.add(slide.imageUrl);
      }
    }
    if (!slide.imageSourceUrl) {
      errors.push(`Deck [${deck.id}] Slide ${slide.id}: Missing imageSourceUrl`);
    } else {
      uniqueSources.add(slide.imageSourceUrl);
    }
    if (!slide.quiz || !slide.quiz.question || !Array.isArray(slide.quiz.options) || slide.quiz.options.length !== 4 || typeof slide.quiz.correctIndex !== 'number' || !slide.quiz.explanation) {
      errors.push(`Deck [${deck.id}] Slide ${slide.id}: Invalid quiz`);
    }
  });
});

if (errors.length > 0) {
  console.error('Validation errors:', errors.length);
  errors.forEach(e => console.error(' -', e));
  process.exit(1);
}
console.log(`PASSED: ${decks.length} decks, ${decks.reduce((s, d) => s + d.slides.length, 0)} slides, ${imgCount} verified images (${uniqueSources.size} unique Wikimedia Commons sources)!`);
// Sample a few from different subjects
['deck-tri-dhamma-00', 'deck-tri-buddha-03', 'deck-tri-buddha-05', 'deck-tri-ceremony-01', 'deck-tri-vinai-03', 'deck-tri-kratu-01'].forEach(id => {
  const d = decks.find(x => x.id === id);
  if (d) {
    console.log(`\n[${d.id} Slide 1] ${d.slides[0].imageUrl}`);
    console.log(`  Caption: ${d.slides[0].imageCaption}`);
    console.log(`  Source:  ${d.slides[0].imageSourceUrl}`);
  }
});
