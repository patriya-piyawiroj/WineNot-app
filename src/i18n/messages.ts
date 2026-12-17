import { wines } from '../data/wines';
import type { Wine } from '../data/wines';
import type { LevelKey, PalateKey, TastingNote } from '../data/wineProfiles';
import type { Category } from '../data/preferences';
import type { Language } from './types';

type WineId = (typeof wines)[number]['id'];
type WineCopy = Pick<Wine, 'grape' | 'region' | 'country' | 'description'>;

export type Messages = {
  cellar: string;
  seeWineList: string;
  showcase: string;
  openCellar: string;
  backToShowcase: string;
  discover: string;
  recommendMe: string;
  feeling: string;
  swipe: string;
  previousWine: string;
  nextWine: string;
  carouselLabel: string;
  carouselHint: string;
  curated: string;
  recommendTitle: string;
  paneHint: string;
  yourPicks: string;
  wineType: string;
  forSection: string;
  forMe: string;
  forSomeone: string;
  whoFor: string;
  whoDetail: string;
  personType: string;
  iAm: string;
  personDetail: string;
  closePreferences: string;
  selected: (count: number) => string;
  railHint: (title: string) => string;
  clear: string;
  clearAll: string;
  recommend: string;
  recommendWines: string;
  refine: string;
  personalEdit: string;
  moreYou: string;
  curiosity: string;
  differentBottles: string;
  fourStarts: string;
  bottles: string;
  pickedForYou: string;
  toExplore: string;
  yourCues: string;
  openDiscovery: string;
  shortlist: string;
  demo: string;
  scrollFour: string;
  connection: string;
  littleDifferent: string;
  backToWine: (name: string) => string;
  matched: string;
  why: {
    tasteBefore: string;
    tasteAfter: (character: string) => string;
    pairing: (pairing: string) => string;
    foodBefore: string;
    foodAfter: string;
    occasionBefore: string;
    occasionAfter: string;
    peopleBefore: string;
    peopleSame: string;
    peopleCharacter: (character: string) => string;
    peopleMoodBefore: string;
    peopleMoodAfter: string;
    moodBefore: string;
    moodAfter: (character: string) => string;
  };
  reflected: (count: number) => string;
  noDirectMatch: string;
  bestMatch: string;
  tasteProfile: string;
  palateNote: string;
  palate: Record<PalateKey, string>;
  notes: Record<TastingNote, string>;
  level: Record<LevelKey, string>;
  levelName: Record<'low' | 'medium' | 'high', string>;
  origin: Record<WineId, { grape: string; region: string; vintage: string }>;
  bottleOf: (name: string) => string;
  moreLikeThis: string;
  hideSimilar: string;
  similarHeading: string;
  moreLike: (name: string) => string;
  hideLike: (name: string) => string;
  cellarTitle: string;
  closerLook: string;
  filterAll: string;
  filterType: string;
  filterGrape: string;
  filterMaker: string;
  filterYear: string;
  filterRegion: string;
  filterCountry: string;
  abvLabel: string;
  colWine: string;
  noMatches: string;
  clearFilters: string;
  closeDetails: string;
  tapForDetails: string;
  bottleCount: string;
  showInShowcase: (name: string) => string;
  tapBottle: string;
  sampleCollection: string;
  per750: string;
  groupTitle: Record<Category, string>;
  groupDetail: Record<Category, string>;
  wine: Record<WineId, WineCopy>;
  type: Record<Wine['type'], string>;
};

const englishWine = Object.fromEntries(
  wines.map((wine) => [
    wine.id,
    {
      grape: wine.grape,
      region: wine.region,
      country: wine.country,
      description: wine.description,
    },
  ]),
) as Messages['wine'];

