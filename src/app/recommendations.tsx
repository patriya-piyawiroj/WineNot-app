import { useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import Svg, { Defs, Ellipse, Path, RadialGradient, Stop } from 'react-native-svg';
import {
  Arrow,
  At,
  C,
  Canvas,
  Copy,
  fontSize,
  fonts,
  useStage,
} from '../components/Primitives';
import { Studio } from '../components/Studio';
import { WineDetail, WineDetailPopup } from '../components/WineDetail';
import { allWineTypes, usePreferences } from '../state/Preferences';
import { kicker } from '../i18n/types';
import type { Language } from '../i18n/types';
import { useLocale, useLocalizedWine, useMessages } from '../state/Locale';
import { bottleSource, price, wines } from '../data/wines';
import { countryFlag } from '../data/flags';
import { recommend } from '../lib/recommendations';
import type { Recommendation } from '../lib/recommendations';
import { optionLabel, personTypeIds, selectionCount } from '../data/preferences';
import type { Category, Preferences } from '../data/preferences';
import { wineProfiles } from '../data/wineProfiles';
import { narratives } from '../i18n/narratives';

export default function Recommendations() {
  return (
    <Canvas>
      <Studio />
      <Shelf />
    </Canvas>
  );
}

function Shelf() {
  const stage = useStage();
  const { preferences, wineTypes } = usePreferences();
  const { language } = useLocale();
  const m = useMessages();
  const ranked = recommend(preferences, language);
  const recommendations = ranked
    .filter((item) => {
      const wine = wines.find((entry) => entry.id === item.wineId);
      return wine != null && wineTypes.includes(wine.type);
    })
    .slice(0, 3);
  const hasChoices = selectionCount(preferences) > 0;
  const [trail, setTrail] = useState<string[]>([]);
  const [motion, setMotion] = useState<'forward' | 'back'>('forward');
  const openId = trail.at(-1) ?? null;
  const previousId = trail.length > 1 ? trail[trail.length - 2] : null;
  const edge = 22;
  const gap = 18;
  const top = 78;
  const cardH = stage.height - top - 24;
  const [lead, ...rest] = recommendations;
  const featuredW = rest.length > 0 ? Math.round(stage.width / 2) - edge : stage.width - edge * 2;
  const restX = edge + featuredW + gap;
  const restW = stage.width - edge - restX;
  const smallH = rest.length > 1 ? (cardH - gap) / 2 : cardH;
  const open = ranked.find((item) => item.wineId === openId) ?? null;
  return (
    <>
      <At x={36} y={22} w={280} h={44}>
        <Pressable
          onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
          accessibilityRole="button"
          accessibilityLabel={m.refine}
          style={({ pressed }) => ({
            flex: 1,
            flexDirection: 'row',
            alignItems: 'center',
            gap: 10,
            opacity: pressed ? 0.55 : 1,
          })}
        >
          <Arrow direction="left" size={20} color={C.brass} />
          <Copy style={{ fontSize: fontSize.label, color: '#E8DCC8' }}>{m.refine}</Copy>
        </Pressable>
      </At>
      <At x={340} y={18} w={818} h={48} pinX="stretch">
        <TypeFilter />
      </At>
      {lead ? (
        <At x={edge} y={top} w={featuredW} h={cardH}>
          <FeaturedBottle
            recommendation={lead}
            solo={rest.length === 0}
            onOpen={() => {
              setMotion('forward');
              setTrail([lead.wineId]);
            }}
          />
        </At>
      ) : null}
      {rest.map((recommendation, index) => (
        <At
          key={recommendation.wineId}
          x={restX}
          y={top + index * (smallH + gap)}
          w={restW}
          h={smallH}
        >
          <CompactBottle
            recommendation={recommendation}
            onOpen={() => {
              setMotion('forward');
              setTrail([recommendation.wineId]);
            }}
          />
        </At>
      ))}
      {open && (
        <WineDetailPopup onClose={() => setTrail([])}>
          <WineDetail
            wine={wines.find((item) => item.id === open.wineId)!}
            featured={open.wineId === recommendations[0]?.wineId}
            motion={motion}
            previousName={wines.find((item) => item.id === previousId)?.name}
            connection={
              hasChoices ? (
                <MatchStory wineId={open.wineId} matches={open.matches} fallback={open.persona} />
              ) : (
                <Copy style={styles.reasonText}>{open.persona}</Copy>
              )
            }
            picks={
              hasChoices ? <ChoiceChips matches={open.matches} preferences={preferences} /> : null
            }
            onClose={() => setTrail([])}
            onBack={() => {
              setMotion('back');
              setTrail((current) => current.slice(0, -1));
            }}
            onOpen={(wineId) => {
              setMotion('forward');
              setTrail((current) => (current.at(-1) === wineId ? current : [...current, wineId]));
            }}
          />
        </WineDetailPopup>
      )}
    </>
  );
}

function TypeFilter() {
  const { wineTypes, toggleWineType } = usePreferences();
  const m = useMessages();
  return (
    <View style={styles.types}>
      {allWineTypes.map((type) => {
        const on = wineTypes.includes(type);
        return (
          <Pressable
            key={type}
            onPress={() => toggleWineType(type)}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: on }}
            accessibilityLabel={`${m.wineType}: ${m.type[type]}`}
            style={({ pressed }) => [
              styles.typeChip,
              !on && styles.typeOff,
              pressed && { opacity: 0.7 },
            ]}
          >
            <Svg width={12} height={12} viewBox="0 0 12 12">
              <Path
                d="m2 6 2.5 2.5L10 3"
                stroke="#F4EDE6"
                strokeWidth={1.5}
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </Svg>
            <Copy
              style={{
                fontSize: fontSize.caption,
                color: '#E1DBD2',
                fontFamily: fonts.medium,
                opacity: on ? 1 : 0.4,
              }}
            >
              {m.type[type]}
            </Copy>
          </Pressable>
        );
      })}
    </View>
  );
}

