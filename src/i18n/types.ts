export type Language = 'en' | 'th' | 'zh';

export const languages: { id: Language; label: string; accessibilityLabel: string }[] = [
  { id: 'en', label: 'EN', accessibilityLabel: 'English' },
  { id: 'th', label: 'ไทย', accessibilityLabel: 'ภาษาไทย' },
  { id: 'zh', label: '中文', accessibilityLabel: '中文' },
];

/** Small labels stay uppercase in English. Thai and Chinese have no case. */
export function kicker(text: string, language: Language) {
  return language === 'en' ? text.toUpperCase() : text;
}
