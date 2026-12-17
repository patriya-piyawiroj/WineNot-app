import { optionLabels } from '../i18n/options.ts';
import type { Language } from '../i18n/types.ts';

export const preferenceGroups = [
  {
    id: 'taste',
    title: 'Taste',
    detail: 'The specifics',
    options: [
      ['dry', 'Dry'],
      ['acidic', 'Acidic'],
      ['tannins', 'Tannins'],
      ['fruity', 'Fruity'],
      ['light', 'Light-bodied'],
      ['full', 'Full-bodied'],
      ['low-tannins', 'Low tannins'],
      ['soft-acidity', 'Soft acidity'],
      ['sweet', 'Sweet'],
      ['off-dry', 'Off-dry'],
      ['earthy', 'Earthy'],
      ['oaky', 'Oaky'],
      ['floral', 'Floral'],
      ['citrusy', 'Citrusy'],
      ['spicy', 'Spicy'],
      ['mineral', 'Mineral'],
      ['silky', 'Silky'],
      ['bubbly', 'Bubbly'],
    ],
  },
  {
    id: 'mood',
    title: 'Mood',
    detail: 'Set the feeling',
    options: [
      ['excited', 'Excited'],
      ['relaxed', 'Relaxed'],
      ['familiar', 'Familiar'],
      ['romantic', 'Romantic'],
      ['adventurous', 'Adventurous'],
      ['curious', 'Curious'],
      ['celebratory', 'Celebratory'],
      ['reflective', 'Reflective'],
      ['playful', 'Playful'],
      ['cozy', 'Cozy'],
      ['confident', 'Confident'],
      ['spontaneous', 'Spontaneous'],
    ],
  },
  {
    id: 'occasion',
    title: 'Season / occasion',
    detail: 'Big days. Little moments.',
    options: [
      ['anniversary', 'Anniversary'],
      ['birthday', 'Birthday'],
      ['promotion', 'Promotion'],
      ['date-night', 'Date night'],
      ['dinner-party', 'Dinner party'],
      ['wedding', 'Wedding'],
      ['housewarming', 'Housewarming'],
      ['just-because', 'Just because'],
      ['summer', 'Summer evening'],
      ['winter', 'Winter night'],
      ['spring', 'Spring picnic'],
      ['holiday', 'Holiday dinner'],
      ['brunch', 'Weekend brunch'],
      ['new-year', 'New Year’s Eve'],
    ],
  },
  {
    id: 'food',
    title: 'Food',
    detail: 'Something on the table?',
    options: [
      ['pasta', 'Pasta'],
      ['steak', 'Steak'],
      ['asian-spicy', 'Asian & spicy'],
      ['pizza', 'Pizza'],
      ['chicken', 'Chicken'],
      ['cheese', 'Cheese'],
      ['seafood', 'Seafood'],
      ['sushi', 'Sushi'],
      ['bbq', 'BBQ'],
      ['mushroom', 'Mushroom risotto'],
      ['vegetables', 'Roast vegetables'],
      ['chocolate', 'Chocolate'],
      ['salad', 'Salad'],
      ['dessert', 'Dessert'],
    ],
  },
  {
    id: 'gift',
    title: 'Gift for',
    detail: 'Someone in mind',
    options: [
      ['mom', 'Mom'],
      ['dad', 'Dad'],
      ['partner', 'Partner'],
      ['friend', 'Best friend'],
      ['host', 'The host'],
      ['colleague', 'A colleague'],
      ['beginner', 'A wine beginner'],
      ['enthusiast', 'A wine lover'],
      ['foodie', 'A foodie'],
      ['celebrating', 'Someone celebrating'],
      ['sweet-tooth', 'A sweet tooth'],
      ['dry-palate', 'A dry palate'],
      ['classic', 'A classic'],
      ['explorer', 'An explorer'],
      ['easygoing', 'Easygoing'],
      ['homebody', 'A homebody'],
      ['night-owl', 'A night owl'],
      ['host-spirit', 'The one who hosts'],
      ['a-romantic', 'A romantic'],
      ['minimalist', 'A minimalist'],
      ['rich-taste', 'Someone who likes it rich'],
      ['bubble-lover', 'A bubble lover'],
      ['fruit-first', 'Fruit first'],
      ['spice-fan', 'A spice fan'],
    ],
  },
] as const;

export const recipientIds = ['mom', 'dad', 'partner', 'friend', 'host', 'colleague'] as const;
export const personTypeIds = [
  'beginner',
  'enthusiast',
  'foodie',
  'celebrating',
  'sweet-tooth',
  'dry-palate',
  'classic',
  'explorer',
  'easygoing',
  'homebody',
  'night-owl',
  'host-spirit',
  'a-romantic',
  'minimalist',
  'rich-taste',
  'bubble-lover',
  'fruit-first',
  'spice-fan',
] as const;

export type Category = (typeof preferenceGroups)[number]['id'];
export type Preferences = Record<Category, string[]>;
export const emptyPreferences = (): Preferences => ({
  taste: [],
  mood: [],
  occasion: [],
  food: [],
  gift: [],
});
export const selectionCount = (preferences: Preferences) =>
  Object.values(preferences).reduce((sum, values) => sum + values.length, 0);
export const optionLabel = (category: Category, id: string, language: Language = 'en') => {
  const english =
    preferenceGroups
      .find((group) => group.id === category)
      ?.options.find(([value]) => value === id)?.[1] ?? id;
  if (language === 'en') return english;
  return optionLabels[language][id] ?? english;
};

export function selectRecipient(preferences: Preferences, id: string): Preferences {
  if (!recipientIds.some((value) => value === id)) return preferences;
  const kept = preferences.gift.filter(
    (value) => !recipientIds.some((recipient) => recipient === value),
  );
  return {
    ...preferences,
    gift: preferences.gift.includes(id) ? kept : [...kept, id],
  };
}

export function togglePreference(
  preferences: Preferences,
  category: Category,
  id: string,
): Preferences {
  if (
    !preferenceGroups
      .find((group) => group.id === category)
      ?.options.some(([value]) => value === id)
  )
    return preferences;
  const values = preferences[category];
  return {
    ...preferences,
    [category]: values.includes(id) ? values.filter((value) => value !== id) : [...values, id],
  };
}