function whyCopy(recommendation: Recommendation) {
  const parts = [...recommendation.reasons];
  const hasContext =
    recommendation.matches.mood.length > 0 ||
    recommendation.matches.occasion.length > 0 ||
    recommendation.matches.gift.length > 0;
  if (!hasContext) return parts.join(' ');
  const extra = recommendation.context.trim();
  if (extra && !parts.some((part) => extra.includes(part) || part.includes(extra))) {
    parts.push(extra);
  }
  return parts.join(' ');
}

function BottleGlow({ wineId, accent, strong }: { wineId: string; accent: string; strong?: boolean }) {
  const glowId = `shelf-${wineId}`;
  return (
    <Svg
      width="100%"
      height="100%"
      viewBox="0 0 300 460"
      preserveAspectRatio="xMidYMax meet"
      style={StyleSheet.absoluteFill}
    >
      <Defs>
        <RadialGradient id={glowId}>
          <Stop offset="0" stopColor={accent} stopOpacity={strong ? '0.55' : '0.32'} />
          <Stop offset="1" stopColor={accent} stopOpacity="0" />
        </RadialGradient>
      </Defs>
      <Ellipse cx={150} cy={200} rx={132} ry={168} fill={`url(#${glowId})`} />
      <Ellipse cx={150} cy={452} rx={78} ry={8} fill="#00000099" />
    </Svg>
  );
}

