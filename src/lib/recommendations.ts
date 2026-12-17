import { optionLabel, preferenceGroups, selectionCount } from '../data/preferences.ts';
import type { Category, Preferences } from '../data/preferences.ts';
import { wineProfiles } from '../data/wineProfiles.ts';
import { narratives } from '../i18n/narratives.ts';
import type { Language } from '../i18n/types.ts';

const weights: Record<Category, number> = { taste: 6, food: 4, mood: 2, occasion: 2, gift: 2 };
const list = (values: string[], language: Language): string => {
  if (language === 'zh') {
    if (values.length > 3) return `${values.slice(0, 3).join('、')}等 ${values.length - 3} 个选择`;
    if (values.length < 3) return values.join('和');
    return `${values.slice(0, -1).join('、')}和${values.at(-1)}`;
  }
  if (language === 'th') {
    if (values.length > 3)
      return `${values.slice(0, 3).join(', ')} และอีก ${values.length - 3} ตัวเลือก`;
    if (values.length < 3) return values.join(' และ ');
    return `${values.slice(0, -1).join(', ')} และ ${values.at(-1)}`;
  }
  return values.length > 3
    ? `${values.slice(0, 3).join(', ')} and ${values.length - 3} more choices`
    : values.length < 3
      ? values.join(' and ')
      : `${values.slice(0, -1).join(', ')} and ${values.at(-1)}`;
};
const labels = (category: Category, values: string[], language: Language) =>
  list(
    values.map((id) => {
      const label = optionLabel(category, id, language);
      return language === 'en' ? label.toLowerCase() : label;
    }),
    language,
  );

const emptyHeadlines = {
  en: ['Start here', 'A coastal detour', 'Something softer', 'A little celebration'],
  th: ['เริ่มที่นี่', 'อ้อมไปชายฝั่ง', 'นุ่มกว่าสักหน่อย', 'ฉลองเล็กๆ'],
  zh: ['从这里开始', '沿海的绕路', '更柔和的一支', '小小的庆祝'],
} as const;

function headlineFor(
  language: Language,
  index: number,
  count: number,
  matchCount: number,
  wineId: string,
) {
  if (!count) return emptyHeadlines[language][index] ?? emptyHeadlines[language][0];
  if (!matchCount) return { en: 'Worth exploring', th: 'น่าลองสำรวจ', zh: '值得一试' }[language];
  if (index === 0)
    return { en: 'Your closest match', th: 'ใกล้เคียงที่สุด', zh: '最贴近你的一支' }[language];
  if (wineId === 'mare')
    return {
      en: 'A curious little detour',
      th: 'อ้อมเล็กๆ ที่น่าสนใจ',
      zh: '一段好奇的小绕路',
    }[language];
  if (wineId === 'festa')
    return { en: 'A brighter direction', th: 'ทิศทางที่สดใสกว่า', zh: '更明亮的方向' }[language];
  return {
    en: 'Another side of your taste',
    th: 'อีกด้านของรสที่คุณชอบ',
    zh: 'คุณ口味的另一面',
  }[language];
}

export interface SimilarWine {
  wineId: string;
  score: number;
  because: string;
}

const profileOrder = Object.keys(wineProfiles);

function sharedLabels(
  source: (typeof wineProfiles)[string],
  profile: (typeof wineProfiles)[string],
  category: Category,
  language: Language,
) {
  return source[category]
    .filter((value) => profile[category].includes(value))
    .map((value) => {
      const label = optionLabel(category, value, language);
      return language === 'en' ? label.toLowerCase() : label;
    });
}

/** Three other bottles, nearest profile first. Scores stay internal. */
export function similarWines(wineId: string, language: Language = 'en', count = 3): SimilarWine[] {
  const source = wineProfiles[wineId];
  if (!source) return [];
  return Object.entries(wineProfiles)
    .filter(([id]) => id !== wineId)
    .map(([id, profile]) => {
      const story =
        language === 'en'
          ? profile
          : (narratives[language][id as keyof (typeof narratives)['th']] ?? profile);
      const score = preferenceGroups.reduce((sum, { id: category }) => {
        const shared = source[category].filter((value) => profile[category].includes(value)).length;
        const union = new Set([...source[category], ...profile[category]]).size;
        return sum + (union ? (weights[category] * shared) / union : 0);
      }, 0);
      const tastes = sharedLabels(source, profile, 'taste', language);
      const picked = (
        tastes.length >= 2
          ? tastes
          : [
              ...tastes,
              ...sharedLabels(source, profile, 'food', language),
              ...sharedLabels(source, profile, 'mood', language),
            ]
      ).slice(0, 3);
      const because = picked.length
        ? language === 'zh'
          ? `同样有${list(picked, language)}。`
          : language === 'th'
            ? `ใกล้กันที่${list(picked, language)}`
            : `Shares ${list(picked, language)}.`
        : language === 'zh'
          ? `轮廓相近，性格不同：${story.character}`
          : language === 'th'
            ? `โปรไฟล์ใกล้กัน แต่คนละบุคลิก: ${story.character}`
            : `A nearby profile, with a different character: ${story.character}`;
      return { wineId: id, score, because };
    })
    .sort(
      (a, b) =>
        b.score - a.score || profileOrder.indexOf(a.wineId) - profileOrder.indexOf(b.wineId),
    )
    .slice(0, count);
}

export interface Recommendation {
  wineId: string;
  score: number;
  matchCount: number;
  matches: Preferences;
  headline: string;
  reasons: string[];
  context: string;
  difference: string;
  persona: string;
}

