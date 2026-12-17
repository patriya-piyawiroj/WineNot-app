import type { ReactNode } from 'react';
import Svg, { Circle, Ellipse, Path } from 'react-native-svg';

function stroke(color: string) {
  return {
    stroke: color,
    strokeWidth: 1.3,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    fill: 'none' as const,
  };
}

const marks: Record<string, (color: string) => ReactNode> = {
  pasta: (color) => (
    <>
      <Path d="M3.5 8c2 1.8 3.6 1.8 5.5 0s3.5-1.8 5.5 0 3.5 1.8 5.5 0" {...stroke(color)} />
      <Path d="M3.5 12c2 1.8 3.6 1.8 5.5 0s3.5-1.8 5.5 0 3.5 1.8 5.5 0" {...stroke(color)} />
      <Path d="M3.5 16c2 1.8 3.6 1.8 5.5 0s3.5-1.8 5.5 0 3.5 1.8 5.5 0" {...stroke(color)} />
    </>
  ),
  steak: (color) => (
    <>
      <Path
        d="M8 5.5h6.5a3 3 0 0 1 3 3V15a3.5 3.5 0 0 1-3.5 3.5H8A3.5 3.5 0 0 1 4.5 15V9A3.5 3.5 0 0 1 8 5.5Z"
        {...stroke(color)}
      />
      <Path d="M8 10.5c1.2.8 2.2.8 3.4 0" {...stroke(color)} />
    </>
  ),
  'asian-spicy': (color) => (
    <Path
      d="M7 16.5c-2.2-1.2-3-4-.8-6.2 1.2-1.2 1.4-3.2.2-4.3 2.8.4 4.6 2.2 5.4 4.2 1.6-.6 3.4-.2 4.4 1.2 1.6 2.2.6 5.2-2.2 6.2-2 .8-4.6.4-7-1.1Z"
      {...stroke(color)}
    />
  ),
  pizza: (color) => (
    <>
      <Path d="M12 3.5 19 18.5H5L12 3.5Z" {...stroke(color)} />
      <Circle cx="12" cy="10" r="0.8" fill={color} />
      <Circle cx="10.2" cy="13.2" r="0.8" fill={color} />
      <Circle cx="13.6" cy="14" r="0.8" fill={color} />
    </>
  ),
  chicken: (color) => (
    <>
      <Ellipse cx="13" cy="10" rx="5.2" ry="4.2" transform="rotate(-28 13 10)" {...stroke(color)} />
      <Path d="M8.2 14.2 5 19" {...stroke(color)} />
    </>
  ),
  cheese: (color) => (
    <>
      <Path d="M4.5 17.5 12 5.5l7.5 12H4.5Z" {...stroke(color)} />
      <Circle cx="10" cy="13" r="0.8" fill={color} />
      <Circle cx="13.2" cy="15" r="0.8" fill={color} />
    </>
  ),
  seafood: (color) => (
    <>
      <Path
        d="M3.5 12c2.5-4 7-5.5 11.2-3.2C17.8 10 19.5 10.2 21 9.2c-1.2 2.4-1.2 4.6 0 6.6-1.6-.8-3.4-.8-6.2.2-4.2 1.6-8.6.6-11.3-4Z"
        {...stroke(color)}
      />
      <Circle cx="8" cy="11.6" r="0.7" fill={color} />
    </>
  ),
  sushi: (color) => (
    <>
      <Path d="M4 13.5c0-3 3.2-5 8-5s8 2 8 5-3.2 4.5-8 4.5-8-1.5-8-4.5Z" {...stroke(color)} />
      <Path d="M6.5 13.2h11" {...stroke(color)} />
    </>
  ),
  bbq: (color) => (
    <>
      <Path d="M5 17.5 18.5 6" {...stroke(color)} />
      <Circle cx="8" cy="15" r="1.5" {...stroke(color)} />
      <Circle cx="12" cy="11.6" r="1.5" {...stroke(color)} />
      <Circle cx="16" cy="8.2" r="1.5" {...stroke(color)} />
    </>
  ),
  mushroom: (color) => (
    <>
      <Path d="M5 12.5c0-4 3-6.5 7-6.5s7 2.5 7 6.5H5Z" {...stroke(color)} />
      <Path d="M10 12.5v5.2a2 2 0 0 0 4 0V12.5" {...stroke(color)} />
    </>
  ),
  vegetables: (color) => (
    <>
      <Path d="M12 20.5v-8" {...stroke(color)} />
      <Path d="M12 12.5c0-4 2.2-6.5 6-7-1.2 4.2-3.2 6.2-6 7Z" {...stroke(color)} />
      <Path d="M12 10.5C12 7 9.6 4.8 6 4.5c.8 3.6 2.8 5.4 6 6Z" {...stroke(color)} />
    </>
  ),
  chocolate: (color) => (
    <>
      <Path d="M6 6.5h12v11H6v-11Z" {...stroke(color)} />
      <Path d="M6 12h12M12 6.5v11" {...stroke(color)} />
    </>
  ),
  salad: (color) => (
    <>
      <Path d="M4 12.5h16" {...stroke(color)} />
      <Path d="M6 12.5c.4 4 2.6 6 6 6s5.6-2 6-6" {...stroke(color)} />
      <Path d="M8 11c.6-2.2 2-3.4 4-3.2 1.6-2 3.4-2.2 4.6-.4" {...stroke(color)} />
    </>
  ),
  dessert: (color) => (
    <>
      <Path d="M6 11.5h12l-.8 6.2a2 2 0 0 1-2 1.8H8.8a2 2 0 0 1-2-1.8L6 11.5Z" {...stroke(color)} />
      <Path d="M6 11.5c.8-2 2.4-3 4-3 1.2 1.6 2.6 1.6 4 0 1.6 0 3.2 1 4 3" {...stroke(color)} />
      <Path d="M12 8.5V6" {...stroke(color)} />
      <Circle cx="12" cy="5.2" r="1" {...stroke(color)} />
    </>
  ),
};

export function DishIcon({ id, color, size = 28 }: { id: string; color: string; size?: number }) {
  const mark = marks[id];
  if (!mark) return null;
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      {mark(color)}
    </Svg>
  );
}