function FeaturedBottle({
  recommendation,
  solo = false,
  onOpen,
}: {
  recommendation: Recommendation;
  solo?: boolean;
  onOpen: () => void;
}) {
  const { language } = useLocale();
  const m = useMessages();
  const wine = wines.find((item) => item.id === recommendation.wineId)!;
  const copy = useLocalizedWine(wine);
  const profile = wineProfiles[wine.id];
  return (
    <Pressable
      onPress={onOpen}
      accessibilityRole="button"
      accessibilityLabel={`${m.bestMatch}. ${m.bottleOf(wine.name)}. ${recommendation.headline}`}
      style={({ pressed }) => [styles.shelfCard, styles.shelfFeatured, { opacity: pressed ? 0.72 : 1 }]}
    >
      <View style={[styles.featuredWell, solo && styles.featuredWellSolo]}>
        <BottleGlow wineId={wine.id} accent={wine.accent} strong />
        <Image source={bottleSource(wine)} resizeMode="contain" style={styles.featuredBottle} />
      </View>
      <View style={styles.featuredCopy}>
        <View style={[styles.bestChip, { alignSelf: 'flex-start' }]}>
          <Copy numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8} style={styles.bestChipText}>
            {kicker(m.bestMatch, language)}
          </Copy>
        </View>
        <Copy numberOfLines={1} style={styles.featuredHeadline}>
          {recommendation.headline}
        </Copy>
        <View style={styles.nameRow}>
          <Copy
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.7}
            style={styles.featuredName}
          >
            {wine.name}
          </Copy>
          <Copy style={styles.featuredPrice}>{price(wine.price)}</Copy>
        </View>
        <View style={styles.place}>
          <Text style={styles.flag} accessibilityLabel={wine.country}>
            {countryFlag(wine.country)}
          </Text>
          <Copy numberOfLines={1} style={styles.placeText}>
            {copy.country} · {copy.region} · {wine.vintage}
          </Copy>
        </View>
        <Copy numberOfLines={1} style={styles.featuredMeta}>
          {copy.grape} · {copy.typeLabel}
        </Copy>
        <Copy numberOfLines={3} style={styles.featuredDescription}>
          {copy.description}
        </Copy>
        {profile ? (
          <View style={styles.statRow}>
            <Stat label={m.abvLabel} value={wine.abv} />
            <Stat label={m.palate.finish} value={String(profile.palate.finish)} />
            <Stat label={m.palate.intensity} value={String(profile.palate.intensity)} />
          </View>
        ) : null}
        <Copy style={styles.reasonLabel}>{kicker(m.connection, language)}</Copy>
        <Copy numberOfLines={6} style={styles.featuredWhy}>
          {whyCopy(recommendation)}
        </Copy>
        {profile ? (
          <View style={styles.noteRow}>
            {profile.notes.map((id) => (
              <View key={id} style={styles.noteChip}>
                <Copy numberOfLines={1} style={styles.noteChipText}>
                  {m.notes[id]}
                </Copy>
              </View>
            ))}
          </View>
        ) : null}
      </View>
    </Pressable>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.stat}>
      <Copy style={styles.statValue}>{value}</Copy>
      <Copy numberOfLines={1} style={styles.statLabel}>
        {label}
      </Copy>
    </View>
  );
}

function CompactBottle({
  recommendation,
  onOpen,
}: {
  recommendation: Recommendation;
  onOpen: () => void;
}) {
  const m = useMessages();
  const wine = wines.find((item) => item.id === recommendation.wineId)!;
  const copy = useLocalizedWine(wine);
  return (
    <Pressable
      onPress={onOpen}
      accessibilityRole="button"
      accessibilityLabel={m.bottleOf(wine.name)}
      style={({ pressed }) => [styles.shelfCard, styles.shelfCompact, { opacity: pressed ? 0.72 : 1 }]}
    >
      <View style={styles.compactWell}>
        <BottleGlow wineId={wine.id} accent={wine.accent} />
        <Image source={bottleSource(wine)} resizeMode="contain" style={styles.compactBottle} />
      </View>
      <View style={styles.compactCopy}>
        <Copy numberOfLines={1} style={styles.compactHeadline}>
          {recommendation.headline}
        </Copy>
        <View style={styles.nameRow}>
          <Copy numberOfLines={1} style={styles.compactName}>
            {wine.name}
          </Copy>
          <Copy style={styles.compactPrice}>{price(wine.price)}</Copy>
        </View>
        <Copy numberOfLines={1} style={styles.placeText}>
          {copy.country} · {copy.region} · {wine.vintage}
        </Copy>
        <Copy numberOfLines={2} style={styles.compactWhy}>
          {recommendation.reasons[0]}
        </Copy>
      </View>
    </Pressable>
  );
}

const storyOrder: Category[] = ['taste', 'occasion', 'gift', 'food', 'mood'];