/** Local, deterministic demo. Scores are only for ordering, never presented as confidence. */
export function recommend(preferences: Preferences, language: Language = 'en'): Recommendation[] {
  const count = selectionCount(preferences);
  const results = Object.entries(wineProfiles)
    .map(([wineId, profile]) => {
      const story =
        language === 'en'
          ? profile
          : (narratives[language][wineId as keyof (typeof narratives)['th']] ?? profile);
      const matches = Object.fromEntries(
        preferenceGroups.map(({ id }) => [
          id,
          preferences[id].filter((value) => profile[id].includes(value)),
        ]),
      ) as Preferences;
      // Each category has a fixed budget: selecting many mood chips cannot overwhelm taste.
      const score = preferenceGroups.reduce(
        (sum, { id }) =>
          sum +
          (preferences[id].length
            ? (weights[id] * matches[id].length) / preferences[id].length
            : 0),
        0,
      );
      const tasteLabels = labels('taste', matches.taste, language);
      const reasons: string[] = [];
      if (matches.taste.length)
        reasons.push(
          language === 'zh'
            ? `符合你对${tasteLabels}的偏好，带有${story.character}。`
            : language === 'th'
              ? `เข้ากับความชอบเรื่อง${tasteLabels}ของคุณ ด้วย${story.character}`
              : `Matches your ${tasteLabels} preferences, with ${story.character}.`,
        );
      if (matches.food.length) {
        const foodLabels = labels('food', matches.food, language);
        reasons.push(
          language === 'zh'
            ? `桌上是${foodLabels}。${story.pairing}`
            : language === 'th'
              ? `บนโต๊ะ: ${foodLabels} ${story.pairing}`
              : `On the table: ${foodLabels}. ${story.pairing}`,
        );
      }
      if (!reasons.length)
        reasons.push(
          language === 'zh'
            ? `可以期待${story.character}。${count ? '这是一支值得探索的替代，而不是直接的口味或配餐匹配。' : '在你发现自己喜好时的一个起点。'}`
            : language === 'th'
              ? `คาดได้ถึง${story.character} ${count ? 'นี่เป็นทางเลือกให้สำรวจ ไม่ใช่การจับคู่รสหรืออาหารโดยตรง' : 'จุดเริ่มต้นระหว่างที่คุณกำลังค้นว่ารสไหนใช่'}`
              : `Expect ${story.character}. ${count ? 'This is an alternative to explore, rather than a direct taste or food match.' : 'A starting point while you discover what you like.'}`,
        );

      const context: string[] = [];
      if (matches.mood.length || matches.occasion.length) {
        const cues = [
          ...matches.mood.map((id) => optionLabel('mood', id, language)),
          ...matches.occasion.map((id) => optionLabel('occasion', id, language)),
        ].map((label) => (language === 'en' ? label.toLowerCase() : label));
        context.push(
          language === 'zh'
            ? `为你的${list(cues, language)}心情或时刻：${story.moment}`
            : language === 'th'
              ? `สำหรับอารมณ์หรือโอกาสแบบ${list(cues, language)}: ${story.moment}`
              : `For your ${list(cues, language)} mood or moment: ${story.moment}`,
        );
      }
      if (matches.gift.length)
        context.push(
          language === 'zh'
            ? `送给${labels('gift', matches.gift, language)}的礼物想法。${story.persona}`
            : language === 'th'
              ? `ไอเดียของขวัญสำหรับ${labels('gift', matches.gift, language)} ${story.persona}`
              : `A gift idea for ${labels('gift', matches.gift, language)}. ${story.persona}`,
        );
      const neutralRecipients = preferences.gift.filter((id) =>
        ['mom', 'dad', 'partner', 'friend', 'host', 'colleague', 'myself'].includes(id),
      );
      if (neutralRecipients.length) {
        const recipients = labels('gift', neutralRecipients, language);
        context.push(
          language === 'zh'
            ? `要送给${recipients}？对方自己的口味最重要，请根据风味描述判断是否合适。`
            : language === 'th'
              ? `จะให้${recipients}เป็นของขวัญหรือไม่ รสชาติของเขาสำคัญที่สุด ใช้คำบรรยายกลิ่นเพื่อตัดสินว่าเข้ากันไหม`
              : `Gifting to ${recipients}? Their own taste matters most; use the flavour notes to judge the fit.`,
        );
      }

      const missedTaste = preferences.taste.filter((id) => !profile.taste.includes(id));
      const missedLabel = labels('taste', missedTaste, language);
      const difference = missedTaste.length
        ? language === 'zh'
          ? `${missedLabel}不在这瓶酒的风味轮廓里。${story.twist}`
          : language === 'th'
            ? `${missedLabel}อยู่นอกโปรไฟล์รสชาติของขวดนี้ ${story.twist}`
            : `${missedLabel.replace(/^./, (char) => char.toUpperCase())} ${missedTaste.length === 1 ? 'is' : 'are'} outside this bottle’s flavour profile. ${story.twist}`
        : story.twist;
      const matchCount = selectionCount(matches);
      return {
        wineId,
        score,
        matchCount,
        matches,
        headline: '',
        reasons,
        context: context.join(' ') || story.persona,
        difference,
        persona: story.persona,
      };
    })
    .sort((a, b) => b.score - a.score);

  return results.map((result, index) => ({
    ...result,
    headline: headlineFor(language, index, count, result.matchCount, result.wineId),
  }));
}
