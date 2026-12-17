export const countryFlags: Record<string, string> = {
  France: '🇫🇷',
  Italy: '🇮🇹',
};

export function countryFlag(country: string) {
  return countryFlags[country] ?? '';
}