function MatchStory({
  wineId,
  matches,
  fallback,
}: {
  wineId: string;
  matches: Preferences;
  fallback: string;
}) {
  const { language } = useLocale();
  const m = useMessages();
  const profile = wineProfiles[wineId];
  const story =
    profile == null
      ? null
      : language === 'en'
        ? profile
        : (narratives[language][wineId as keyof (typeof narratives)['th']] ?? profile);
  const matched = storyOrder.flatMap((category) =>
    matches[category].map((id) => ({ category, id })),
  );
  const personas = matches.gift.filter((id) => personTypeIds.some((value) => value === id));
  if (!story || matched.length === 0) {
    return <Copy style={styles.reasonText}>{fallback}</Copy>;
  }
  const why = m.why;
  return (
    <View style={{ marginTop: 8, gap: 12 }}>
      <Copy style={styles.reasonText}>
        {matches.taste.length > 0 && (
          <Text>
            {why.tasteBefore}
            <LinkedChoices category="taste" ids={matches.taste} language={language} />
            {why.tasteAfter(story.character)}
          </Text>
        )}
        {(matches.food.length > 0 || matches.occasion.length > 0) && (
          <Text>
            {why.pairing(story.pairing)}
            {matches.food.length > 0 && (
              <Text>
                {why.foodBefore}
                <LinkedChoices category="food" ids={matches.food} language={language} />
                {why.foodAfter}
              </Text>
            )}
            {matches.occasion.length > 0 && (
              <Text>
                {why.occasionBefore}
                <LinkedChoices category="occasion" ids={matches.occasion} language={language} />
                {why.occasionAfter}
              </Text>
            )}
          </Text>
        )}
        {personas.length > 0 && (
          <Text>
            {why.peopleBefore}
            <LinkedChoices category="gift" ids={personas} language={language} />
            {matches.taste.length > 0 ? why.peopleSame : why.peopleCharacter(story.character)}
            {matches.mood.length > 0 ? (
              <Text>
                {why.peopleMoodBefore}
                <LinkedChoices category="mood" ids={matches.mood} language={language} />
                {why.peopleMoodAfter}
              </Text>
            ) : (
              '. '
            )}
          </Text>
        )}
        {personas.length === 0 && matches.mood.length > 0 && (
          <Text>
            {why.moodBefore}
            <LinkedChoices category="mood" ids={matches.mood} language={language} />
            {why.moodAfter(story.character)}
          </Text>
        )}
      </Copy>
    </View>
  );
}

function ChoiceChips({ matches, preferences }: { matches: Preferences; preferences: Preferences }) {
  const { language } = useLocale();
  const m = useMessages();
  const chips = storyOrder.flatMap((category) =>
    preferences[category].map((id) => ({
      category,
      id,
      lit: matches[category].includes(id),
    })),
  );
  if (chips.length === 0) return null;
  return (
    <View style={{ marginTop: 14, gap: 8 }}>
      <Copy style={styles.reasonLabel}>{m.matched}</Copy>
      <View style={styles.choiceRow}>
        {chips.map((item) => (
          <View
            key={`${item.category}-${item.id}`}
            style={item.lit ? styles.matchChip : styles.unlitChip}
          >
            <Copy style={item.lit ? styles.matchChipText : styles.unlitChipText}>
              {optionLabel(item.category, item.id, language)}
            </Copy>
          </View>
        ))}
      </View>
    </View>
  );
}

function LinkedChoices({
  category,
  ids,
  language,
}: {
  category: Category;
  ids: string[];
  language: Language;
}) {
  const labels = ids.map((id) => optionLabel(category, id, language));
  return (
    <>
      {labels.map((label, index) => (
        <Text key={ids[index]}>
          {index === 0
            ? ''
            : index === labels.length - 1
              ? language === 'zh'
                ? '和'
                : language === 'th'
                  ? ' และ '
                  : ' and '
              : language === 'zh'
                ? '、'
                : ', '}
          <Text style={styles.linked}>{language === 'en' ? label.toLowerCase() : label}</Text>
        </Text>
      ))}
    </>
  );
}


