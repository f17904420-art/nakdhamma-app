const fs = require('fs');

async function run() {
  const res = await fetch('https://thunder.purivaro.com/assets/dhamma-edu/study/tri.json?v=20261118.3', {
    headers: { 'User-Agent': 'Mozilla/5.0' }
  });
  const data = await res.json();
  fs.mkdirSync('scripts/cache', { recursive: true });
  fs.writeFileSync('scripts/cache/tri.json', JSON.stringify(data, null, 2), 'utf8');

  // Inspect exact h3 index -> cards[si] mapping using the exact splitSections logic from dhammasuksa-study.js!
  const map = [];
  data.subjects.forEach(s => {
    const slug = s.slug || s.id;
    s.chapters.forEach(c => {
      // Exact splitSections logic:
      const sections = [];
      let cur = { title: null, blocks: [] };
      (c.blocks || []).forEach(b => {
        if (b.t === 'h3') {
          if (cur.blocks.length || cur.title) sections.push(cur);
          cur = { title: b.text, blocks: [] };
        } else {
          cur.blocks.push(b);
        }
      });
      if (cur.blocks.length || cur.title) sections.push(cur);

      sections.forEach((sec, si) => {
        const cardUrl = c.cards && c.cards[String(si)];
        const figs = sec.blocks.filter(b => b.t === 'figure').map(b => ({ src: b.src, caption: b.caption }));
        if (cardUrl || figs.length) {
          map.push({
            subject: slug,
            subjectTitle: s.title,
            chapterId: c.id,
            chapterTitle: c.title,
            si,
            sectionTitle: sec.title || c.title,
            cardUrl: cardUrl || null,
            figs
          });
        }
      });
    });
  });

  fs.writeFileSync('scripts/cache/tri_sections_map.json', JSON.stringify(map, null, 2), 'utf8');
  console.log('Total mapped sections:', map.length);

  // Print catukka specifically!
  console.log('\n=== CATUKKA EXACT MAPPING ===');
  map.filter(m => m.chapterId === 'catukka').forEach(m => {
    console.log(`  si=${m.si} | ${m.sectionTitle} => card: ${m.cardUrl} | figs: ${m.figs.map(f=>f.src).join(', ')}`);
  });
}
run();
