export type BottleArt = 'soleil' | 'mare' | 'flora' | 'festa';

export interface Wine {
  id: string;
  name: string;
  grape: string;
  maker: string;
  region: string;
  country: string;
  vintage: number;
  type: 'Red' | 'White' | 'Rosé' | 'Sparkling';
  price: number;
  abv: string;
  description: string;
  accent: string;
  image?: BottleArt;
}

// Fictional bottles for the visual prototype. Local mock matches live in wineProfiles.ts.
export const wines: Wine[] = [
  {
    id: 'soleil',
    name: 'Soleil',
    grape: 'Grenache · Syrah',
    maker: 'Domaine Cèdre',
    region: 'Rhône Valley',
    country: 'France',
    vintage: 2022,
    type: 'Red',
    price: 890,
    abv: '13.5%',
    description: 'Sun-ripened cherry. A trace of spice. A beautifully unhurried finish.',
    accent: '#9F5945',
  },
  {
    id: 'mare',
    name: 'Mare',
    grape: 'Vermentino',
    maker: 'Tenuta Marina',
    region: 'Sardinia',
    country: 'Italy',
    vintage: 2024,
    type: 'White',
    price: 790,
    abv: '12.5%',
    description: 'Bright citrus, sea air, and a clean mineral finish. A taste of the coast.',
    accent: '#8DA9A8',
  },
  {
    id: 'flora',
    name: 'Flora',
    grape: 'Grenache Rosé',
    maker: 'Maison Brume',
    region: 'Provence',
    country: 'France',
    vintage: 2024,
    type: 'Rosé',
    price: 950,
    abv: '12%',
    description: 'Wild strawberry. Delicate peach. The quiet warmth of a Provençal evening.',
    accent: '#B78878',
  },
  {
    id: 'festa',
    name: 'Festa',
    grape: 'Glera · Prosecco',
    maker: 'Villa Festa',
    region: 'Veneto',
    country: 'Italy',
    vintage: 2024,
    type: 'Sparkling',
    price: 1190,
    abv: '11%',
    description: 'Fresh pear, white flowers, and a fine thread of bubbles. Effortlessly bright.',
    accent: '#AAA078',
  },
  {
    id: 'cendre',
    name: 'Cendre',
    grape: 'Cabernet Sauvignon',
    maker: 'Tenuta Cendre',
    region: 'Tuscany',
    country: 'Italy',
    vintage: 2019,
    type: 'Red',
    price: 1680,
    abv: '14.5%',
    description: 'Dark plum and cedar. A long, tannic finish that asks for time.',
    accent: '#9F5945',
    image: 'soleil',
  },
  {
    id: 'brume',
    name: 'Brume',
    grape: 'Pinot Noir',
    maker: 'Domaine Brume',
    region: 'Burgundy',
    country: 'France',
    vintage: 2021,
    type: 'Red',
    price: 1520,
    abv: '13%',
    description: 'Red cherry and a whisper of forest floor. Light on its feet, long on the finish.',
    accent: '#9F5945',
    image: 'soleil',
  },
  {
    id: 'lumen',
    name: 'Lumen',
    grape: 'Chenin Blanc',
    maker: 'Maison Lumen',
    region: 'Loire Valley',
    country: 'France',
    vintage: 2023,
    type: 'White',
    price: 860,
    abv: '13%',
    description: 'Quince, honeyed apple, and a clean mineral line. Dry, with a quiet glow.',
    accent: '#8DA9A8',
    image: 'mare',
  },
  {
    id: 'sera',
    name: 'Sera',
    grape: 'Garganega',
    maker: 'Villa Sera',
    region: 'Veneto',
    country: 'Italy',
    vintage: 2024,
    type: 'White',
    price: 740,
    abv: '12%',
    description: 'White peach and almond blossom. Soft, easy, and gently aromatic.',
    accent: '#8DA9A8',
    image: 'mare',
  },
  {
    id: 'aube',
    name: 'Aube',
    grape: 'Cinsault',
    maker: 'Domaine Aube',
    region: 'Languedoc',
    country: 'France',
    vintage: 2024,
    type: 'Rosé',
    price: 690,
    abv: '12.5%',
    description: 'Watermelon and a saline snap. A drier, brighter rosé for warm evenings.',
    accent: '#B78878',
    image: 'flora',
  },
  {
    id: 'petalo',
    name: 'Petalo',
    grape: 'Pinot Grigio',
    maker: 'Tenuta Petalo',
    region: 'Veneto',
    country: 'Italy',
    vintage: 2023,
    type: 'Rosé',
    price: 820,
    abv: '12%',
    description: 'Pale copper, white raspberry, and a silky close. Quietly floral.',
    accent: '#B78878',
    image: 'flora',
  },
  {
    id: 'velo',
    name: 'Velo',
    grape: 'Chardonnay · Pinot Noir',
    maker: 'Maison Velo',
    region: 'Champagne',
    country: 'France',
    vintage: 2019,
    type: 'Sparkling',
    price: 2890,
    abv: '12%',
    description: 'Brioche, lemon zest, and a fine, persistent bead. Celebration, slowed down.',
    accent: '#AAA078',
    image: 'festa',
  },
  {
    id: 'brio',
    name: 'Brio',
    grape: 'Lambrusco',
    maker: 'Cantina Brio',
    region: 'Emilia-Romagna',
    country: 'Italy',
    vintage: 2023,
    type: 'Sparkling',
    price: 650,
    abv: '11%',
    description:
      'Dark cherry and a froth of bubbles. Playful, lightly bitter, and made for the table.',
    accent: '#AAA078',
    image: 'festa',
  },
];
export const showcaseWines = wines.filter((wine) =>
  (['soleil', 'mare', 'flora', 'festa'] as const).some((id) => id === wine.id),
);
export function bottleSource(wine: Pick<Wine, 'id' | 'image'>) {
  return bottleImages[wine.image ?? wine.id];
}
export const bottleImages: Record<string, number> = {
  soleil: require('../../assets/bottles/soleil.png'),
  mare: require('../../assets/bottles/mare.png'),
  flora: require('../../assets/bottles/flora.png'),
  festa: require('../../assets/bottles/festa.png'),
};
export const price = (value: number) => `฿${value.toLocaleString('en-US')}`;
export const grapeKeys = (grape: string) => grape.split(' · ').map((part) => part.trim());
