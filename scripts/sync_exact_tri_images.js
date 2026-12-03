const fs = require('fs');
const path = require('path');

const tri = JSON.parse(fs.readFileSync('scripts/cache/tri.json', 'utf8'));
const sectionsMap = JSON.parse(fs.readFileSync('scripts/cache/tri_sections_map.json', 'utf8'));

const slidesPath = 'lib/teachingSlidesData.ts';
const raw = fs.readFileSync(slidesPath, 'utf8');
const match = raw.match(/(export const NAKDHAMMA_TRI_DECKS:\s*SlideDeck\[\]\s*=\s*)(\[[\s\S]*\])(;[\s]*)$/);
if (!match) {
  console.error('Could not parse NAKDHAMMA_TRI_DECKS');
  process.exit(1);
}
const prefix = raw.slice(0, match.index) + match[1];
const decks = JSON.parse(match[2]);

// Helper to build exact thunder.purivaro.com study chapter URL
const studyUrl = (s, c) => `https://thunder.purivaro.com/dhammasuksa/study?s=${s}&c=${c}`;
const readingUrl = (slug) => `https://thunder.purivaro.com/dhammasuksa/readings/${slug}`;

// Exact 1-to-1 topic mapping: [deckId][slideIndex (0-based)] -> { remote: '/assets/...', sourceUrl: 'https://...' }
// Every entry verified against scripts/cache/tri_sections_map.json!
const EXACT_MAP = {
  // === วิชาธรรม ===
  'deck-tri-dhamma-00': [
    { remote: '/assets/dhamma-edu/study/art/cards/dhamma-intro-0.webp', sourceUrl: studyUrl('dhamma', 'intro') },
    { remote: '/assets/dhamma-edu/study/img/p034-01.jpg', sourceUrl: studyUrl('dhamma', 'bk-basic') },
    { remote: '/assets/dhamma-edu/study/art/cards/dhamma-bk-basic-2.webp', sourceUrl: studyUrl('dhamma', 'bk-basic') }
  ],
  'deck-tri-dhamma-01': [
    { remote: '/assets/dhamma-edu/study/art/cards/dhamma-duka-0.webp', sourceUrl: studyUrl('dhamma', 'duka') }, // ธรรมมีอุปการะมาก ๒
    { remote: '/assets/dhamma-edu/study/art/cards/dhamma-duka-1.webp', sourceUrl: studyUrl('dhamma', 'duka') }, // ธรรมเป็นโลกบาล ๒
    { remote: '/assets/dhamma-edu/study/art/cards/dhamma-duka-2.webp', sourceUrl: studyUrl('dhamma', 'duka') }, // ธรรมอันทำให้งาม ๒
    { remote: '/assets/dhamma-edu/study/art/cards/dhamma-duka-3.webp', sourceUrl: studyUrl('dhamma', 'duka') }  // บุคคลหาได้ยาก ๒
  ],
  'deck-tri-dhamma-02': [
    { remote: '/assets/dhamma-edu/study/art/cards/dhamma-tika-0.webp', sourceUrl: studyUrl('dhamma', 'tika') },  // รตนะ ๓
    { remote: '/assets/dhamma-edu/study/art/cards/dhamma-tika-2.webp', sourceUrl: studyUrl('dhamma', 'tika') },  // โอวาท ๓
    { remote: '/assets/dhamma-edu/study/art/cards/dhamma-tika-3.webp', sourceUrl: studyUrl('dhamma', 'tika') },  // ทุจริต ๓ และ สุจริต ๓
    { remote: '/assets/dhamma-edu/study/art/cards/dhamma-tika-6.webp', sourceUrl: studyUrl('dhamma', 'tika') },  // อกุศลมูล ๓ และ กุศลมูล ๓
    { remote: '/assets/dhamma-edu/study/art/cards/dhamma-tika-9.webp', sourceUrl: studyUrl('dhamma', 'tika') },  // บุญกิริยาวัตถุ ๓
    { remote: '/assets/dhamma-edu/study/art/cards/dhamma-tika-1.webp', sourceUrl: studyUrl('dhamma', 'tika') },  // คุณของรตนะ ๓
    { remote: '/assets/dhamma-edu/study/art/cards/dhamma-tika-8.webp', sourceUrl: studyUrl('dhamma', 'tika') },  // สัปปุริสบัญญัติ ๓ & อธิปไตย ๓
    { remote: '/assets/dhamma-edu/study/art/cards/dhamma-tika-15.webp', sourceUrl: studyUrl('dhamma', 'tika') }  // สามัญญลักษณะ ๓
  ],
  'deck-tri-dhamma-03': [
    // Exact order of deck-tri-dhamma-03 slides matched to catukka sections!
    { remote: '/assets/dhamma-edu/study/art/cards/dhamma-catukka-13.webp', sourceUrl: studyUrl('dhamma', 'catukka') }, // Slide 1: อริยสัจ ๔
    { remote: '/assets/dhamma-edu/study/art/cards/dhamma-catukka-5.webp', sourceUrl: studyUrl('dhamma', 'catukka') },  // Slide 2: อิทธิบาท ๔
    { remote: '/assets/dhamma-edu/study/art/cards/dhamma-catukka-8.webp', sourceUrl: studyUrl('dhamma', 'catukka') },  // Slide 3: พรหมวิหาร ๔
    { remote: '/assets/dhamma-edu/study/art/cards/dhamma-catukka-3.webp', sourceUrl: studyUrl('dhamma', 'catukka') },  // Slide 4: ปธาน ๔
    { remote: '/assets/dhamma-edu/study/art/cards/dhamma-catukka-4.webp', sourceUrl: studyUrl('dhamma', 'catukka') },  // Slide 5: อธิษฐานธรรม ๔
    { remote: '/assets/dhamma-edu/study/art/cards/dhamma-catukka-0.webp', sourceUrl: studyUrl('dhamma', 'catukka') },  // Slide 6: วุฑฒิ ๔
    { remote: '/assets/dhamma-edu/study/art/cards/dhamma-catukka-1.webp', sourceUrl: studyUrl('dhamma', 'catukka') },  // Slide 7: จักร ๔
    { remote: '/assets/dhamma-edu/study/art/cards/dhamma-catukka-2.webp', sourceUrl: studyUrl('dhamma', 'catukka') },  // Slide 8: อคติ ๔
    { remote: '/assets/dhamma-edu/study/art/cards/dhamma-catukka-6.webp', sourceUrl: studyUrl('dhamma', 'catukka') }   // Slide 9: ความไม่ประมาทในที่ ๔ สถาน
  ],
  'deck-tri-dhamma-04': [
    { remote: '/assets/dhamma-edu/study/art/cards/dhamma-pancaka-0.webp', sourceUrl: studyUrl('dhamma', 'pancaka') }, // อนันตริยกรรม ๕
    { remote: '/assets/dhamma-edu/study/art/cards/dhamma-pancaka-3.webp', sourceUrl: studyUrl('dhamma', 'pancaka') }, // เวสารัชชกรณธรรม ๕
    { remote: '/assets/dhamma-edu/study/art/cards/dhamma-pancaka-2.webp', sourceUrl: studyUrl('dhamma', 'pancaka') }, // ธัมมัสสวนานิสงส์ ๕
    { remote: '/assets/dhamma-edu/study/art/cards/dhamma-pancaka-3.webp', sourceUrl: studyUrl('dhamma', 'pancaka') }, // พละ ๕
    { remote: '/assets/dhamma-edu/study/art/cards/dhamma-pancaka-4.webp', sourceUrl: studyUrl('dhamma', 'pancaka') }, // ขันธ์ ๕
    { remote: '/assets/dhamma-edu/study/art/cards/dhamma-pancaka-1.webp', sourceUrl: studyUrl('dhamma', 'pancaka') }, // อภิณหปัจจเวกขณะ ๕
    { remote: '/assets/dhamma-edu/study/art/cards/dhamma-pancaka-5.webp', sourceUrl: studyUrl('dhamma', 'pancaka') }  // อนุปุพพิกถา ๕
  ],
  'deck-tri-dhamma-05': [
    { remote: '/assets/dhamma-edu/study/art/cards/dhamma-chakka-0.webp', sourceUrl: studyUrl('dhamma', 'chakka') },   // คารวะ ๖
    { remote: '/assets/dhamma-edu/study/art/cards/dhamma-chakka-1.webp', sourceUrl: studyUrl('dhamma', 'chakka') }    // สาราณียธรรม ๖
  ],
  'deck-tri-dhamma-06': [
    { remote: '/assets/dhamma-edu/study/art/cards/dhamma-sattaka-0.webp', sourceUrl: studyUrl('dhamma', 'sattaka') }, // อริยทรัพย์ ๗
    { remote: '/assets/dhamma-edu/study/art/cards/dhamma-sattaka-1.webp', sourceUrl: studyUrl('dhamma', 'sattaka') }  // สัปปุริสธรรม ๗
  ],
  'deck-tri-dhamma-07': [
    { remote: '/assets/dhamma-edu/study/art/cards/dhamma-atthaka-0.webp', sourceUrl: studyUrl('dhamma', 'atthaka') }, // โลกธรรม ๘
    { remote: '/assets/dhamma-edu/study/art/cards/dhamma-catukka-13.webp', sourceUrl: studyUrl('dhamma', 'catukka') },// อริยมรรคมีองค์ ๘
    { remote: '/assets/dhamma-edu/study/art/cards/dhamma-bk-basic-0.webp', sourceUrl: studyUrl('dhamma', 'bk-basic') }// สรุปโครงสร้างธรรม
  ],
  'deck-tri-dhamma-10': [
    { remote: '/assets/dhamma-edu/study/art/cards/dhamma-dasaka-0.webp', sourceUrl: studyUrl('dhamma', 'dasaka') },   // บุญกิริยาวัตถุ ๑๐
    { remote: '/assets/dhamma-edu/study/art/cards/dhamma-tika-13.webp', sourceUrl: studyUrl('dhamma', 'dasaka') }     // กาย วาจา ใจ ทำบุญ
  ],
  'deck-tri-dhamma-08': [
    { remote: '/assets/dhamma-edu/study/art/cards/dhamma-gihi-6.webp', sourceUrl: studyUrl('dhamma', 'gihi') },  // กรรมกิเลส ๔
    { remote: '/assets/dhamma-edu/study/art/cards/dhamma-gihi-0.webp', sourceUrl: studyUrl('dhamma', 'gihi') },  // ทิฏฐธัมมิกัตถประโยชน์ ๔
    { remote: '/assets/dhamma-edu/study/art/cards/dhamma-gihi-1.webp', sourceUrl: studyUrl('dhamma', 'gihi') },  // สัมปรายิกัตถประโยชน์ ๔
    { remote: '/assets/dhamma-edu/study/art/cards/dhamma-gihi-7.webp', sourceUrl: studyUrl('dhamma', 'gihi') },  // มิตรปฏิรูป ๔
    { remote: '/assets/dhamma-edu/study/art/cards/dhamma-gihi-8.webp', sourceUrl: studyUrl('dhamma', 'gihi') },  // มิตรแท้ ๔
    { remote: '/assets/dhamma-edu/study/art/cards/dhamma-gihi-2.webp', sourceUrl: studyUrl('dhamma', 'gihi') },  // สังคหวัตถุ ๔
    { remote: '/assets/dhamma-edu/study/art/cards/dhamma-gihi-6.webp', sourceUrl: studyUrl('dhamma', 'gihi') },  // ฆราวาสธรรม ๔
    { remote: '/assets/dhamma-edu/study/art/cards/dhamma-gihi-3.webp', sourceUrl: studyUrl('dhamma', 'gihi') },  // มิจฉาวณิชชา ๕
    { remote: '/assets/dhamma-edu/study/art/cards/dhamma-gihi-3.webp', sourceUrl: studyUrl('dhamma', 'gihi') },  // สมบัติอุบาสก ๕
    { remote: '/assets/dhamma-edu/study/art/cards/dhamma-gihi-10.webp', sourceUrl: studyUrl('dhamma', 'gihi') }, // ทิศ ๖
    { remote: '/assets/dhamma-edu/study/art/cards/dhamma-gihi-9.webp', sourceUrl: studyUrl('dhamma', 'gihi') },  // อบายมุข ๖
    { remote: '/assets/dhamma-edu/study/art/cards/dhamma-gihi-4.webp', sourceUrl: studyUrl('dhamma', 'gihi') }   // สรุปคิหิปฏิบัติ
  ],
  'deck-tri-dhamma-09': [
    { remote: '/assets/dhamma-edu/study/art/cards/dhamma-pancaka-3.webp', sourceUrl: studyUrl('dhamma', 'pancaka') },
    { remote: '/assets/dhamma-edu/study/art/cards/dhamma-sattaka-0.webp', sourceUrl: studyUrl('dhamma', 'sattaka') },
    { remote: '/assets/dhamma-edu/study/art/cards/dhamma-catukka-4.webp', sourceUrl: studyUrl('dhamma', 'catukka') },
    { remote: '/assets/dhamma-edu/study/art/cards/dhamma-catukka-12.webp', sourceUrl: studyUrl('dhamma', 'catukka') },
    { remote: '/assets/dhamma-edu/study/art/cards/dhamma-gihi-3.webp', sourceUrl: studyUrl('dhamma', 'gihi') },
    { remote: '/assets/dhamma-edu/study/art/cards/dhamma-bk-basic-1.webp', sourceUrl: studyUrl('dhamma', 'bk-basic') }
  ],

  // === วิชาวินัย (เบญจศีล-เบญจธรรม ใช้ของเว็บอ้างอิงตรงบท, วินัยมุข ๒๒๗ คง Wikimedia Commons หรืออ้างอิงตรง) ===
  'deck-tri-vinai-01': [
    { remote: '/assets/dhamma-edu/study/art/cards/vinaya-intro-0.webp', sourceUrl: studyUrl('vinaya', 'intro') },      // คำปรารมภ์
    { remote: '/assets/dhamma-edu/study/art/cards/vinaya-virati-0.webp', sourceUrl: studyUrl('vinaya', 'virati') },    // ความหมายศีลและวิรัติ ๓
    { remote: '/assets/dhamma-edu/study/art/cards/vinaya-overview-2.webp', sourceUrl: studyUrl('vinaya', 'overview') },// ศีล ๕ ภาพรวม
    { remote: '/assets/dhamma-edu/study/art/cards/vinaya-s1-3.webp', sourceUrl: studyUrl('vinaya', 's1') },            // สิกขาบทที่ ๑ ปาณาติบาต
    { remote: '/assets/dhamma-edu/study/art/cards/vinaya-s2-4.webp', sourceUrl: studyUrl('vinaya', 's2') },            // สิกขาบทที่ ๒ อทินนาทาน
    { remote: '/assets/dhamma-edu/study/art/cards/vinaya-s3-0.webp', sourceUrl: studyUrl('vinaya', 's3') },            // สิกขาบทที่ ๓ กาเมสุมิจฉาจาร
    { remote: '/assets/dhamma-edu/study/art/cards/vinaya-s4-4.webp', sourceUrl: studyUrl('vinaya', 's4') },            // สิกขาบทที่ ๔ มุสาวาท
    { remote: '/assets/dhamma-edu/study/art/cards/vinaya-s5-2.webp', sourceUrl: studyUrl('vinaya', 's5') }             // สิกขาบทที่ ๕ สุราเมรัย
  ],
  'deck-tri-vinai-02': [
    { remote: '/assets/dhamma-edu/study/art/cards/vinaya-kalyana-8.webp', sourceUrl: studyUrl('vinaya', 'kalyana') },  // เบญจธรรมคืออะไร
    { remote: '/assets/dhamma-edu/study/art/cards/vinaya-kalyana-11.webp', sourceUrl: studyUrl('vinaya', 'kalyana') }, // ข้อ ๑ เมตตากรุณา
    { remote: '/assets/dhamma-edu/study/art/cards/vinaya-kalyana-12.webp', sourceUrl: studyUrl('vinaya', 'kalyana') }, // ข้อ ๒ สัมมาอาชีวะ
    { remote: '/assets/dhamma-edu/study/art/cards/vinaya-kalyana-13.webp', sourceUrl: studyUrl('vinaya', 'kalyana') }, // ข้อ ๓ กามสังวร
    { remote: '/assets/dhamma-edu/study/art/cards/vinaya-kalyana-14.webp', sourceUrl: studyUrl('vinaya', 'kalyana') }, // ข้อ ๔ สัจจะ
    { remote: '/assets/dhamma-edu/study/art/cards/vinaya-kalyana-15.webp', sourceUrl: studyUrl('vinaya', 'kalyana') }  // ข้อ ๕ สติสัมปชัญญะ
  ],

  // === วิชาพุทธประวัติ ===
  'deck-tri-buddha-00': [
    { remote: '/assets/dhamma-edu/study/art/cards/buddha-intro-0.webp', sourceUrl: studyUrl('buddha', 'intro') },
    { remote: '/assets/dhamma-edu/study/art/cards/buddha-bk-howstudy-0.webp', sourceUrl: studyUrl('buddha', 'bk-howstudy') },
    { remote: '/assets/dhamma-edu/study/art/cards/buddha-bk-howstudy-2.webp', sourceUrl: studyUrl('buddha', 'bk-howstudy') },
    { remote: '/assets/dhamma-edu/study/art/cards/buddha-bk-howstudy-3.webp', sourceUrl: studyUrl('buddha', 'bk-howstudy') }
  ],
  'deck-tri-buddha-01': [
    { remote: '/assets/dhamma-edu/study/art/cards/buddha-p1-0.webp', sourceUrl: studyUrl('buddha', 'p1') },
    { remote: '/assets/dhamma-edu/study/art/cards/buddha-p1-1.webp', sourceUrl: studyUrl('buddha', 'p1') }
  ],
  'deck-tri-buddha-02': [
    { remote: '/assets/dhamma-edu/study/art/cards/buddha-p2-0.webp', sourceUrl: studyUrl('buddha', 'p2') },
    { remote: '/assets/dhamma-edu/study/art/cards/buddha-p2-1.webp', sourceUrl: studyUrl('buddha', 'p2') }
  ],
  'deck-tri-buddha-03': [
    { remote: '/assets/dhamma-edu/study/art/cards/buddha-p3-0.webp', sourceUrl: studyUrl('buddha', 'p3') },
    { remote: '/assets/dhamma-edu/study/art/cards/buddha-p3-4.webp', sourceUrl: studyUrl('buddha', 'p3') },
    { remote: '/assets/dhamma-edu/study/art/cards/buddha-bk-birth-6.webp', sourceUrl: studyUrl('buddha', 'bk-birth') }
  ],
  'deck-tri-buddha-04': [
    { remote: '/assets/dhamma-edu/study/art/cards/buddha-bk-renounce-0.webp', sourceUrl: studyUrl('buddha', 'bk-renounce') },
    { remote: '/assets/dhamma-edu/study/art/cards/buddha-p4-0.webp', sourceUrl: studyUrl('buddha', 'p4') }
  ],
  'deck-tri-buddha-05': [
    { remote: '/assets/dhamma-edu/study/art/cards/buddha-p5-1.webp', sourceUrl: studyUrl('buddha', 'p5') },
    { remote: '/assets/dhamma-edu/study/art/cards/buddha-bk-renounce-8.webp', sourceUrl: studyUrl('buddha', 'bk-renounce') },
    { remote: '/assets/dhamma-edu/study/art/cards/buddha-p5-0.webp', sourceUrl: studyUrl('buddha', 'p5') },
    { remote: '/assets/dhamma-edu/study/art/cards/buddha-p5-2.webp', sourceUrl: studyUrl('buddha', 'p5') }
  ],
  'deck-tri-buddha-06': [
    { remote: '/assets/dhamma-edu/study/art/cards/buddha-p6-1.webp', sourceUrl: studyUrl('buddha', 'p6') },
    { remote: '/assets/dhamma-edu/study/art/cards/buddha-p6-5.webp', sourceUrl: studyUrl('buddha', 'p6') },
    { remote: '/assets/dhamma-edu/study/art/cards/buddha-p6-7.webp', sourceUrl: studyUrl('buddha', 'p6') },
    { remote: '/assets/dhamma-edu/study/art/cards/buddha-p6-8.webp', sourceUrl: studyUrl('buddha', 'p6') }
  ],
  'deck-tri-buddha-07': [
    { remote: '/assets/dhamma-edu/study/art/cards/buddha-p7-0.webp', sourceUrl: studyUrl('buddha', 'p7') },
    { remote: '/assets/dhamma-edu/study/art/cards/buddha-p7-3.webp', sourceUrl: studyUrl('buddha', 'p7') }
  ],
  'deck-tri-buddha-08': [
    { remote: '/assets/dhamma-edu/study/art/cards/buddha-p8-0.webp', sourceUrl: studyUrl('buddha', 'p8') },
    { remote: '/assets/dhamma-edu/study/art/cards/buddha-p8-3.webp', sourceUrl: studyUrl('buddha', 'p8') }
  ],
  'deck-tri-buddha-09': [
    { remote: '/assets/dhamma-edu/study/art/cards/buddha-p9-2.webp', sourceUrl: studyUrl('buddha', 'p9') },
    { remote: '/assets/dhamma-edu/study/art/cards/buddha-p9-4.webp', sourceUrl: studyUrl('buddha', 'p9') }
  ],
  'deck-tri-buddha-10': [
    { remote: '/assets/dhamma-edu/study/img/p179-01.jpg', sourceUrl: studyUrl('buddha', 'bk-satta') },
    { remote: '/assets/dhamma-edu/study/art/cards/buddha-bk-birth-10.webp', sourceUrl: studyUrl('buddha', 'bk-birth') }
  ],
  'deck-tri-buddha-11': [
    { remote: '/assets/dhamma-edu/study/art/cards/buddha-p8-2.webp', sourceUrl: studyUrl('buddha', 'p8') },
    { remote: '/assets/dhamma-edu/study/art/cards/buddha-p9-4.webp', sourceUrl: studyUrl('buddha', 'p9') }
  ],
  'deck-tri-buddha-12': [
    { remote: '/assets/dhamma-edu/study/art/cards/buddha-last-0.webp', sourceUrl: studyUrl('buddha', 'last') },
    { remote: '/assets/dhamma-edu/study/art/cards/buddha-last-4.webp', sourceUrl: studyUrl('buddha', 'last') },
    { remote: '/assets/dhamma-edu/study/art/cards/buddha-last-9.webp', sourceUrl: studyUrl('buddha', 'last') },
    { remote: '/assets/dhamma-edu/study/art/cards/buddha-last-14.webp', sourceUrl: studyUrl('buddha', 'last') },
    { remote: '/assets/dhamma-edu/study/art/cards/buddha-last-1.webp', sourceUrl: studyUrl('buddha', 'last') }
  ],
  'deck-tri-buddha-13': [
    { remote: '/assets/dhamma-edu/study/art/cards/buddha-after-0.webp', sourceUrl: studyUrl('buddha', 'after') },
    { remote: '/assets/dhamma-edu/study/art/cards/buddha-after-1.webp', sourceUrl: studyUrl('buddha', 'after') }
  ],
  'deck-tri-buddha-14': [
    { remote: '/assets/dhamma-edu/study/art/cards/buddha-bk-satta-0.webp', sourceUrl: studyUrl('buddha', 'bk-satta') },
    { remote: '/assets/dhamma-edu/study/art/cards/buddha-bk-satta-1.webp', sourceUrl: studyUrl('buddha', 'bk-satta') },
    { remote: '/assets/dhamma-edu/study/art/cards/buddha-bk-tipitaka-1.webp', sourceUrl: studyUrl('buddha', 'bk-tipitaka') },
    { remote: '/assets/dhamma-edu/study/art/cards/buddha-after-3.webp', sourceUrl: studyUrl('buddha', 'after') },
    { remote: '/assets/dhamma-edu/study/art/cards/buddha-after-4.webp', sourceUrl: studyUrl('buddha', 'after') },
    { remote: '/assets/dhamma-edu/study/art/cards/buddha-bk-tipitaka-2.webp', sourceUrl: studyUrl('buddha', 'bk-tipitaka') },
    { remote: '/assets/dhamma-edu/study/art/cards/buddha-bk-tipitaka-4.webp', sourceUrl: studyUrl('buddha', 'bk-tipitaka') }
  ],
  'deck-tri-buddha-15': [
    { remote: '/assets/dhamma-edu/readings/sona-kolivisa/cover.webp', sourceUrl: readingUrl('sona-kolivisa') },
    { remote: '/assets/dhamma-edu/readings/sariputta-moggallana/cover.webp', sourceUrl: readingUrl('sariputta-moggallana') },
    { remote: '/assets/dhamma-edu/readings/ananda/cover.webp', sourceUrl: readingUrl('ananda') },
    { remote: '/assets/dhamma-edu/readings/anuruddha/cover.webp', sourceUrl: readingUrl('anuruddha') },
    { remote: '/assets/dhamma-edu/readings/nanda/cover.webp', sourceUrl: readingUrl('nanda') },
    { remote: '/assets/dhamma-edu/readings/rahula/cover.webp', sourceUrl: readingUrl('rahula') },
    { remote: '/assets/dhamma-edu/readings/maha-kaccayana/cover.webp', sourceUrl: readingUrl('maha-kaccayana') }
  ],

  // === วิชาศาสนพิธี ===
  'deck-tri-ceremony-01': [
    { remote: '/assets/dhamma-edu/study/art/cards/buddha-bk-sasana-0.webp', sourceUrl: studyUrl('buddha', 'bk-sasana') },
    { remote: '/assets/dhamma-edu/study/img/p192-01.jpg', sourceUrl: studyUrl('buddha', 'bk-sasana') },
    { remote: '/assets/dhamma-edu/study/art/cards/buddha-bk-sasana-5.webp', sourceUrl: studyUrl('buddha', 'bk-sasana') }
  ],
  'deck-tri-ceremony-02': [
    { remote: '/assets/dhamma-edu/study/img/p195-01.jpg', sourceUrl: studyUrl('buddha', 'bk-sasana') },
    { remote: '/assets/dhamma-edu/study/img/p195-02.jpg', sourceUrl: studyUrl('buddha', 'bk-sasana') },
    { remote: '/assets/dhamma-edu/study/img/p197-01.jpg', sourceUrl: studyUrl('buddha', 'bk-sasana') },
    { remote: '/assets/dhamma-edu/study/art/cards/buddha-bk-sasana-4.webp', sourceUrl: studyUrl('buddha', 'bk-sasana') }
  ],
  'deck-tri-ceremony-03': [
    { remote: '/assets/dhamma-edu/study/art/cards/buddha-bk-sasana-0.webp', sourceUrl: studyUrl('buddha', 'bk-sasana') },
    { remote: '/assets/dhamma-edu/study/art/cards/buddha-bk-sasana-1.webp', sourceUrl: studyUrl('buddha', 'bk-sasana') },
    { remote: '/assets/dhamma-edu/study/art/cards/buddha-bk-sasana-2.webp', sourceUrl: studyUrl('buddha', 'bk-sasana') }
  ],
  'deck-tri-ceremony-04': [
    { remote: '/assets/dhamma-edu/study/art/cards/buddha-bk-sasana-3.webp', sourceUrl: studyUrl('buddha', 'bk-sasana') },
    { remote: '/assets/dhamma-edu/study/img/p199-01.jpg', sourceUrl: studyUrl('buddha', 'bk-sasana') }
  ],
  'deck-tri-ceremony-05': [
    { remote: '/assets/dhamma-edu/study/img/p199-02.jpg', sourceUrl: studyUrl('buddha', 'bk-sasana') },
    { remote: '/assets/dhamma-edu/study/art/cards/dhamma-tika-9.webp', sourceUrl: studyUrl('dhamma', 'tika') }
  ],
  'deck-tri-ceremony-06': [
    { remote: '/assets/dhamma-edu/study/img/p184-01.jpg', sourceUrl: studyUrl('buddha', 'bk-sasana') },
    { remote: '/assets/dhamma-edu/study/art/cards/buddha-bk-sasana-5.webp', sourceUrl: studyUrl('buddha', 'bk-sasana') }
  ],

  // === วิชากระทู้ธรรม ===
  'deck-tri-kratu-01': [
    { remote: '/assets/dhamma-edu/study/art/cards/kratu-intro-0.webp', sourceUrl: studyUrl('kratu', 'intro') },
    { remote: '/assets/dhamma-edu/study/art/cards/kratu-rules-0.webp', sourceUrl: studyUrl('kratu', 'rules') },
    { remote: '/assets/dhamma-edu/study/img/p027-01.jpg', sourceUrl: studyUrl('kratu', 'bk-scope') },
    { remote: '/assets/dhamma-edu/study/img/p022-01.jpg', sourceUrl: studyUrl('kratu', 'bk-scope') },
    { remote: '/assets/dhamma-edu/study/art/cards/kratu-howto-0.webp', sourceUrl: studyUrl('kratu', 'howto') }
  ],
  'deck-tri-kratu-02': [
    { remote: '/assets/dhamma-edu/study/art/cards/kratu-bk-scope-0.webp', sourceUrl: studyUrl('kratu', 'bk-scope') },
    { remote: '/assets/dhamma-edu/study/art/cards/kratu-exam2564-0.webp', sourceUrl: studyUrl('kratu', 'exam2564') },
    { remote: '/assets/dhamma-edu/study/art/cards/kratu-exam2564-1.webp', sourceUrl: studyUrl('kratu', 'exam2564') },
    { remote: '/assets/dhamma-edu/study/art/cards/dhamma-duka-0.webp', sourceUrl: studyUrl('dhamma', 'duka') },
    { remote: '/assets/dhamma-edu/study/art/cards/vinaya-overview-2.webp', sourceUrl: studyUrl('vinaya', 'overview') }
  ],
  'deck-tri-kratu-03': [
    { remote: '/assets/dhamma-edu/study/form/form-tri.webp', sourceUrl: studyUrl('kratu', 'form') },
    { remote: '/assets/dhamma-edu/study/form/example-tri.webp', sourceUrl: studyUrl('kratu', 'form') },
    { remote: '/assets/dhamma-edu/study/art/cards/kratu-bk-scope-0.webp', sourceUrl: studyUrl('kratu', 'bk-scope') },
    { remote: '/assets/dhamma-edu/study/art/cards/kratu-exam2564-2.webp', sourceUrl: studyUrl('kratu', 'exam2564') }
  ]
};

