import { createContext, useContext, useState } from 'react';
import type { ReactNode } from 'react';
import { messages } from '../i18n/messages';
import { kicker } from '../i18n/types';
import type { Language } from '../i18n/types';
import type { Wine } from '../data/wines';

type LocaleState = {
  language: Language;
  setLanguage: (language: Language) => void;
};

const LocaleContext = createContext<LocaleState | null>(null);

export function LocaleProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<Language>('en');
  return <LocaleContext value={{ language, setLanguage }}>{children}</LocaleContext>;
}

export function useLocale() {
  const value = useContext(LocaleContext);
  if (!value) throw new Error('Locale must be used within LocaleProvider');
  return value;
}

export function useMessages() {
  const { language } = useLocale();
  return messages[language];
}

export function useLocalizedWine(wine: Wine) {
  const { language } = useLocale();
  const translated = messages[language].wine[wine.id as keyof (typeof messages)['en']['wine']];
  const copy = translated ?? {
    grape: wine.grape,
    region: wine.region,
    country: wine.country,
    description: wine.description,
  };
  const type = messages[language].type[wine.type];
  return {
    grape: copy.grape,
    region: copy.region,
    country: copy.country,
    description: copy.description,
    type,
    place: `${kicker(copy.region, language)} / ${kicker(copy.country, language)}`,
    typeLabel: kicker(type, language),
  };
}