export const messages: Record<Language, Messages> = {
  en: {
    cellar: 'The cellar',
    seeWineList: 'See wine list',
    showcase: 'The showcase',
    openCellar: 'Open the cellar',
    backToShowcase: 'Back to the showcase',
    discover: 'PROMOTIONS',
    recommendMe: 'Recommend me something',
    feeling: 'A BOTTLE. A FEELING. A POSSIBILITY.',
    swipe: 'SWIPE TO EXPLORE',
    previousWine: 'Previous wine',
    nextWine: 'Next wine',
    carouselLabel: 'Wine carousel',
    carouselHint: 'Swipe left or right to bring another wine into focus.',
    curated: 'CURATED AROUND YOU',
    recommendTitle: 'Recommend me something.',
    paneHint: 'Pick a few. Follow your curiosity.',
    yourPicks: 'I\u2019m looking for something...',
    wineType: 'Wine type',
    forSection: 'For...',
    forMe: 'For me',
    forSomeone: 'Gift for someone else',
    whoFor: 'Who it’s for',
    whoDetail: 'Choose one',
    personType: 'What they’re like',
    iAm: 'I am...',
    personDetail: 'A little about them',
    closePreferences: 'Close preferences',
    selected: (count) => `${count} selected`,
    railHint: (title) => `${title} choices, swipe horizontally for more`,
    clear: 'Clear',
    clearAll: 'Clear all preferences',
    recommend: 'Recommend',
    recommendWines: 'Recommend wines',
    refine: 'Refine choices',
    personalEdit: 'YOUR PERSONAL EDIT',
    moreYou: 'A little more you.',
    curiosity: 'Let curiosity choose.',
    differentBottles: 'Different bottles. Different reasons to fall for them.',
    fourStarts: 'Four starting points. Refine your choices whenever you like.',
    bottles: 'BOTTLES',
    pickedForYou: 'PICKED FOR YOU',
    toExplore: 'TO EXPLORE',
    yourCues: 'YOUR CUES',
    openDiscovery: 'OPEN TO DISCOVERY',
    shortlist: 'A shortlist, not a rule. The bottle you love is the right one.',
    demo: 'DEMO · Fictional wines and illustrative matches. No customer data.',
    scrollFour: 'SCROLL TO DISCOVER ALL FOUR ↓',
    connection: 'THE CONNECTION',
    littleDifferent: 'A LITTLE DIFFERENT',
    backToWine: (name) => `Back to ${name}`,
    matched: 'Matched',
    why: {
      tasteBefore: 'You asked for ',
      tasteAfter: (character) => `, and that shows up as ${character}. `,
      pairing: (pairing) => `${pairing} `,
      foodBefore: 'That is why it belongs with ',
      foodAfter: '. ',
      occasionBefore: 'It suits your ',
      occasionAfter: '. ',
      peopleBefore: 'People who consider themselves ',
      peopleSame: ' tend to like this bottle',
      peopleCharacter: (character) => ` tend to like this kind of ${character}`,
      peopleMoodBefore: ', especially for a ',
      peopleMoodAfter: ' feeling. ',
      moodBefore: 'People who consider themselves ',
      moodAfter: (character) => ` tend to like this kind of ${character}. `,
    },
    reflected: (count) => `${count} of your choices reflected in this sample profile`,
    noDirectMatch: 'An alternative, with no direct matches to your choices',
    bestMatch: 'Best match for you',
    tasteProfile: 'Taste profile',
    palateNote: 'Illustrative scores from 0 to 100 for this sample bottle.',
    palate: {
      acidity: 'Acidity',
      sweetness: 'Sweetness',
      tannin: 'Tannins',
      body: 'Body',
      fruit: 'Fruit',
      oak: 'Oak',
      finish: 'Finish',
      intensity: 'Intensity',
    },
    notes: {
      'red-fruit': 'Red fruit',
      'dark-fruit': 'Dark fruit',
      citrus: 'Citrus',
      'stone-fruit': 'Stone fruit',
      floral: 'Flowers',
      spice: 'Spice',
      oak: 'Oak',
      vanilla: 'Vanilla',
      cedar: 'Cedar',
      earth: 'Earth',
      mineral: 'Mineral',
      honey: 'Honey',
      melon: 'Melon',
      saline: 'Saline',
      brioche: 'Brioche',
      bubbles: 'Bubbles',
    },
    level: {
      complexity: 'Complexity',
      minerality: 'Minerality',
      freshness: 'Freshness',
      bitterness: 'Bitterness',
    },
    levelName: { low: 'Low', medium: 'Medium', high: 'High' },
    origin: {
      soleil: {
        grape: 'Grenache brings the ripe cherry. Syrah adds pepper and a firmer line.',
        region: 'Warm southern Rhône vineyards ripen these grapes fully, with a savoury edge.',
        vintage: '2022 was hot and dry, so this vintage is fuller and more concentrated.',
      },
      mare: {
        grape: 'Vermentino stays dry and crisp, with citrus and a faint saline note.',
        region: 'Sardinia’s coast shows up as mineral freshness rather than ripe sweetness.',
        vintage: '2024 is a young vintage, bottled to taste bright and coastal.',
      },
      flora: {
        grape: 'Grenache for rosé is picked early, so the fruit stays delicate and the wine dry.',
        region: 'Provence is known for pale, light rosés with strawberry and peach.',
        vintage: '2024 keeps the texture soft and the fruit quiet rather than sweet.',
      },
      festa: {
        grape: 'Glera is the Prosecco grape: pear, white flowers, and a light sparkle.',
        region: 'The Veneto hills give fine bubbles and a gently off-dry style.',
        vintage: '2024 is fresh, meant to be opened while the fruit and bubbles are lively.',
      },
      cendre: {
        grape: 'Cabernet Sauvignon brings dark plum, cedar, and a firm tannic line.',
        region: 'Tuscany’s warmer sites give this red its depth and its ask for time.',
        vintage: '2019 has had a few years in bottle, so the finish feels longer and more settled.',
      },
      brume: {
        grape: 'Pinot Noir stays light, with red cherry and a trace of forest floor.',
        region: 'Burgundy is the reference for this pale, silky style of red.',
        vintage: '2021 keeps the wine on its feet, lighter rather than heavy.',
      },
      lumen: {
        grape: 'Chenin Blanc can be dry and honeyed at once: quince, apple, and a mineral line.',
        region: 'The Loire gives Chenin its clean, stony edge.',
        vintage: '2023 is young, with the fruit still bright and the finish dry.',
      },
      sera: {
        grape: 'Garganega is soft and floral, with white peach and almond blossom.',
        region: 'The Veneto hills keep this white easy and gently aromatic.',
        vintage: '2024 is fresh, made to drink while the perfume is soft.',
      },
      aube: {
        grape: 'Cinsault for rosé stays dry, with watermelon and a saline snap.',
        region: 'The Languedoc sun makes a brighter, saltier rosé.',
        vintage: '2024 is vivid and young, suited to warm evenings.',
      },
      petalo: {
        grape: 'Pinot Grigio can blush copper, with white raspberry and a silky close.',
        region: 'The Veneto gives this rosé its pale color and quiet floral note.',
        vintage: '2023 has settled just enough to feel silky rather than sharp.',
      },
      velo: {
        grape: 'Chardonnay and Pinot Noir bring brioche, lemon zest, and a fine bead.',
        region: 'Champagne’s chalk keeps the bubbles fine and the finish long.',
        vintage: '2019 is a more serious year: celebration, slowed down.',
      },
      brio: {
        grape: 'Lambrusco is red and fizzy, with dark cherry and a lightly bitter edge.',
        region: 'Emilia-Romagna makes this style for the table, playful rather than formal.',
        vintage: '2023 is lively, with the froth still bright.',
      },
    },
    bottleOf: (name) => `${name} bottle`,
    moreLikeThis: 'More like this',
    hideSimilar: 'Hide similar',
    similarHeading: 'A SIMILAR PROFILE',
    moreLike: (name) => `Show three bottles like ${name}`,
    hideLike: (name) => `Hide bottles like ${name}`,
    cellarTitle: 'The cellar.',
    closerLook: 'Good wine. A closer look.',
    filterAll: 'All',
    filterType: 'Type',
    filterGrape: 'Grape',
    filterMaker: 'Maker',
    filterYear: 'Year',
    filterRegion: 'Region',
    filterCountry: 'Country',
    abvLabel: 'ABV',
    colWine: 'Wine',
    noMatches: 'No bottles match these filters.',
    clearFilters: 'Clear filters',
    closeDetails: 'Close',
    tapForDetails: 'Tap a bottle for the full note.',
    bottleCount: '04 BOTTLES',
    showInShowcase: (name) => `Show ${name} in the showcase`,
    tapBottle: 'Tap a bottle to bring it into focus.',
    sampleCollection: 'FICTIONAL SAMPLE COLLECTION',
    per750: '/ 750 ml',
    groupTitle: {
      taste: 'Taste',
      mood: 'Mood',
      occasion: 'Season / occasion',
      food: 'Food',
      gift: 'Gift for',
    },
    groupDetail: {
      taste: 'The specifics',
      mood: 'Set the feeling',
      occasion: 'Big days. Little moments.',
      food: 'Something on the table?',
      gift: 'Someone in mind',
    },
    wine: englishWine,
    type: { Red: 'Red', White: 'White', Rosé: 'Rosé', Sparkling: 'Sparkling' },
  },
  th: {
    cellar: 'คลังไวน์',
    seeWineList: 'ดูรายการไวน์',
    showcase: 'เวทีไวน์',
    openCellar: 'เปิดคลังไวน์',
    backToShowcase: 'กลับไปเวทีไวน์',
    discover: 'โปรโมชั่น',
    recommendMe: 'แนะนำอะไรให้หน่อย',
    feeling: 'หนึ่งขวด หนึ่งความรู้สึก หนึ่งความเป็นไปได้',
    swipe: 'ปัดเพื่อสำรวจ',
    previousWine: 'ไวน์ก่อนหน้า',
    nextWine: 'ไวน์ถัดไป',
    carouselLabel: 'วงล้อไวน์',
    carouselHint: 'ปัดซ้ายหรือขวาเพื่อให้ไวน์อีกขวดเด่นขึ้น',
    curated: 'คัดสรรให้เข้ากับคุณ',
    recommendTitle: 'แนะนำอะไรให้หน่อย',
    paneHint: 'เลือกสักสองสามอย่าง ตามความอยากรู้ของคุณ',
    yourPicks: 'ฉันกำลังมองหา...',
    wineType: 'ชนิดไวน์',
    forSection: 'สำหรับ...',
    forMe: 'ให้ฉัน',
    forSomeone: 'ของขวัญให้คนอื่น',
    whoFor: 'ให้ใคร',
    whoDetail: 'เลือกหนึ่งคน',
    personType: 'เขาเป็นแบบไหน',
    iAm: 'ฉันเป็น...',
    personDetail: 'เลือกได้หลายอย่าง',
    closePreferences: 'ปิดตัวเลือก',
    selected: (count) => `เลือกแล้ว ${count}`,
    railHint: (title) => `ตัวเลือก${title} ปัดแนวนอนเพื่อดูเพิ่ม`,
    clear: 'ล้าง',
    clearAll: 'ล้างตัวเลือกทั้งหมด',
    recommend: 'แนะนำ',
    recommendWines: 'แนะนำไวน์',
    refine: 'ปรับตัวเลือก',
    personalEdit: 'รายการของคุณ',
    moreYou: 'เข้าใกล้ตัวคุณอีกนิด',
    curiosity: 'ให้ความอยากรู้เป็นคนเลือก',
    differentBottles: 'คนละขวด คนละเหตุผลที่จะหลงรัก',
    fourStarts: 'สี่จุดเริ่มต้น ปรับตัวเลือกได้เมื่อไรก็ได้',
    bottles: 'ขวด',
    pickedForYou: 'คัดให้คุณ',
    toExplore: 'ให้สำรวจ',
    yourCues: 'สัญญาณของคุณ',
    openDiscovery: 'เปิดรับการค้นพบ',
    shortlist: 'รายการสั้น ไม่ใช่กฎ ขวดที่คุณรักคือขวดที่ใช่',
    demo: 'สาธิต · ไวน์สมมติและการจับคู่เพื่อแสดงตัวอย่าง ไม่มีข้อมูลลูกค้า',
    scrollFour: 'เลื่อนเพื่อดูทั้งสี่ขวด ↓',
    connection: 'ความเชื่อมโยง',
    littleDifferent: 'ต่างออกไปนิด',
    backToWine: (name) => `กลับไปที่ ${name}`,
    matched: 'ที่ตรงกัน',
    why: {
      tasteBefore: 'คุณเลือก',
      tasteAfter: (character) => ` และนั่นปรากฏเป็น${character} `,
      pairing: (pairing) => `${pairing} `,
      foodBefore: 'เลยเข้ากับ',
      foodAfter: ' ',
      occasionBefore: 'เหมาะกับ',
      occasionAfter: ' ',
      peopleBefore: 'คนที่มองว่าตัวเองเป็น',
      peopleSame: 'มักชอบขวดนี้',
      peopleCharacter: (character) => `มักชอบ${character}แบบนี้`,
      peopleMoodBefore: ' โดยเฉพาะเมื่ออยากได้อารมณ์',
      peopleMoodAfter: ' ',
      moodBefore: 'คนที่มองว่าตัวเอง',
      moodAfter: (character) => `มักชอบ${character}แบบนี้ `,
    },
    reflected: (count) => `โปรไฟล์ตัวอย่างนี้สะท้อน ${count} ตัวเลือกของคุณ`,
    noDirectMatch: 'อีกทางเลือกหนึ่ง ไม่ตรงกับตัวเลือกของคุณโดยตรง',
    bestMatch: 'คู่ที่เหมาะกับคุณที่สุด',
    tasteProfile: 'โปรไฟล์รสชาติ',
    palateNote: 'คะแนนประกอบจาก 0 ถึง 100 สำหรับขวดตัวอย่างนี้',
    palate: {
      acidity: 'ความเปรี้ยว',
      sweetness: 'ความหวาน',
      tannin: 'แทนนิน',
      body: 'เนื้อไวน์',
      fruit: 'ผลไม้',
      oak: 'โอ๊ก',
      finish: 'ฟินิช',
      intensity: 'ความเข้ม',
    },
    notes: {
      'red-fruit': 'ผลไม้แดง',
      'dark-fruit': 'ผลไม้เข้ม',
      citrus: 'ส้ม',
      'stone-fruit': 'ผลไม้เนื้อใน',
      floral: 'ดอกไม้',
      spice: 'เครื่องเทศ',
      oak: 'โอ๊ก',
      vanilla: 'วานิลลา',
      cedar: 'ซีดาร์',
      earth: 'โทนดิน',
      mineral: 'แร่ธาตุ',
      honey: 'น้ำผึ้ง',
      melon: 'เมลอน',
      saline: 'เค็ม',
      brioche: 'บรีโอช',
      bubbles: 'ฟอง',
    },
    level: {
      complexity: 'ความซับซ้อน',
      minerality: 'แร่ธาตุ',
      freshness: 'ความสด',
      bitterness: 'ความขม',
    },
    levelName: { low: 'ต่ำ', medium: 'กลาง', high: 'สูง' },
    origin: {
      soleil: {
        grape: 'เกรอนาชให้เชอร์รีสุก ซีราห์เติมพริกไทยและเส้นที่แน่นขึ้น',
        region: 'ไร่ทางใต้ของหุบเขาโรนอบอุ่น องุ่นจึงสุกเต็มที่พร้อมขอบเครื่องเทศ',
        vintage: 'ปี 2022 ร้อนและแห้ง ทำให้วินเทจนี้เต็มและเข้มข้นขึ้น',
      },
      mare: {
        grape: 'แวร์เมนติโนแห้งและกรอบ มีส้มและความเค็มจางๆ',
        region: 'ชายฝั่งซาร์ดิเนียให้ความสดแบบแร่ธาตุ มากกว่าความหวานของผลไม้สุก',
        vintage: 'ปี 2024 ยังอ่อน บรรจุขวดให้ชิมสดใสแบบชายฝั่ง',
      },
      flora: {
        grape: 'เกรอนาชสำหรับโรเซ่เก็บเร็ว ผลไม้จึงละมุนและไวน์ยังแห้ง',
        region: 'โพรวองซ์ขึ้นชื่อเรื่องโรเซ่สีอ่อน เนื้อเบา กลิ่นสตรอว์เบอร์รีและพีช',
        vintage: 'ปี 2024 เนื้อนุ่ม ผลไม้แผ่วๆ และไม่หวาน',
      },
      festa: {
        grape: 'เกลราคือองุ่นของโพรเซกโก ลูกแพร์ ดอกไม้ขาว และฟองเบา',
        region: 'เนินเขาเวเนโตให้ฟองละเอียดและสไตล์กึ่งแห้งเล็กน้อย',
        vintage: 'ปี 2024 สดใหม่ เหมาะเปิดดื่มขณะผลไม้และฟองยังมีชีวิต',
      },
      cendre: {
        grape: 'กาแบร์เนโซวีญงให้พลัมเข้ม ซีดาร์ และเส้นแทนนินที่แน่น',
        region: 'พื้นที่อบอุ่นของทัสคานีให้ไวน์แดงนี้ความลึก และขอเวลาอีกนิด',
        vintage: 'ปี 2019 อยู่ในขวดมาหลายปี ฟินิชจึงยาวและนิ่งขึ้น',
      },
      brume: {
        grape: 'ปิโนต์นัวร์เนื้อเบา มีเชอร์รีแดงและกลิ่นพื้นป่าจางๆ',
        region: 'เบอร์กันดีคือต้นแบบของแดงสีอ่อน นุ่มแบบซิลกี้',
        vintage: 'ปี 2021 ทำให้ไวน์ยังเบา ไม่หนัก',
      },
      lumen: {
        grape: 'เชอนินบลองแห้งและมีน้ำผึ้งพร้อมกัน ควินซ์ แอปเปิล และเส้นแร่ธาตุ',
        region: 'ลัวร์ให้เชอนินขอบที่สะอาดแบบหิน',
        vintage: 'ปี 2023 ยังอ่อน ผลไม้ยังสว่างและฟินิชแห้ง',
      },
      sera: {
        grape: 'การ์กาเนกานุ่มและหอม มีพีชขาวและดอกอัลมอนด์',
        region: 'เนินเขาเวเนโตรักษาให้ขาวขวดนี้ง่ายและหอมละมุน',
        vintage: 'ปี 2024 สดใหม่ ดื่มขณะกลิ่นยังนุ่ม',
      },
      aube: {
        grape: 'แซงโซต์สำหรับโรเซ่ยังแห้ง มีแตงโมและความเค็มชัด',
        region: 'แดดของล็องก์ด็อกทำให้โรเซ่สว่างและเค็มกว่า',
        vintage: 'ปี 2024 สดและยังอ่อน เหมาะกับเย็นที่อบอุ่น',
      },
      petalo: {
        grape: 'ปิโนต์กรีจิโอทำโรเซ่สีทองแดงได้ มีราสเบอร์รีขาวและฟินิชนุ่ม',
        region: 'เวเนโตให้โรเซ่ขวดนี้สีอ่อนและโน้ตดอกไม้ที่เงียบ',
        vintage: 'ปี 2023 นั่งตัวพอให้เนื้อนุ่ม ไม่คม',
      },
      velo: {
        grape: 'ชาร์ดอนเนย์และปิโนต์นัวร์ให้บรีโอช เปลือกเลมอน และฟองละเอียด',
        region: 'ชอล์กของชองปาญรักษาฟองให้ละเอียดและฟินิชยาว',
        vintage: 'ปี 2019 จริงจังขึ้น เป็นการฉลองที่ช้าลง',
      },
      brio: {
        grape: 'ลัมบรุสโกเป็นแดงมีฟอง เชอร์รีเข้มและขอบขมเล็กน้อย',
        region: 'เอมีเลีย-โรมัญญาทำสไตล์นี้สำหรับโต๊ะอาหาร ขี้เล่นมากกว่าเป็นทางการ',
        vintage: 'ปี 2023 ยังมีชีวิต ฟองยังสว่าง',
      },
    },
    bottleOf: (name) => `ขวด ${name}`,
    moreLikeThis: 'ขวดที่คล้ายกัน',
    hideSimilar: 'ซ่อนขวดที่คล้าย',
    similarHeading: 'โปรไฟล์ที่ใกล้เคียง',
    moreLike: (name) => `แสดงไวน์สามขวดที่คล้าย ${name}`,
    hideLike: (name) => `ซ่อนไวน์ที่คล้าย ${name}`,
    cellarTitle: 'คลังไวน์',
    closerLook: 'ไวน์ดี มองให้ใกล้ขึ้น',
    filterAll: 'ทั้งหมด',
    filterType: 'ชนิด',
    filterGrape: 'องุ่น',
    filterMaker: 'ผู้ผลิต',
    filterYear: 'ปี',
    filterRegion: 'ภูมิภาค',
    filterCountry: 'ประเทศ',
    abvLabel: 'แอลกอฮอล์',
    colWine: 'ไวน์',
    noMatches: 'ไม่มีขวดที่ตรงกับตัวกรอง',
    clearFilters: 'ล้างตัวกรอง',
    closeDetails: 'ปิด',
    tapForDetails: 'แตะขวดเพื่อดูบันทึกเต็ม',
    bottleCount: '04 ขวด',
    showInShowcase: (name) => `แสดง ${name} บนเวที`,
    tapBottle: 'แตะขวดเพื่อให้มันเด่นขึ้น',
    sampleCollection: 'คอลเลกชันตัวอย่างสมมติ',
    per750: '/ 750 มล.',
    groupTitle: {
      taste: 'รสชาติ',
      mood: 'อารมณ์',
      occasion: 'ฤดูและโอกาส',
      food: 'อาหาร',
      gift: 'ของขวัญให้',
    },
    groupDetail: {
      taste: 'รายละเอียด',
      mood: 'ตั้งความรู้สึก',
      occasion: 'วันสำคัญ ช่วงเวลาเล็กๆ',
      food: 'มีอะไรบนโต๊ะไหม',
      gift: 'มีใครในใจ',
    },
    wine: {
      soleil: {
        grape: 'เกรอนาช · ซีราห์',
        region: 'หุบเขาโรน',
        country: 'ฝรั่งเศส',
        description: 'เชอร์รีสุกจากแสงแดด กลิ่นเครื่องเทศแผ่วๆ และฟินิชที่ค่อยเป็นค่อยไปอย่างงดงาม',
      },
      mare: {
        grape: 'แวร์เมนติโน',
        region: 'ซาร์ดิเนีย',
        country: 'อิตาลี',
        description: 'ส้มสดใส กลิ่นไอทะเล และฟินิชแร่ธาตุสะอาด รสของชายฝั่ง',
      },
      flora: {
        grape: 'เกรอนาช โรเซ่',
        region: 'โพรวองซ์',
        country: 'ฝรั่งเศส',
        description: 'สตรอว์เบอร์รีป่า พีชละมุน และความอบอุ่นเงียบๆ ของค่ำคืนในโพรวองซ์',
      },
      festa: {
        grape: 'เกลรา · โพรเซกโก',
        region: 'เวเนโต',
        country: 'อิตาลี',
        description: 'ลูกแพร์สด ดอกไม้สีขาว และฟองละเอียด สดใสอย่างเป็นธรรมชาติ',
      },
      cendre: {
        grape: 'กาแบร์เน โซวีญอง',
        region: 'ทัสกานี',
        country: 'อิตาลี',
        description: 'พลัมเข้มและกลิ่นซีดาร์ ฟินิชที่มีแทนนินยาวและขอเวลา',
      },
      brume: {
        grape: 'ปิโนต์ นัวร์',
        region: 'เบอร์กันดี',
        country: 'ฝรั่งเศส',
        description: 'เชอร์รีแดงและกลิ่นพื้นป่าแผ่วๆ เท้าเบา แต่ฟินิชยาว',
      },
      lumen: {
        grape: 'เชอแนง บล็อง',
        region: 'หุบเขาลัวร์',
        country: 'ฝรั่งเศส',
        description: 'ควินซ์ แอปเปิลหอมน้ำผึ้ง และเส้นแร่ธาตุสะอาด แห้ง พร้อมประกายที่เงียบ',
      },
      sera: {
        grape: 'การ์กาเนกา',
        region: 'เวเนโต',
        country: 'อิตาลี',
        description: 'พีชขาวและดอกอัลมอนด์ อ่อน ง่าย และหอมอย่างละมุน',
      },
      aube: {
        grape: 'แซงโซ',
        region: 'ล็องก์ด็อก',
        country: 'ฝรั่งเศส',
        description: 'แตงโมและความเค็มจางๆ โรเซ่ที่แห้งและสว่างกว่า สำหรับเย็นวันที่อบอุ่น',
      },
      petalo: {
        grape: 'ปิโนต์ กรีโจ',
        region: 'เวเนโต',
        country: 'อิตาลี',
        description: 'สีทองแดงอ่อน ราสป์เบอร์รี่ขาว และฟินิชที่นุ่ม หอมดอกไม้อย่างเงียบๆ',
      },
      velo: {
        grape: 'ชาร์ดอนเนย์ · ปิโนต์ นัวร์',
        region: 'ชองปาญ',
        country: 'ฝรั่งเศส',
        description: 'บริยอช เปลือกเลมอน และฟองละเอียดที่อยู่ยาว งานเฉลิมฉลองที่ช้าลง',
      },
      brio: {
        grape: 'ลัมบรุสโก',
        region: 'เอมีเลีย-โรมัญญา',
        country: 'อิตาลี',
        description: 'เชอร์รีเข้มและฟองที่ฟู ขี้เล่น ขมบางๆ และทำมาเพื่อโต๊ะอาหาร',
      },
    },
    type: { Red: 'แดง', White: 'ขาว', Rosé: 'โรเซ่', Sparkling: 'สปาร์กลิง' },
  },
  zh: {
    cellar: '酒窖',
    seeWineList: '查看酒单',
    showcase: '展台',
    openCellar: '打开酒窖',
    backToShowcase: '回到展台',
    discover: '促销',
    recommendMe: '给我推荐一款',
    feeling: '一瓶酒。一种心情。一种可能。',
    swipe: '滑动探索',
    previousWine: '上一支',
    nextWine: '下一支',
    carouselLabel: '葡萄酒轮播',
    carouselHint: '左右滑动，让另一支酒成为焦点。',
    curated: '围绕你挑选',
    recommendTitle: '给我推荐一款。',
    paneHint: '挑几个。跟着好奇走。',
    yourPicks: '我想找一款…',
    wineType: '葡萄酒类型',
    forSection: '送给...',
    forMe: '给我自己',
    forSomeone: '送给别人',
    whoFor: '送给谁',
    whoDetail: '选一位',
    personType: '他们什么样',
    iAm: '我是...',
    personDetail: '可以多选',
    closePreferences: '关闭偏好',
    selected: (count) => `已选 ${count}`,
    railHint: (title) => `${title}选项，横向滑动查看更多`,
    clear: '清除',
    clearAll: '清除全部偏好',
    recommend: '推荐',
    recommendWines: '推荐葡萄酒',
    refine: '调整选择',
    personalEdit: '你的个人精选',
    moreYou: '更像你一点。',
    curiosity: '让好奇心来选。',
    differentBottles: '不同的瓶子。爱上它们的理由也不同。',
    fourStarts: '四个起点。随时都可以再调整选择。',
    bottles: '瓶',
    pickedForYou: '为你挑选',
    toExplore: '供探索',
    yourCues: '你的线索',
    openDiscovery: '乐于发现',
    shortlist: '一份短名单，不是规则。你爱上的那瓶就是对的。',
    demo: '演示 · 虚构葡萄酒与示意匹配。没有客户数据。',
    scrollFour: '滚动查看全部四支 ↓',
    connection: '其中的联系',
    littleDifferent: '稍有不同',
    backToWine: (name) => `返回${name}`,
    matched: '吻合',
    why: {
      tasteBefore: '你选了',
      tasteAfter: (character) => `，这正是杯中的${character}。`,
      pairing: (pairing) => `${pairing}`,
      foodBefore: '所以它适合',
      foodAfter: '。',
      occasionBefore: '也适合你的',
      occasionAfter: '。',
      peopleBefore: '认为自己是',
      peopleSame: '的人，往往喜欢这瓶酒',
      peopleCharacter: (character) => `的人，往往喜欢这种${character}`,
      peopleMoodBefore: '，尤其当他们想要',
      peopleMoodAfter: '的心情时。',
      moodBefore: '认为自己',
      moodAfter: (character) => `的人，往往喜欢这种${character}。`,
    },
    reflected: (count) => `这份示例档案呼应了你的 ${count} 个选择`,
    noDirectMatch: '另一种选择，和你的偏好没有直接重合',
    bestMatch: '最适合你',
    tasteProfile: '风味轮廓',
    palateNote: '这支示例酒的示意分数，刻度从 0 到 100。',
    palate: {
      acidity: '酸度',
      sweetness: '甜度',
      tannin: '单宁',
      body: '酒体',
      fruit: '果味',
      oak: '橡木',
      finish: '余韵',
      intensity: '浓度',
    },
    notes: {
      'red-fruit': '红色水果',
      'dark-fruit': '深色水果',
      citrus: '柑橘',
      'stone-fruit': '核果',
      floral: '花香',
      spice: '香料',
      oak: '橡木',
      vanilla: '香草',
      cedar: '雪松',
      earth: '泥土',
      mineral: '矿物',
      honey: '蜂蜜',
      melon: '瓜香',
      saline: '盐感',
      brioche: '布里奥什',
      bubbles: '气泡',
    },
    level: {
      complexity: '复杂度',
      minerality: '矿物感',
      freshness: '新鲜度',
      bitterness: '苦味',
    },
    levelName: { low: '低', medium: '中', high: '高' },
    origin: {
      soleil: {
        grape: '歌海娜带来成熟樱桃，西拉补上胡椒和更清晰的结构。',
        region: '罗讷河谷南部温暖，葡萄得以充分成熟，并带一点香料。',
        vintage: '2022 年炎热干燥，这一年更饱满、更集中。',
      },
      mare: {
        grape: '维蒙蒂诺干而脆，有柑橘和一丝盐感。',
        region: '撒丁岛海岸呈现的是矿物般的清新，而不是熟成的甜味。',
        vintage: '2024 年还很年轻，装瓶是为了明亮的海岸风味。',
      },
      flora: {
        grape: '做桃红的歌海娜采收较早，果味细，酒仍是干型。',
        region: '普罗旺斯以浅色、轻盈的桃红著称，带草莓和桃子。',
        vintage: '2024 年质地柔和，果味安静，并不甜。',
      },
      festa: {
        grape: '格拉拉是普罗塞克的葡萄：梨子、白花，和轻盈的气泡。',
        region: '威尼托的山坡带来细腻气泡和微微半干的风格。',
        vintage: '2024 年很新鲜，适合在果味和气泡还活泼时打开。',
      },
      cendre: {
        grape: '赤霞珠带来深色李子、雪松，和结实的单宁。',
        region: '托斯卡纳较暖的园地给了这支红葡萄酒深度，也需要一点时间。',
        vintage: '2019 年已在瓶中沉淀几年，收尾更长、更安定。',
      },
      brume: {
        grape: '黑皮诺保持轻盈，有红樱桃和一丝森林地面的气息。',
        region: '勃艮第是这种浅色、丝滑红葡萄酒的参照。',
        vintage: '2021 年让酒体留在轻盈，而不是厚重。',
      },
      lumen: {
        grape: '白诗南可以又干又带蜜香：榅桲、苹果，和一条矿物线。',
        region: '卢瓦尔给白诗南干净的石头边缘。',
        vintage: '2023 年还年轻，果味明亮，收尾是干的。',
      },
      sera: {
        grape: '伽尔加内加柔和而有花香，带白桃和杏花。',
        region: '威尼托的山坡让这支白葡萄酒容易入口，香气也轻。',
        vintage: '2024 年很新鲜，适合在香气还柔和时喝。',
      },
      aube: {
        grape: '神索做的桃红保持干型，有西瓜和清楚的盐感。',
        region: '朗格多克的阳光做出更明亮、更带盐味的桃红。',
        vintage: '2024 年鲜明而年轻，适合温暖的傍晚。',
      },
      petalo: {
        grape: '灰皮诺可以酿成铜色桃红，有白覆盆子和丝滑的收尾。',
        region: '威尼托给了这支桃红浅淡的颜色和安静的花香。',
        vintage: '2023 年刚刚安定下来，口感丝滑而不尖。',
      },
      velo: {
        grape: '霞多丽和黑皮诺带来布里奥什、柠檬皮，和细腻的气泡。',
        region: '香槟的白垩土让气泡细、余韵长。',
        vintage: '2019 年更认真：一场放慢的庆祝。',
      },
      brio: {
        grape: '蓝布鲁斯科是带气泡的红葡萄酒，有深色樱桃和轻微的苦味。',
        region: '艾米利亚-罗马涅把这种风格做给餐桌，活泼而不是正式。',
        vintage: '2023 年仍然活泼，泡沫还很明亮。',
      },
    },
    bottleOf: (name) => `${name} 酒瓶`,
    moreLikeThis: '更多类似这支',
    hideSimilar: '收起类似',
    similarHeading: '相近的风味轮廓',
    moreLike: (name) => `查看三支与${name}相似的酒`,
    hideLike: (name) => `收起与${name}相似的酒`,
    cellarTitle: '酒窖。',
    closerLook: '好酒。再看近一些。',
    filterAll: '全部',
    filterType: '类型',
    filterGrape: '葡萄',
    filterMaker: '酒庄',
    filterYear: '年份',
    filterRegion: '产区',
    filterCountry: '国家',
    abvLabel: '酒精度',
    colWine: '酒',
    noMatches: '没有符合这些筛选的酒。',
    clearFilters: '清除筛选',
    closeDetails: '关闭',
    tapForDetails: '点一支酒查看完整说明。',
    bottleCount: '04 瓶',
    showInShowcase: (name) => `在展台中展示 ${name}`,
    tapBottle: '点一支酒，让它成为焦点。',
    sampleCollection: '虚构示例收藏',
    per750: '/ 750 毫升',
    groupTitle: {
      taste: '口味',
      mood: '心情',
      occasion: '时节与场合',
      food: '食物',
      gift: '送给',
    },
    groupDetail: {
      taste: '具体一些',
      mood: '定下心情',
      occasion: '重要的日子，微小的片刻。',
      food: '桌上有什么？',
      gift: '心里有个人',
    },
    wine: {
      soleil: {
        grape: '歌海娜 · 西拉',
        region: '罗讷河谷',
        country: '法国',
        description: '阳光熟成的樱桃，一缕香料，收尾悠然而漂亮。',
      },
      mare: {
        grape: '维蒙蒂诺',
        region: '撒丁岛',
        country: '意大利',
        description: '明亮的柑橘、海风，以及干净的矿物收尾。一口海岸的味道。',
      },
      flora: {
        grape: '歌海娜桃红',
        region: '普罗旺斯',
        country: '法国',
        description: '野草莓，细腻的桃子，普罗旺斯黄昏里安静的暖意。',
      },
      festa: {
        grape: '格拉拉 · 普罗塞克',
        region: '威尼托',
        country: '意大利',
        description: '新鲜的梨、白花，和一缕细腻气泡。明亮得毫不费力。',
      },
      cendre: {
        grape: '赤霞珠',
        region: '托斯卡纳',
        country: '意大利',
        description: '深色李子与雪松。悠长的单宁收尾，值得慢慢等。',
      },
      brume: {
        grape: '黑皮诺',
        region: '勃艮第',
        country: '法国',
        description: '红樱桃和一丝森林地面的气息。脚步轻，收尾长。',
      },
      lumen: {
        grape: '白诗南',
        region: '卢瓦尔河谷',
        country: '法国',
        description: '榅桲、蜜香苹果，以及一条干净的矿物线。干型，带着安静的光。',
      },
      sera: {
        grape: '加尔加内加',
        region: '威尼托',
        country: '意大利',
        description: '白桃与杏花。柔和、容易，香气温润。',
      },
      aube: {
        grape: '神索',
        region: '朗格多克',
        country: '法国',
        description: '西瓜和一丝盐感。更干、更明亮的桃红，适合温暖的傍晚。',
      },
      petalo: {
        grape: '灰皮诺',
        region: '威尼托',
        country: '意大利',
        description: '浅铜色、白树莓，以及丝滑的收尾。安静的花香。',
      },
      velo: {
        grape: '霞多丽 · 黑皮诺',
        region: '香槟',
        country: '法国',
        description: '布里奥修、柠檬皮，以及细腻而持久的气泡。放慢的庆祝。',
      },
      brio: {
        grape: '蓝布鲁斯科',
        region: '艾米利亚-罗马涅',
        country: '意大利',
        description: '深色樱桃和一层泡沫。活泼，微微带苦，为餐桌而生。',
      },
    },
    type: { Red: '红葡萄酒', White: '白葡萄酒', Rosé: '桃红', Sparkling: '起泡酒' },
  },
};
