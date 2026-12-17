import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Ellipse, Line, Path, Polygon } from 'react-native-svg';
import { levelAxes, scaleAxes, spiderAxes, wineProfiles } from '../data/wineProfiles';
import type { Level, TastingNote } from '../data/wineProfiles';
import { wines } from '../data/wines';
import { kicker } from '../i18n/types';
import { useLocale, useMessages } from '../state/Locale';
import { Copy, fontSize, fonts } from './Primitives';

const chart = { width: 408, height: 320, cx: 204, cy: 158, radius: 86, labelRadius: 104 };
const labelBox = { width: 120, height: 28 };
const rings = [0.25, 0.5, 0.75, 1];

function at(index: number, count: number, radius: number) {
  const angle = -Math.PI / 2 + (2 * Math.PI * index) / count;
  return {
    x: chart.cx + Math.cos(angle) * radius,
    y: chart.cy + Math.sin(angle) * radius,
  };
}

function labelOrigin(index: number, count: number) {
  const angle = -Math.PI / 2 + (2 * Math.PI * index) / count;
  const point = at(index, count, chart.labelRadius);
  return {
    left: point.x - labelBox.width / 2 + (Math.cos(angle) * labelBox.width) / 2,
    top: point.y - labelBox.height / 2 + (Math.sin(angle) * labelBox.height) / 2,
  };
}

function points(count: number, radiusFor: (index: number) => number) {
  return Array.from({ length: count }, (_, index) => {
    const point = at(index, count, radiusFor(index));
    return `${point.x.toFixed(1)},${point.y.toFixed(1)}`;
  }).join(' ');
}

function luminous(hex: string) {
  const value = Number.parseInt(hex.slice(1), 16);
  const mix = (channel: number) => Math.round(channel + (241 - channel) * 0.42);
  const red = mix((value >> 16) & 255);
  const green = mix((value >> 8) & 255);
  const blue = mix(value & 255);
  return `#${[red, green, blue].map((channel) => channel.toString(16).padStart(2, '0')).join('')}`;
}

export function TasteProfile({ wineId, accent }: { wineId: string; accent: string }) {
  const { language } = useLocale();
  const m = useMessages();
  const profile = wineProfiles[wineId];
  const palate = profile?.palate;
  const wine = wines.find((item) => item.id === wineId);
  if (!palate || !wine || !profile) return null;
  const count = spiderAxes.length;
  const shape = points(count, (index) => (chart.radius * palate[spiderAxes[index]]) / 100);
  const bar = luminous(accent);
  const alcohol = alcoholShare(wine.abv);
  const summary = [
    ...spiderAxes.map((key) => `${m.palate[key]} ${palate[key]}`),
    ...scaleAxes.map((key) => `${m.palate[key]} ${palate[key]}`),
    `${m.abvLabel} ${wine.abv}`,
    ...levelAxes.map((key) => `${m.level[key]} ${m.levelName[profile.levels[key]]}`),
    profile.notes.map((id) => m.notes[id]).join(', '),
  ].join(', ');
  return (
    <View
      accessible
      accessibilityLabel={`${kicker(m.tasteProfile, language)}. ${m.palateNote} ${summary}`}
      style={styles.profile}
    >
      <View style={styles.head}>
        <Copy style={styles.title}>{kicker(m.tasteProfile, language)}</Copy>
        <Copy style={styles.note}>{m.palateNote}</Copy>
      </View>
      <View style={styles.body}>
        <View style={styles.chart}>
          <Svg width={chart.width} height={chart.height}>
            <Circle cx={chart.cx} cy={chart.cy} r={chart.radius} fill="#FFFFFF08" />
            {rings.map((scale) => (
              <Polygon
                key={scale}
                points={points(count, () => chart.radius * scale)}
                fill="none"
                stroke="#E8DCC8"
                strokeOpacity={scale === 1 ? 0.38 : 0.16}
                strokeWidth={1}
              />
            ))}
            {spiderAxes.map((key, index) => {
              const tip = at(index, count, chart.radius);
              return (
                <Line
                  key={key}
                  x1={chart.cx}
                  y1={chart.cy}
                  x2={tip.x}
                  y2={tip.y}
                  stroke="#E8DCC8"
                  strokeOpacity={0.2}
                  strokeWidth={1}
                />
              );
            })}
            <Polygon
              points={shape}
              fill={accent}
              fillOpacity={0.62}
              stroke="#F7F1E8"
              strokeWidth={2}
              strokeLinejoin="round"
            />
            {spiderAxes.map((key, index) => {
              const tip = at(index, count, (chart.radius * palate[key]) / 100);
              return (
                <Circle
                  key={key}
                  cx={tip.x}
                  cy={tip.y}
                  r={4}
                  fill="#F7F1E8"
                  stroke={bar}
                  strokeWidth={2}
                />
              );
            })}
          </Svg>
          {spiderAxes.map((key, index) => {
            const origin = labelOrigin(index, count);
            return (
              <View key={key} style={[styles.axis, origin]}>
                <Copy
                  numberOfLines={1}
                  adjustsFontSizeToFit
                  minimumFontScale={0.72}
                  style={styles.axisText}
                >
                  {m.palate[key]}
                </Copy>
              </View>
            );
          })}
        </View>
        <View style={styles.meters}>
          {scaleAxes.map((key) => (
            <Meter
              key={key}
              value={palate[key]}
              display={String(palate[key])}
              color={bar}
              label={m.palate[key]}
            />
          ))}
          <Meter value={alcohol} display={wine.abv} color={bar} label={m.abvLabel} />
        </View>
        <View style={styles.levels}>
          {levelAxes.map((key) => (
            <LevelMark
              key={key}
              label={m.level[key]}
              level={profile.levels[key]}
              name={m.levelName[profile.levels[key]]}
              color={bar}
            />
          ))}
        </View>
      </View>
      <View style={styles.notes}>
        {profile.notes.map((id) => (
          <View key={id} style={styles.noteItem}>
            <NoteIcon id={id} />
            <Copy numberOfLines={1} style={styles.noteLabel}>
              {m.notes[id]}
            </Copy>
          </View>
        ))}
      </View>
    </View>
  );
}

