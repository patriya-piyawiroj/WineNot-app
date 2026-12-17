import { createContext, useContext, useState } from 'react';
import type { ReactNode } from 'react';
import { emptyPreferences, selectRecipient, togglePreference } from '../data/preferences';
import type { Category, Preferences } from '../data/preferences';
import type { Wine } from '../data/wines';

export type GiftMode = 'me' | 'someone';
export type WineType = Wine['type'];
export const allWineTypes: WineType[] = ['Red', 'White', 'Rosé', 'Sparkling'];

type PreferenceState = {
  preferences: Preferences;
  wineTypes: WineType[];
  giftMode: GiftMode;
  toggle: (category: Category, id: string) => void;
  toggleWineType: (type: WineType) => void;
  chooseRecipient: (id: string) => void;
  setGiftMode: (mode: GiftMode) => void;
  clear: () => void;
};
const PreferenceContext = createContext<PreferenceState | null>(null);

export function PreferenceProvider({ children }: { children: ReactNode }) {
  const [preferences, setPreferences] = useState(emptyPreferences);
  const [wineTypes, setWineTypes] = useState<WineType[]>(allWineTypes);
  const [giftMode, setGiftModeState] = useState<GiftMode>('me');
  return (
    <PreferenceContext
      value={{
        preferences,
        wineTypes,
        giftMode,
        toggle: (category, id) =>
          setPreferences((previous) => togglePreference(previous, category, id)),
        toggleWineType: (type) =>
          setWineTypes((previous) =>
            previous.includes(type)
              ? previous.filter((value) => value !== type)
              : [...previous, type],
          ),
        chooseRecipient: (id) => setPreferences((previous) => selectRecipient(previous, id)),
        setGiftMode: setGiftModeState,
        clear: () => {
          setPreferences(emptyPreferences());
          setWineTypes(allWineTypes);
          setGiftModeState('me');
        },
      }}
    >
      {children}
    </PreferenceContext>
  );
}

export function usePreferences() {
  const value = useContext(PreferenceContext);
  if (!value) throw new Error('Preferences must be used within PreferenceProvider');
  return value;
}