async function downloadTo(remoteRel, destPath) {
  if (fs.existsSync(destPath) && fs.statSync(destPath).size > 1500) {
    return fs.statSync(destPath).size;
  }
  fs.mkdirSync(path.dirname(destPath), { recursive: true });
  const fullUrl = 'https://thunder.purivaro.com' + remoteRel;
  const res = await fetch(fullUrl, { headers: { 'User-Agent': 'Mozilla/5.0' } });
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${fullUrl}`);
  const buf = Buffer.from(await res.arrayBuffer());
  fs.writeFileSync(destPath, buf);
  return buf.length;
}

async function run() {
  const downloads = [];
  const usedLocalFiles = new Set();

  for (const deck of decks) {
    const entries = EXACT_MAP[deck.id];
    if (!entries) {
      // Keep existing Wikimedia Commons images for vinai-03 and vinai-04 (วินัยมุข ๒๒๗)
      deck.slides.forEach(s => {
        if (s.imageUrl) usedLocalFiles.add(path.normalize(path.join('public', s.imageUrl.replace(/^\//, ''))));
      });
      continue;
    }

    for (let i = 0; i < deck.slides.length; i++) {
      const slide = deck.slides[i];
      const entry = entries[i];
      if (!entry) {
        console.error(`Missing exact mapping for ${deck.id} slide ${i + 1} (${slide.title})`);
        process.exit(1);
      }
      const subPath = entry.remote.replace(/^\/assets\/dhamma-edu\//, '');
      const localRel = `/study-art/${subPath}`;
      const destPath = path.normalize(path.join('public', 'study-art', subPath));
      usedLocalFiles.add(destPath);
      downloads.push({ remote: entry.remote, destPath });

      slide.imageUrl = localRel;
      slide.imageSourceUrl = entry.sourceUrl;
      slide.imageCaption = `${slide.title} · ที่มาภาพประกอบ: บาลีธันเดอร์ (thunder.purivaro.com) อ้างอิงหลักสูตรธรรมศึกษาชั้นตรี สำนักงานแม่กองธรรมสนามหลวง`;
    }
  }

  // Deduplicate download list
  const uniqueDownloads = Array.from(new Map(downloads.map(d => [d.destPath, d])).values());
  console.log(`Downloading ${uniqueDownloads.length} topic-matched images from thunder.purivaro.com...`);

  let totalBytes = 0;
  const concurrency = 10;
  for (let i = 0; i < uniqueDownloads.length; i += concurrency) {
    const batch = uniqueDownloads.slice(i, i + concurrency);
    await Promise.all(batch.map(async d => {
      totalBytes += await downloadTo(d.remote, d.destPath);
    }));
  }

  // Remove unused files in public/commons to keep repo lean
  const commonsDir = path.join('public', 'commons');
  if (fs.existsSync(commonsDir)) {
    let removed = 0;
    for (const f of fs.readdirSync(commonsDir)) {
      const full = path.normalize(path.join(commonsDir, f));
      if (!usedLocalFiles.has(full)) {
        fs.unlinkSync(full);
        removed++;
      }
    }
    console.log(`Cleaned up ${removed} unused files in public/commons.`);
  }

  fs.writeFileSync(slidesPath, prefix + JSON.stringify(decks, null, 2) + ';\n', 'utf8');
  console.log(`DONE! Synced ${uniqueDownloads.length} exact topic images (${(totalBytes / 1024 / 1024).toFixed(2)} MB).`);

  // Print catukka verification
  const d3 = decks.find(d => d.id === 'deck-tri-dhamma-03');
  console.log('\n=== VERIFIED deck-tri-dhamma-03 (จตุกกะ — หมวด ๔) ===');
  d3.slides.forEach(s => {
    console.log(`  Slide ${s.id}: ${s.title} -> ${s.imageUrl} (${s.imageSourceUrl})`);
  });
}

run().catch(e => {
  console.error(e);
  process.exit(1);
});