function NoteIcon({ id }: { id: TastingNote }) {
  const color = '#E7DCCB';
  return (
    <Svg width={22} height={22} viewBox="0 0 24 24">
      {noteMark[id](color)}
    </Svg>
  );
}

function LevelMark({
  label,
  level,
  name,
  color,
}: {
  label: string;
  level: Level;
  name: string;
  color: string;
}) {
  const filled = level === 'low' ? 1 : level === 'medium' ? 2 : 3;
  return (
    <View style={styles.level}>
      <View style={styles.levelTop}>
        <Copy numberOfLines={1} style={styles.meterLabel}>
          {label}
        </Copy>
        <Copy style={styles.levelWord}>{name}</Copy>
      </View>
      <View style={styles.pips}>
        {[0, 1, 2].map((index) => (
          <View
            key={index}
            style={[
              styles.pip,
              index < filled ? { backgroundColor: color, borderColor: color } : null,
            ]}
          />
        ))}
      </View>
    </View>
  );
}

const ink = (color: string) => ({
  stroke: color,
  strokeWidth: 1.4,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  fill: 'none' as const,
});

const noteMark: Record<TastingNote, (color: string) => ReactNode> = {
  'red-fruit': (color) => (
    <>
      <Circle cx={9} cy={14} r={3.2} {...ink(color)} />
      <Circle cx={14.5} cy={12.5} r={3.2} {...ink(color)} />
      <Path d="M12 9.2c.4-2.2 1.8-3.4 3.6-4.2" {...ink(color)} />
    </>
  ),
  'dark-fruit': (color) => (
    <>
      <Ellipse cx={12} cy={13.5} rx={4.2} ry={5} {...ink(color)} />
      <Path d="M12 8.5c.6-2 2-3.2 3.4-3.8" {...ink(color)} />
    </>
  ),
  citrus: (color) => (
    <>
      <Circle cx={12} cy={13} r={5} {...ink(color)} />
      <Path d="M12 8v10M8.2 10.6c2.4 1.2 5.2 1.2 7.6 0M8.2 15.4c2.4-1.2 5.2-1.2 7.6 0" {...ink(color)} />
    </>
  ),
  'stone-fruit': (color) => (
    <>
      <Path d="M12 18.5c-3.4 0-5.5-2.4-5.5-5.2 0-3 2-5.3 5.5-6.3 3.5 1 5.5 3.3 5.5 6.3 0 2.8-2.1 5.2-5.5 5.2Z" {...ink(color)} />
      <Path d="M12 7v11.5" {...ink(color)} />
    </>
  ),
  floral: (color) => (
    <>
      <Circle cx={12} cy={12} r={1.5} {...ink(color)} />
      <Circle cx={12} cy={7.2} r={2} {...ink(color)} />
      <Circle cx={16.4} cy={10.2} r={2} {...ink(color)} />
      <Circle cx={14.7} cy={15.4} r={2} {...ink(color)} />
      <Circle cx={9.3} cy={15.4} r={2} {...ink(color)} />
      <Circle cx={7.6} cy={10.2} r={2} {...ink(color)} />
    </>
  ),
  spice: (color) => (
    <Path d="M12 3.5 13.6 9l5.6.4-4.4 3.6 1.5 5.5L12 15.4 7.7 18.5 9.2 13 4.8 9.4 10.4 9 12 3.5Z" {...ink(color)} />
  ),
  oak: (color) => (
    <>
      <Path d="M7 8h10v8.5c0 2-2.2 3.5-5 3.5s-5-1.5-5-3.5V8Z" {...ink(color)} />
      <Path d="M7 11.2h10M7 14.4h10" {...ink(color)} />
      <Ellipse cx={12} cy={8} rx={5} ry={1.6} {...ink(color)} />
    </>
  ),
  vanilla: (color) => (
    <>
      <Path d="M9 4.5c.4 4.2-.2 8 .8 12.2 1.2 4.4 1 3.2 2.2 3.2" {...ink(color)} />
      <Path d="M13.2 5.2c.2 3.6-.4 7.2.4 11" {...ink(color)} />
      <Circle cx={10.2} cy={10} r={0.6} fill={color} />
      <Circle cx={12.4} cy={13} r={0.6} fill={color} />
    </>
  ),
  cedar: (color) => (
    <>
      <Path d="M12 20.5v-8" {...ink(color)} />
      <Path d="M12 4.5 16 10H8L12 4.5Z" {...ink(color)} />
      <Path d="M12 9.2 16.8 14.2H7.2L12 9.2Z" {...ink(color)} />
    </>
  ),
  earth: (color) => (
    <>
      <Path d="M4.5 16.5c2.2-2.4 4.2-2.2 6.2 0s4 2.4 6.8 0" {...ink(color)} />
      <Path d="M12 16.5V8" {...ink(color)} />
      <Path d="M12 10.5c2.2-1.2 3.4-1 4.6.4" {...ink(color)} />
    </>
  ),
  mineral: (color) => (
    <Path d="M12 3.8 18 8.2 16.2 16.4 7.8 16.4 6 8.2 12 3.8Z" {...ink(color)} />
  ),
  honey: (color) => (
    <>
      <Path d="M8 8.5h8l-1.2 8.2a2.6 2.6 0 0 1-2.6 2.2h-.4a2.6 2.6 0 0 1-2.6-2.2L8 8.5Z" {...ink(color)} />
      <Path d="M9.2 8.5c.4-2.4 1.4-3.8 2.8-4.2 1.4.4 2.4 1.8 2.8 4.2" {...ink(color)} />
    </>
  ),
  melon: (color) => (
    <>
      <Path d="M6 15.5 12 5.5l6 10a6.2 6.2 0 0 1-12 0Z" {...ink(color)} />
      <Path d="M12 5.5v11" {...ink(color)} />
    </>
  ),
  saline: (color) => (
    <Path d="M4 14c1.6-2 3.2-2 4.8 0s3.2 2 4.8 0 3.2-2 4.8 0" {...ink(color)} />
  ),
  brioche: (color) => (
    <>
      <Path d="M6.5 13.5c0-3.2 2.4-5.5 5.5-5.5s5.5 2.3 5.5 5.5v2.2H6.5v-2.2Z" {...ink(color)} />
      <Path d="M5.5 15.7h13" {...ink(color)} />
      <Path d="M9 10.2c.8-2 1.6-3 3-3.4" {...ink(color)} />
    </>
  ),
  bubbles: (color) => (
    <>
      <Circle cx={8.5} cy={15} r={2.3} {...ink(color)} />
      <Circle cx={14} cy={13.2} r={3} {...ink(color)} />
      <Circle cx={16.6} cy={7.6} r={1.6} {...ink(color)} />
    </>
  ),
};

