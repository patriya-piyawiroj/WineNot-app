import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { Animated, Easing, Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Svg, { Defs, Ellipse, RadialGradient, Stop } from 'react-native-svg';
import { Arrow, C, Copy, fontSize, fonts, useReducedMotion } from './Primitives';
import { TasteProfile } from './TasteProfile';
import { kicker } from '../i18n/types';
import { useLocale, useLocalizedWine, useMessages } from '../state/Locale';
import { bottleSource, price, wines } from '../data/wines';
import type { Wine } from '../data/wines';
import { countryFlag } from '../data/flags';
import { similarWines } from '../lib/recommendations';

export function WineDetailPopup({ onClose, children }: { onClose: () => void; children: ReactNode }) {
  const m = useMessages();
  return (
    <View style={[StyleSheet.absoluteFill, { zIndex: 40 }]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={m.closeDetails}
        onPress={onClose}
        style={[StyleSheet.absoluteFill, { backgroundColor: '#080706C4' }]}
      />
      <View style={styles.popup}>{children}</View>
    </View>
  );
}

export function WineDetail({
  wine,
  featured = false,
  motion = 'forward',
  previousName,
  connection,
  picks,
  onClose,
  onBack,
  onOpen,
}: {
  wine: Wine;
  featured?: boolean;
  motion?: 'forward' | 'back';
  previousName?: string;
  /** Recommendation match copy. Omitted for a bottle opened from the cellar. */
  connection?: ReactNode;
  /** Match chips, shown under the bottle copy. */
  picks?: ReactNode;
  onClose: () => void;
  onBack?: () => void;
  onOpen?: (wineId: string) => void;
}) {
  const { language } = useLocale();
  const m = useMessages();
  const reduced = useReducedMotion();
  const copy = useLocalizedWine(wine);
  const similar = similarWines(wine.id, language);
  const origin = m.origin[wine.id as keyof typeof m.origin];
  const glowId = `detail-${wine.id.replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const showStory = connection != null;
  return (
    <View style={{ flex: 1 }}>
      <View style={styles.popupBar}>
        {previousName && onBack ? (
          <Pressable
            onPress={onBack}
            accessibilityRole="button"
            accessibilityLabel={m.backToWine(previousName)}
            style={({ pressed }) => [styles.back, { opacity: pressed ? 0.55 : 1 }]}
          >
            <Arrow direction="left" size={18} color={C.brass} />
            <Copy numberOfLines={1} style={{ fontSize: fontSize.label, color: '#E8DCC8' }}>
              {m.backToWine(previousName)}
            </Copy>
          </Pressable>
        ) : (
          <View />
        )}
        <Pressable
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel={m.closeDetails}
          style={({ pressed }) => [styles.close, { opacity: pressed ? 0.5 : 1 }]}
        >
          <Copy style={{ fontSize: fontSize.label, color: '#E8DCC8' }}>{m.closeDetails}</Copy>
        </Pressable>
      </View>
      <DetailSlide key={`${wine.id}:${motion}`} motion={motion} reduced={reduced}>
        <ScrollView
          key={wine.id}
          contentContainerStyle={{ padding: 28, paddingTop: 8 }}
          showsVerticalScrollIndicator
        >
          <View style={{ flexDirection: 'row', gap: 28, alignItems: 'center' }}>
            <View style={{ width: 168, height: 250, alignItems: 'center' }}>
              <Svg width={168} height={250} style={StyleSheet.absoluteFill}>
                <Defs>
                  <RadialGradient id={glowId}>
                    <Stop offset="0" stopColor={wine.accent} stopOpacity="0.35" />
                    <Stop offset="1" stopColor={wine.accent} stopOpacity="0" />
                  </RadialGradient>
                </Defs>
                <Ellipse cx={84} cy={125} rx={78} ry={110} fill={`url(#${glowId})`} />
              </Svg>
              <Image
                accessible
                accessibilityLabel={m.bottleOf(wine.name)}
                source={bottleSource(wine)}
                resizeMode="contain"
                style={{ width: 140, height: 240 }}
              />
            </View>
            <View style={{ flex: 1.4 }}>
              {featured ? (
                <View style={[styles.bestChip, styles.bestChipInline]}>
                  <Copy numberOfLines={1} style={styles.bestChipText}>
                    {kicker(m.bestMatch, language)}
                  </Copy>
                </View>
              ) : null}
              <Copy
                accessibilityRole="header"
                style={{ fontSize: fontSize.title, lineHeight: 54, letterSpacing: -1.2 }}
              >
                {wine.name}
              </Copy>
              <View style={styles.place}>
                <Text style={styles.flag} accessibilityLabel={wine.country}>
                  {countryFlag(wine.country)}
                </Text>
                <Copy style={{ flex: 1, color: '#BCA98E', fontSize: fontSize.caption }}>
                  {copy.grape} · {copy.region}, {copy.country}
                </Copy>
              </View>
              <Copy style={{ color: '#E7DBCA', fontSize: fontSize.body, marginTop: 8 }}>
                {price(wine.price)}{' '}
                <Copy style={{ color: '#8C8070', fontSize: fontSize.caption }}>
                  {' '}
                  / {wine.vintage} · {copy.type} · {wine.maker} · {m.per750.replace(/^\/\s*/, '')}
                </Copy>
              </Copy>
              <Copy
                style={{ color: '#D3CBBF', fontSize: fontSize.label, lineHeight: 34, marginTop: 12 }}
              >
                {copy.description}
              </Copy>
              {picks}
            </View>
            {showStory ? (
              <View style={styles.whyColumn}>
                <Copy style={styles.reasonLabel}>{m.connection}</Copy>
                {connection}
              </View>
            ) : null}
          </View>
          <TasteProfile wineId={wine.id} accent={wine.accent} />
          <View style={styles.origin}>
            <OriginFact
              label={kicker(m.filterGrape, language)}
              title={copy.grape}
              note={origin?.grape}
            />
            <OriginFact
              label={kicker(m.filterRegion, language)}
              title={copy.region}
              note={origin?.region}
            />
            <OriginFact
              label={kicker(m.filterYear, language)}
              title={String(wine.vintage)}
              note={origin?.vintage}
            />
          </View>
          {onOpen && similar.length > 0 ? (
            <>
              <View style={styles.break} accessibilityRole="header">
                <View style={styles.breakLine} />
                <Copy style={styles.breakText}>{m.moreLikeThis}</Copy>
                <View style={styles.breakLine} />
              </View>
              <View style={{ marginTop: 16, flexDirection: 'row', gap: 12 }}>
                {similar.map((item) => (
                  <SimilarBottle
                    key={item.wineId}
                    wineId={item.wineId}
                    because={item.because}
                    onOpen={() => onOpen(item.wineId)}
                  />
                ))}
              </View>
            </>
          ) : null}
        </ScrollView>
      </DetailSlide>
    </View>
  );
}

function DetailSlide({
  motion,
  reduced,
  children,
}: {
  motion: 'forward' | 'back';
  reduced: boolean;
  children: ReactNode;
}) {
  const [slide] = useState(() => new Animated.Value(reduced ? 1 : 0));
  useEffect(() => {
    if (reduced) return;
    const animation = Animated.timing(slide, {
      toValue: 1,
      duration: 420,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    });
    animation.start();
    return () => animation.stop();
  }, [reduced, slide]);
  const fromX = motion === 'back' ? -88 : 88;
  return (
    <Animated.View
      style={{
        flex: 1,
        opacity: slide,
        transform: [
          {
            translateX: slide.interpolate({
              inputRange: [0, 1],
              outputRange: [fromX, 0],
            }),
          },
        ],
      }}
    >
      {children}
    </Animated.View>
  );
}

function OriginFact({ label, title, note }: { label: string; title: string; note?: string }) {
  return (
    <View style={styles.originFact}>
      <Copy style={styles.reasonLabel}>{label}</Copy>
      <Copy style={styles.originTitle}>{title}</Copy>
      {note ? <Copy style={styles.originNote}>{note}</Copy> : null}
    </View>
  );
}

function SimilarBottle({
  wineId,
  because,
  onOpen,
}: {
  wineId: string;
  because: string;
  onOpen: () => void;
}) {
  const m = useMessages();
  const wine = wines.find((item) => item.id === wineId)!;
  const copy = useLocalizedWine(wine);
  return (
    <Pressable
      onPress={onOpen}
      accessibilityRole="button"
      accessibilityLabel={m.moreLike(wine.name)}
      style={({ pressed }) => [styles.similarCard, pressed && { opacity: 0.72 }]}
    >
      <Image source={bottleSource(wine)} resizeMode="contain" style={{ width: 54, height: 96 }} />
      <View style={{ flex: 1 }}>
        <Copy numberOfLines={1} style={{ fontSize: fontSize.section, letterSpacing: -0.4 }}>
          {wine.name}
        </Copy>
        <Copy style={{ color: '#BCA98E', fontSize: fontSize.caption, marginTop: 2 }}>
          {copy.type} · {price(wine.price)}
        </Copy>
        <Copy
          numberOfLines={3}
          style={{ color: '#D3CBBF', fontSize: fontSize.caption, lineHeight: 30, marginTop: 8 }}
        >
          {because}
        </Copy>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  popup: {
    position: 'absolute',
    left: 48,
    right: 48,
    top: 24,
    bottom: 20,
    borderRadius: 28,
    overflow: 'hidden',
    backgroundColor: '#14110EF8',
    borderWidth: 1,
    borderColor: '#E4D6BE55',
  },
  popupBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingLeft: 16,
    paddingRight: 16,
    paddingTop: 16,
    gap: 12,
  },
  back: {
    flex: 1,
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  close: {
    minHeight: 44,
    paddingHorizontal: 16,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: '#FFFFFF24',
    alignItems: 'center',
    justifyContent: 'center',
  },
  bestChip: {
    maxWidth: '100%',
    height: 32,
    paddingHorizontal: 14,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#C6A67928',
    borderWidth: 1,
    borderColor: '#E4D6BECC',
  },
  bestChipInline: { alignSelf: 'flex-start', marginBottom: 12 },
  bestChipText: {
    color: '#F4EFE6',
    fontSize: fontSize.micro,
    letterSpacing: 1.05,
    fontFamily: fonts.medium,
  },
  place: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 4,
  },
  flag: { fontSize: 24, lineHeight: 30 },
  whyColumn: {
    flex: 1,
    borderLeftWidth: 1,
    borderLeftColor: '#BBA27B29',
    paddingLeft: 22,
    justifyContent: 'center',
  },
  reasonLabel: {
    color: '#C8AD84',
    fontSize: fontSize.micro,
    letterSpacing: 1.4,
    fontFamily: fonts.medium,
  },
  reasonText: { color: '#B8AB98', fontSize: fontSize.label, lineHeight: 34, marginTop: 8 },
  origin: { flexDirection: 'row', gap: 22, marginTop: 18 },
  originFact: { flex: 1, gap: 6 },
  originTitle: { fontSize: fontSize.section, letterSpacing: -0.3 },
  originNote: { color: '#D3CBBF', fontSize: fontSize.caption, lineHeight: 30 },
  break: {
    marginTop: 28,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  breakLine: { flex: 1, height: 1, backgroundColor: '#E4D6BE44' },
  breakText: {
    color: '#C8AD84',
    fontSize: fontSize.micro,
    letterSpacing: 1.6,
    fontFamily: fonts.medium,
  },
  similarCard: {
    flex: 1,
    minHeight: 120,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#EADCC429',
    backgroundColor: '#D9D0BD0C',
  },
});