const styles = StyleSheet.create({
  types: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    gap: 8,
  },
  typeChip: {
    minHeight: 40,
    paddingHorizontal: 14,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#FFFFFF38',
    backgroundColor: '#FFFFFF14',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  typeOff: { backgroundColor: '#FFFFFF08', borderColor: '#FFFFFF14' },
  shelfCard: {
    flex: 1,
    borderWidth: 1.5,
    borderColor: 'transparent',
    borderRadius: 26,
    overflow: 'hidden',
  },
  shelfFeatured: {
    flexDirection: 'row',
    alignItems: 'center',
    borderColor: '#E4D6BE',
    backgroundColor: '#F3EADF12',
    paddingLeft: 4,
    paddingRight: 22,
    paddingVertical: 18,
    gap: 6,
  },
  shelfCompact: {
    flexDirection: 'row',
    alignItems: 'center',
    borderColor: '#E4D6BE33',
    backgroundColor: '#FFFFFF08',
    paddingLeft: 4,
    paddingRight: 18,
    paddingVertical: 12,
    gap: 4,
  },
  chipRow: { height: 36, alignItems: 'center', justifyContent: 'center' },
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
  featuredWell: {
    width: 268,
    height: '100%',
    alignItems: 'center',
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  featuredWellSolo: { width: 420 },
  featuredBottle: { width: '100%', height: '96%' },
  featuredCopy: { flex: 1, height: '100%', justifyContent: 'center', gap: 8 },
  featuredHeadline: {
    color: '#C8AD84',
    fontSize: fontSize.caption,
    fontFamily: fonts.medium,
  },
  nameRow: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', gap: 10 },
  featuredName: { flex: 1, fontSize: fontSize.title, letterSpacing: -1.1 },
  featuredPrice: { fontSize: fontSize.label, color: '#E4D3BC' },
  featuredMeta: { color: '#C0A27D', fontSize: fontSize.micro, letterSpacing: 1.1 },
  featuredDescription: { color: '#E7DBCA', fontSize: fontSize.caption, lineHeight: 28 },
  featuredWhy: { color: '#C9BEB0', fontSize: fontSize.caption, lineHeight: 28 },
  statRow: { flexDirection: 'row', gap: 18, marginTop: 2 },
  stat: { gap: 1 },
  statValue: { color: '#F4EFE6', fontSize: fontSize.section, fontFamily: fonts.medium },
  statLabel: { color: '#A89880', fontSize: fontSize.micro },
  noteRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 2 },
  noteChip: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E4D6BE55',
    backgroundColor: '#C6A67918',
  },
  noteChipText: { color: '#F3E6D0', fontSize: fontSize.micro },
  compactWell: {
    width: 132,
    height: '100%',
    alignItems: 'center',
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  compactBottle: { width: '100%', height: '94%' },
  compactCopy: { flex: 1, justifyContent: 'center', gap: 4 },
  compactHeadline: { color: '#C8AD84', fontSize: fontSize.micro, fontFamily: fonts.medium },
  compactName: { flex: 1, fontSize: fontSize.section, letterSpacing: -0.4 },
  compactPrice: { fontSize: fontSize.caption, color: '#D3C0A7' },
  compactWhy: { color: '#B8AB98', fontSize: fontSize.micro, lineHeight: 24 },
  place: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 4,
  },
  placeText: { flex: 1, fontSize: fontSize.caption, color: '#A59B8C' },
  flag: { fontSize: 24, lineHeight: 30 },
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
  linked: {
    color: '#F3E6D0',
    textDecorationLine: 'underline',
    fontFamily: fonts.medium,
  },
  choiceRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  matchChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E4D6BEAA',
    backgroundColor: '#C6A67924',
  },
  matchChipText: { color: '#F4EFE6', fontSize: fontSize.micro, fontFamily: fonts.medium },
  unlitChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#FFFFFF18',
  },
  unlitChipText: { color: '#6E655C', fontSize: fontSize.micro },
  close: {
    minHeight: 44,
    paddingHorizontal: 16,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: '#FFFFFF24',
    alignItems: 'center',
    justifyContent: 'center',
  },
  origin: { flexDirection: 'row', gap: 22, marginTop: 18 },
  originFact: { flex: 1, gap: 6 },
  originTitle: { fontSize: fontSize.section, letterSpacing: -0.3 },
  originNote: { color: '#D3CBBF', fontSize: fontSize.caption, lineHeight: 30 },
  moreLike: {
    alignSelf: 'center',
    marginTop: 22,
    minHeight: 48,
    paddingHorizontal: 18,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: '#C6A67988',
    backgroundColor: '#C6A67914',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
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
});