function alcoholShare(abv: string) {
  const value = Number.parseFloat(abv);
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(100, ((value - 8) / 8) * 100));
}

function Meter({
  value,
  display,
  color,
  label,
}: {
  value: number;
  display: string;
  color: string;
  label: string;
}) {
  const score = Math.max(0, Math.min(100, value));
  return (
    <View style={styles.meter}>
      <View style={styles.meterTop}>
        <Copy numberOfLines={1} style={styles.meterLabel}>
          {label}
        </Copy>
        <Copy style={styles.meterValue}>{display}</Copy>
      </View>
      <View style={styles.trackWrap}>
        <View style={styles.track}>
          <View style={[styles.fill, { width: `${score}%`, backgroundColor: color }]} />
          <View style={styles.mid} />
        </View>
        <View style={[styles.thumb, { left: `${score}%`, borderColor: color }]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  profile: {
    marginTop: 16,
    borderRadius: 24,
    paddingTop: 18,
    paddingBottom: 16,
    paddingRight: 22,
    backgroundColor: '#1A1612',
    borderWidth: 1,
    borderColor: '#E4D6BE1F',
  },
  head: { paddingHorizontal: 22 },
  title: {
    color: '#C8AD84',
    fontSize: fontSize.micro,
    letterSpacing: 1.4,
    fontFamily: fonts.medium,
  },
  note: { color: '#9C9080', fontSize: fontSize.micro, lineHeight: 26, marginTop: 6 },
  body: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 40,
    marginTop: 4,
    paddingLeft: 8,
    paddingRight: 28,
  },
  chart: { width: chart.width, height: chart.height, flexShrink: 0 },
  axis: {
    position: 'absolute',
    width: labelBox.width,
    height: labelBox.height,
    alignItems: 'center',
    justifyContent: 'center',
  },
  axisText: { color: '#E7DCCB', fontSize: fontSize.micro, textAlign: 'center' },
  meters: { flex: 1, gap: 18, justifyContent: 'center', maxWidth: 280 },
  meter: { gap: 4 },
  meterTop: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between' },
  meterLabel: { flex: 1, color: '#E4D6C4', fontSize: fontSize.caption, fontFamily: fonts.medium },
  meterValue: {
    color: '#F4EFE6',
    fontSize: fontSize.label,
    fontFamily: fonts.medium,
    fontVariant: ['tabular-nums'],
    marginLeft: 12,
  },
  trackWrap: { height: 18, justifyContent: 'center', marginHorizontal: 8 },
  track: {
    height: 6,
    borderRadius: 3,
    backgroundColor: '#FFFFFF14',
    overflow: 'hidden',
    justifyContent: 'center',
  },
  fill: { position: 'absolute', left: 0, top: 0, bottom: 0, borderRadius: 3 },
  mid: {
    position: 'absolute',
    left: '50%',
    width: 1,
    top: 0,
    bottom: 0,
    backgroundColor: '#FFFFFF28',
  },
  levels: { flex: 1, gap: 16, justifyContent: 'center', maxWidth: 280 },
  level: { gap: 5 },
  levelTop: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between' },
  levelWord: { color: '#F4EFE6', fontSize: fontSize.micro, fontFamily: fonts.medium, marginLeft: 8 },
  pips: { flexDirection: 'row', gap: 6 },
  pip: {
    flex: 1,
    height: 7,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#E4D6BE44',
    backgroundColor: '#FFFFFF10',
  },
  notes: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginTop: 8,
    marginLeft: 22,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: '#E4D6BE1A',
  },
  noteItem: { flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 28 },
  noteLabel: { color: '#E7DCCB', fontSize: fontSize.caption },
  thumb: {
    position: 'absolute',
    width: 16,
    height: 16,
    marginLeft: -8,
    top: 1,
    borderRadius: 8,
    backgroundColor: '#F7F1E8',
    borderWidth: 2,
  },
});
