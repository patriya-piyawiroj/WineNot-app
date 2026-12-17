import { useEffect, useState } from 'react';
import type { ComponentRef, ReactNode, RefObject } from 'react';
import { Animated, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { BlurView } from 'expo-blur';
import Svg, { Defs, LinearGradient, Path, Rect, Stop } from 'react-native-svg';
import { C, Copy, fontSize, fonts, useReducedMotion, useStage } from './Primitives';
import { DishIcon } from './DishIcon';
import {
  optionLabel,
  personTypeIds,
  preferenceGroups,
  recipientIds,
  selectionCount,
} from '../data/preferences';
import type { Category, Preferences } from '../data/preferences';
import { usePreferences } from '../state/Preferences';
import { useLocale, useMessages } from '../state/Locale';

export function PreferencePane({
  progress,
  blurTarget,
  onClose,
  onRecommend,
}: {
  progress: Animated.Value;
  blurTarget: RefObject<ComponentRef<typeof View> | null>;
  onClose: () => void;
  onRecommend: () => void;
}) {
  const { preferences, giftMode, setGiftMode } = usePreferences();
  const m = useMessages();
  const stage = useStage();
  const reducedMotion = useReducedMotion();
  const count = selectionCount(preferences);
  const paneWidth = Math.round(stage.width * 0.64);
  const paneHeight = Math.round(stage.height - 138);
  const sideGap = 18;
  const sideWidth = Math.max(0, stage.width - paneWidth - sideGap - 56);
  const sideOpen = count > 0;
  const [sideProgress] = useState(() => new Animated.Value(sideOpen ? 1 : 0));
  const [sideMounted, setSideMounted] = useState(sideOpen);
  const [heldPreferences, setHeldPreferences] = useState(preferences);
  if (sideOpen && !sideMounted) setSideMounted(true);
  if (sideOpen && heldPreferences !== preferences) setHeldPreferences(preferences);
  const frameWidth = sideMounted ? paneWidth + sideGap + sideWidth : paneWidth;
  useEffect(() => {
    if (!sideMounted) return;
    const animation = Animated.timing(sideProgress, {
      toValue: sideOpen ? 1 : 0,
      duration: reducedMotion ? 0 : 420,
      useNativeDriver: true,
    });
    animation.start(({ finished }) => {
      if (finished && !sideOpen) setSideMounted(false);
    });
    return () => animation.stop();
  }, [reducedMotion, sideMounted, sideOpen, sideProgress]);

  return (
    <Animated.View
      style={[
        styles.position,
        {
          width: frameWidth,
          height: paneHeight,
          opacity: progress,
          transform: [
            { translateX: progress.interpolate({ inputRange: [0, 1], outputRange: [-48, 0] }) },
          ],
        },
      ]}
    >
      <View style={[styles.paneShadow, { width: paneWidth, height: paneHeight }]}>
        <View style={styles.glass}>
          <BlurView
            blurTarget={blurTarget}
            blurMethod="dimezisBlurViewSdk31Plus"
            intensity={42}
            tint="dark"
            style={StyleSheet.absoluteFill}
          />
          <Svg
            pointerEvents="none"
            width={paneWidth}
            height={paneHeight}
            viewBox={`0 0 ${paneWidth} ${paneHeight}`}
            preserveAspectRatio="none"
            style={StyleSheet.absoluteFill}
          >
            <Defs>
              <LinearGradient id="glassTint" x1="0" y1="0" x2="1" y2="1">
                <Stop offset="0" stopColor="#DED4C2" stopOpacity="0.13" />
                <Stop offset="0.4" stopColor="#392E24" stopOpacity="0.23" />
                <Stop offset="1" stopColor="#0C0A08" stopOpacity="0.64" />
              </LinearGradient>
            </Defs>
            <Rect x={0} y={0} width={paneWidth} height={paneHeight} fill="url(#glassTint)" />
          </Svg>
          <View style={styles.header}>
            <View style={styles.headerTop}>
              <Copy style={styles.eyebrow}>{m.curated}</Copy>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={m.closePreferences}
                onPress={onClose}
                style={({ pressed }) => [styles.close, { opacity: pressed ? 0.5 : 1 }]}
              >
                <CloseMark />
              </Pressable>
            </View>
            <View style={styles.titleRow}>
              <Copy accessibilityRole="header" numberOfLines={2} style={styles.title}>
                {m.recommendTitle}
              </Copy>
              <View style={styles.toggle}>
                <ToggleSide
                  label={m.forMe}
                  active={giftMode === 'me'}
                  onPress={() => setGiftMode('me')}
                />
                <ToggleSide
                  label={m.forSomeone}
                  active={giftMode === 'someone'}
                  onPress={() => setGiftMode('someone')}
                />
              </View>
            </View>
          </View>
          <GiftReveal visible={giftMode === 'someone'}>
            <View style={styles.section}>
              <WhoFor />
            </View>
          </GiftReveal>
          <TabbedPreferences />
        </View>
      </View>
      {sideMounted && (
        <PicksSide
          width={sideWidth}
          height={paneHeight}
          left={paneWidth + sideGap}
          progress={sideProgress}
          preferences={heldPreferences}
          interactive={sideOpen}
          blurTarget={blurTarget}
          onRecommend={onRecommend}
        />
      )}
    </Animated.View>
  );
}

function WhoFor() {
  const { preferences, chooseRecipient } = usePreferences();
  const { language } = useLocale();
  const m = useMessages();
  return (
    <View>
      <Subheading title={m.whoFor} detail={m.whoDetail} />
      <OptionRail
        category="gift"
        title={m.whoFor}
        ids={recipientIds}
        selected={preferences.gift}
        language={language}
        onPress={chooseRecipient}
      />
    </View>
  );
}

function GiftReveal({ visible, children }: { visible: boolean; children: ReactNode }) {
  const reducedMotion = useReducedMotion();
  const [progress] = useState(() => new Animated.Value(0));
  const [mounted, setMounted] = useState(visible);
  const [contentHeight, setContentHeight] = useState(0);
  if (visible && !mounted) setMounted(true);
  useEffect(() => {
    if (!mounted || (visible && contentHeight === 0)) return;
    const animation = Animated.timing(progress, {
      toValue: visible ? 1 : 0,
      duration: reducedMotion ? 0 : 360,
      useNativeDriver: false,
    });
    animation.start(({ finished }) => {
      if (finished && !visible) setMounted(false);
    });
    return () => animation.stop();
  }, [contentHeight, mounted, progress, reducedMotion, visible]);
  if (!mounted) return null;
  return (
    <Animated.View
      style={{
        height:
          contentHeight > 0
            ? progress.interpolate({ inputRange: [0, 1], outputRange: [0, contentHeight] })
            : 0,
        overflow: 'hidden',
      }}
    >
      <Animated.View
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: 0,
          opacity: progress,
          transform: [
            { translateY: progress.interpolate({ inputRange: [0, 1], outputRange: [-16, 0] }) },
          ],
        }}
      >
        <View
          collapsable={false}
          onLayout={(event) => {
            const next = Math.ceil(event.nativeEvent.layout.height);
            if (next > 0 && next !== contentHeight) setContentHeight(next);
          }}
        >
          {children}
        </View>
      </Animated.View>
    </Animated.View>
  );
}

function PicksSide({
  width,
  height,
  left,
  progress,
  preferences,
  interactive,
  blurTarget,
  onRecommend,
}: {
  width: number;
  height: number;
  left: number;
  progress: Animated.Value;
  preferences: Preferences;
  interactive: boolean;
  blurTarget: RefObject<ComponentRef<typeof View> | null>;
  onRecommend: () => void;
}) {
  const m = useMessages();
  const buttonWidth = width - 56;
  return (
    <Animated.View
      pointerEvents={interactive ? 'box-none' : 'none'}
      style={[
        styles.picksSide,
        {
          width,
          height,
          left,
          opacity: progress,
          transform: [
            { translateX: progress.interpolate({ inputRange: [0, 1], outputRange: [36, 0] }) },
          ],
        },
      ]}
    >
      <BlurView
        pointerEvents="none"
        blurTarget={blurTarget}
        blurMethod="dimezisBlurViewSdk31Plus"
        intensity={64}
        tint="dark"
        style={StyleSheet.absoluteFill}
      />
      <View pointerEvents="none" style={styles.picksVeil} />
      <CollectedPicks preferences={preferences} width={width} />
      <View style={styles.picksAction} pointerEvents="auto">
        <Pressable
          onPress={onRecommend}
          accessibilityRole="button"
          accessibilityLabel={m.recommendWines}
          style={({ pressed }) => [styles.recommend, { opacity: pressed ? 0.86 : 1 }]}
        >
          <Svg
            pointerEvents="none"
            width={buttonWidth}
            height={68}
            style={StyleSheet.absoluteFill}
            preserveAspectRatio="none"
          >
            <Defs>
              <LinearGradient id="recommendWine" x1="0" y1="0" x2="1" y2="1">
                <Stop offset="0" stopColor="#4A1224" />
                <Stop offset="0.48" stopColor="#8E243C" />
                <Stop offset="1" stopColor="#C45166" />
              </LinearGradient>
            </Defs>
            <Rect x={0} y={0} width={buttonWidth} height={68} fill="url(#recommendWine)" />
          </Svg>
          <Copy style={{ color: '#F8EFEA', fontSize: fontSize.button, fontFamily: fonts.medium }}>
            {m.recommend}
          </Copy>
          <Svg width={26} height={26} viewBox="0 0 24 24" fill="none">
            <Path
              d="M4 12h16m-6-6 6 6-6 6"
              stroke="#F8EFEA"
              strokeWidth={1.2}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </Svg>
        </Pressable>
      </View>
    </Animated.View>
  );
}

const tabIds = ['person', 'occasion', 'mood', 'taste', 'food'] as const;
type TabId = (typeof tabIds)[number];

function TabbedPreferences() {
  const { preferences, giftMode, toggle } = usePreferences();
  const { language } = useLocale();
  const m = useMessages();
  const personLabel = giftMode === 'me' ? m.iAm : m.personType;
  const reducedMotion = useReducedMotion();
  const [tabIndex, setTabIndex] = useState(0);
  const [leaving, setLeaving] = useState<TabId | null>(null);
  const [shuffle] = useState(() => new Animated.Value(1));
  const [seen, setSeen] = useState<TabId>(tabIds[0]);
  const active = tabIds[tabIndex];
  if (seen !== active) {
    const from = seen;
    setSeen(active);
    if (!reducedMotion) {
      shuffle.setValue(0);
      setLeaving(from);
    }
  }
  useEffect(() => {
    if (!leaving) return;
    let current = true;
    shuffle.setValue(0);
    const animation = Animated.timing(shuffle, {
      toValue: 1,
      duration: 560,
      useNativeDriver: true,
    });
    animation.start(({ finished }) => {
      if (finished && current) setLeaving(null);
    });
    return () => {
      current = false;
      animation.stop();
    };
  }, [leaving, shuffle]);
  const cloud = (id: TabId, motion: ShuffleMotion | null) =>
    id === 'food' ? (
      <DishGrid motion={motion} />
    ) : id === 'person' ? (
      <ChipCloud
        category="gift"
        title={personLabel}
        ids={personTypeIds}
        selected={preferences.gift}
        language={language}
        onPress={(value) => toggle('gift', value)}
        motion={motion}
      />
    ) : (
      <ChipCloud
        category={id}
        title={m.groupTitle[id]}
        ids={preferenceGroups.find((group) => group.id === id)!.options.map(([value]) => value)}
        selected={preferences[id]}
        language={language}
        onPress={(value) => toggle(id, value)}
        motion={motion}
      />
    );
  return (
    <View style={{ flex: 1 }}>
      <View accessibilityRole="tablist" style={styles.tabBar}>
        {tabIds.map((id, index) => {
          const selected = index === tabIndex;
          return (
            <Pressable
              key={id}
              onPress={() => setTabIndex(index)}
              accessibilityRole="tab"
              accessibilityState={{ selected }}
              accessibilityLabel={id === 'person' ? personLabel : m.groupTitle[id]}
              style={({ pressed }) => [styles.tab, pressed && { opacity: 0.65 }]}
            >
              <Copy
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.72}
                style={{
                  fontSize: fontSize.label,
                  color: selected ? C.ivory : '#8F8578',
                  fontFamily: selected ? fonts.medium : fonts.sans,
                }}
              >
                {id === 'person' ? personLabel : m.groupTitle[id]}
              </Copy>
              <View style={[styles.tabMark, selected && styles.tabMarkActive]} />
            </Pressable>
          );
        })}
      </View>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={styles.tabPage}
        showsVerticalScrollIndicator={false}
      >
        <View>
          {cloud(active, leaving ? { progress: shuffle, mode: 'in' } : null)}
          {leaving && (
            <View pointerEvents="none" style={styles.leavingChips}>
              {cloud(leaving, { progress: shuffle, mode: 'out' })}
            </View>
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const pickGroups: Category[] = ['taste', 'mood', 'food'];

function CollectedPicks({ preferences, width }: { preferences: Preferences; width: number }) {
  const { toggle, clear } = usePreferences();
  const { language } = useLocale();
  const m = useMessages();
  const picks = pickGroups.flatMap((category) =>
    preferences[category].map((id) => ({ category, id })),
  );
  return (
    <View style={styles.collected} pointerEvents="auto">
      <PickHeader
        title={m.yourPicks}
        enabled={selectionCount(preferences) > 0}
        onClear={clear}
        all
      />
      <ScrollView
        style={styles.pickScroll}
        contentContainerStyle={{ width, paddingBottom: 16 }}
        showsVerticalScrollIndicator={false}
      >
        {picks.length > 0 && (
          <View style={styles.pickWrap}>
            {picks.map(({ category, id }) => {
              const label = optionLabel(category, id, language);
              return (
                <PickChip
                  key={`${category}-${id}`}
                  label={label}
                  icon={
                    category === 'food' ? <DishIcon id={id} color="#F4EDE6" size={16} /> : undefined
                  }
                  onPress={() => toggle(category, id)}
                  accessibilityLabel={`${m.groupTitle[category]}: ${label}`}
                />
              );
            })}
          </View>
        )}
        <ForSection preferences={preferences} />
      </ScrollView>
    </View>
  );
}

function ForSection({ preferences }: { preferences: Preferences }) {
  const { giftMode, toggle, chooseRecipient } = usePreferences();
  const { language } = useLocale();
  const m = useMessages();
  const personLabel = giftMode === 'me' ? m.iAm : m.personType;
  const recipients =
    giftMode === 'someone'
      ? preferences.gift.filter((id) => recipientIds.some((value) => value === id))
      : [];
  const personas = preferences.gift.filter((id) => personTypeIds.some((value) => value === id));
  const items = [
    ...recipients.map((id) => {
      const label = optionLabel('gift', id, language);
      return {
        key: `who-${id}`,
        label,
        accessibilityLabel: `${m.forSection}: ${label}`,
        onPress: () => chooseRecipient(id),
      };
    }),
    ...preferences.occasion.map((id) => {
      const label = optionLabel('occasion', id, language);
      return {
        key: `occasion-${id}`,
        label,
        accessibilityLabel: `${m.groupTitle.occasion}: ${label}`,
        onPress: () => toggle('occasion', id),
      };
    }),
    ...personas.map((id) => {
      const label = optionLabel('gift', id, language);
      return {
        key: `person-${id}`,
        label,
        accessibilityLabel: `${personLabel}: ${label}`,
        onPress: () => toggle('gift', id),
      };
    }),
  ];
  const signature = items.map((item) => item.key).join('|');
  const [held, setHeld] = useState(items);
  const [heldKey, setHeldKey] = useState(signature);
  if (items.length > 0 && heldKey !== signature) {
    setHeld(items);
    setHeldKey(signature);
  }
  const shown = items.length > 0 ? items : held;
  return (
    <GiftReveal visible={items.length > 0}>
      <PickHeader
        title={m.forSection}
        enabled
        onClear={() => {
          preferences.occasion.forEach((id) => toggle('occasion', id));
          personas.forEach((id) => toggle('gift', id));
          recipients.forEach((id) => chooseRecipient(id));
        }}
      />
      <View style={styles.pickWrap}>
        {shown.map((item) => (
          <PickChip
            key={item.key}
            label={item.label}
            onPress={item.onPress}
            accessibilityLabel={item.accessibilityLabel}
          />
        ))}
      </View>
    </GiftReveal>
  );
}

function PickHeader({
  title,
  enabled,
  onClear,
  all = false,
}: {
  title: string;
  enabled: boolean;
  onClear: () => void;
  all?: boolean;
}) {
  const m = useMessages();
  return (
    <View style={styles.selectionBar}>
      <Copy numberOfLines={2} style={styles.pickTitle}>
        {title}
      </Copy>
      <Pressable
        onPress={onClear}
        disabled={!enabled}
        accessibilityRole="button"
        accessibilityLabel={all ? m.clearAll : `${m.clear} ${title}`}
        style={({ pressed }) => ({
          paddingVertical: 7,
          paddingLeft: 18,
          opacity: !enabled ? 0.3 : pressed ? 0.5 : 1,
        })}
      >
        <Copy style={{ color: '#E7DED4', fontSize: fontSize.label }}>{m.clear}</Copy>
      </Pressable>
    </View>
  );
}

function PickChip({
  label,
  onPress,
  accessibilityLabel,
  icon,
}: {
  label: string;
  onPress: () => void;
  accessibilityLabel: string;
  icon?: ReactNode;
}) {
  return (
    <ChoiceChip
      label={label}
      selected
      quiet
      bound
      icon={icon}
      onPress={onPress}
      accessibilityLabel={accessibilityLabel}
    />
  );
}

type ShuffleMotion = { progress: Animated.Value; mode: 'in' | 'out' };

function shuffleStyle(id: string, index: number, motion: ShuffleMotion) {
  const vector = shuffleVector(id);
  const from = 0.04 + (index % 7) * 0.045;
  const to = Math.min(0.96, from + 0.58);
  const entering = motion.mode === 'in';
  return {
    opacity: motion.progress.interpolate({
      inputRange: [0, from, to, 1],
      outputRange: entering ? [0, 0, 1, 1] : [1, 1, 0, 0],
    }),
    transform: [
      {
        translateX: motion.progress.interpolate({
          inputRange: [0, from, to, 1],
          outputRange: entering ? [vector.x, vector.x, 0, 0] : [0, 0, vector.x, vector.x],
        }),
      },
      {
        translateY: motion.progress.interpolate({
          inputRange: [0, from, to, 1],
          outputRange: entering ? [vector.y, vector.y, 0, 0] : [0, 0, vector.y, vector.y],
        }),
      },
      {
        rotate: motion.progress.interpolate({
          inputRange: [0, from, to, 1],
          outputRange: entering
            ? [`${vector.rotate}deg`, `${vector.rotate}deg`, '0deg', '0deg']
            : ['0deg', '0deg', `${vector.rotate}deg`, `${vector.rotate}deg`],
        }),
      },
      {
        scale: motion.progress.interpolate({
          inputRange: [0, from, to, 1],
          outputRange: entering ? [0.84, 0.84, 1, 1] : [1, 1, 0.84, 0.84],
        }),
      },
    ],
  };
}

function DishGrid({ motion }: { motion: ShuffleMotion | null }) {
  const { preferences, toggle } = usePreferences();
  const { language } = useLocale();
  const m = useMessages();
  const dishes = preferenceGroups.find((group) => group.id === 'food')!.options;
  return (
    <View style={styles.dishGrid}>
      {dishes.map(([id], index) => {
        const selected = preferences.food.includes(id);
        const label = optionLabel('food', id, language);
        const tile = (
          <Pressable
            onPress={() => toggle('food', id)}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: selected }}
            accessibilityLabel={`${m.groupTitle.food}: ${label}`}
            style={({ pressed }) => [
              styles.dish,
              selected && styles.dishSelected,
              pressed && { opacity: 0.75 },
            ]}
          >
            <DishIcon id={id} color={selected ? '#211B14' : '#E7DCCB'} size={30} />
            <Copy
              numberOfLines={2}
              style={{
                fontSize: fontSize.caption,
                textAlign: 'center',
                color: selected ? '#211B14' : '#E4D9CC',
                fontFamily: selected ? fonts.medium : fonts.sans,
              }}
            >
              {label}
            </Copy>
          </Pressable>
        );
        if (!motion)
          return (
            <View key={id} style={styles.dishCell}>
              {tile}
            </View>
          );
        return (
          <Animated.View key={id} style={[styles.dishCell, shuffleStyle(id, index, motion)]}>
            {tile}
          </Animated.View>
        );
      })}
    </View>
  );
}

function shuffleVector(id: string) {
  let hash = 2166136261;
  for (let index = 0; index < id.length; index += 1) {
    hash ^= id.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  const unit = (shift: number, span: number) => ((hash >>> shift) % span) - span / 2;
  return { x: unit(0, 168), y: unit(8, 112), rotate: unit(16, 30) };
}

function ChipCloud({
  category,
  title,
  ids,
  selected,
  language,
  onPress,
  iconFor,
  motion = null,
}: {
  category: Category;
  title: string;
  ids: readonly string[];
  selected: string[];
  language: Parameters<typeof optionLabel>[2];
  onPress: (id: string) => void;
  iconFor?: (id: string, selected: boolean) => ReactNode;
  motion?: ShuffleMotion | null;
}) {
  return (
    <View style={styles.chipWrap}>
      {ids.map((id, index) => {
        const label = optionLabel(category, id, language);
        const on = selected.includes(id);
        const chip = (
          <ChoiceChip
            label={label}
            selected={on}
            icon={iconFor ? iconFor(id, on) : undefined}
            onPress={() => onPress(id)}
            accessibilityLabel={`${title}: ${label}`}
          />
        );
        if (!motion) return <View key={id}>{chip}</View>;
        return (
          <Animated.View key={id} style={shuffleStyle(id, index, motion)}>
            {chip}
          </Animated.View>
        );
      })}
    </View>
  );
}

function OptionRail({
  category,
  title,
  ids,
  selected,
  language,
  onPress,
  rows = 1,
}: {
  category: Category;
  title: string;
  ids: readonly string[];
  selected: string[];
  language: Parameters<typeof optionLabel>[2];
  onPress: (id: string) => void;
  rows?: number;
}) {
  const m = useMessages();
  const chips = (band: readonly string[]) =>
    band.map((id) => {
      const label = optionLabel(category, id, language);
      const on = selected.includes(id);
      return (
        <ChoiceChip
          key={id}
          label={label}
          selected={on}
          onPress={() => onPress(id)}
          accessibilityLabel={`${title}: ${label}`}
        />
      );
    });
  const rowCount = Math.max(1, rows);
  const perRow = Math.ceil(ids.length / rowCount);
  const bands = Array.from({ length: rowCount }, (_, index) =>
    ids.slice(index * perRow, (index + 1) * perRow),
  ).filter((band) => band.length > 0);
  return (
    <ScrollView
      horizontal
      directionalLockEnabled
      nestedScrollEnabled
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.chipRail}
      accessibilityLabel={m.railHint(title)}
    >
      {bands.length > 1 ? (
        <View style={styles.chipRows}>
          {bands.map((band) => (
            <View key={band[0]} style={styles.chipRow}>
              {chips(band)}
            </View>
          ))}
        </View>
      ) : (
        chips(ids)
      )}
    </ScrollView>
  );
}

function ChoiceChip({
  label,
  selected,
  checked = selected,
  onPress,
  accessibilityLabel,
  icon,
  quiet = false,
  bound = false,
  dimmed = false,
}: {
  label: string;
  selected: boolean;
  checked?: boolean;
  onPress: () => void;
  accessibilityLabel: string;
  icon?: ReactNode;
  quiet?: boolean;
  bound?: boolean;
  dimmed?: boolean;
}) {
  const filled = selected && !quiet;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="checkbox"
      accessibilityState={{ checked }}
      accessibilityLabel={accessibilityLabel}
      style={({ pressed }) => [
        styles.chip,
        filled && styles.selectedChip,
        quiet && styles.quietChip,
        bound && styles.boundChip,
        dimmed && styles.dimmedChip,
        pressed && { opacity: 0.7 },
      ]}
    >
      {selected && !icon && <CheckMark color={quiet ? '#F4EDE6' : '#292016'} />}
      {icon}
      <Copy
        style={{
          flexShrink: bound ? 1 : undefined,
          fontSize: fontSize.label,
          color: filled ? '#211B14' : '#E1DBD2',
          fontFamily: selected ? fonts.medium : fonts.sans,
          opacity: dimmed ? 0.4 : 1,
        }}
      >
        {label}
      </Copy>
    </Pressable>
  );
}

function Subheading({
  title,
  detail,
  flush = false,
}: {
  title: string;
  detail: string;
  flush?: boolean;
}) {
  return (
    <View style={[styles.subheading, flush && { paddingHorizontal: 0 }]}>
      <Copy accessibilityRole="header" numberOfLines={1} style={styles.sectionTitle}>
        {title}
      </Copy>
      <Copy numberOfLines={1} style={styles.detail}>
        {detail}
      </Copy>
    </View>
  );
}

function ToggleSide({
  label,
  active,
  onPress,
}: {
  label: string;
  active: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      style={({ pressed }) => [
        styles.toggleSide,
        active && styles.toggleActive,
        pressed && { opacity: 0.75 },
      ]}
    >
      <Copy
        numberOfLines={1}
        adjustsFontSizeToFit
        minimumFontScale={0.72}
        style={{
          fontSize: fontSize.label,
          color: active ? '#211B14' : '#E4D8C8',
          fontFamily: active ? fonts.medium : fonts.sans,
        }}
      >
        {label}
      </Copy>
    </Pressable>
  );
}

function CheckMark({ color }: { color: string }) {
  return (
    <Svg width={12} height={12} viewBox="0 0 12 12">
      <Path
        d="m2 6 2.5 2.5L10 3"
        stroke={color}
        strokeWidth={1.5}
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

function CloseMark() {
  return (
    <Svg width={16} height={16} viewBox="0 0 16 16">
      <Path d="M4 4l8 8M12 4l-8 8" stroke="#DFD7CA" strokeWidth={1.2} strokeLinecap="round" />
    </Svg>
  );
}

const styles = StyleSheet.create({
  position: {
    position: 'absolute',
    left: 28,
    top: 111,
  },
  paneShadow: {
    borderRadius: 30,
    borderTopRightRadius: 48,
    borderBottomLeftRadius: 48,
    backgroundColor: '#1A171226',
    shadowColor: '#000',
    shadowOffset: { width: 10, height: 16 },
    shadowOpacity: 0.4,
    shadowRadius: 28,
    elevation: 12,
  },
  picksSide: {
    position: 'absolute',
    top: 0,
    overflow: 'hidden',
    borderRadius: 30,
    backgroundColor: 'transparent',
    paddingTop: 18,
    paddingBottom: 22,
  },
  picksVeil: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: '#0C0A0840',
  },
  picksAction: { paddingHorizontal: 28 },
  glass: {
    flex: 1,
    borderRadius: 30,
    borderTopRightRadius: 48,
    borderBottomLeftRadius: 48,
    borderWidth: 1,
    borderColor: '#D9C8AD3A',
    borderTopColor: '#E4D6BE70',
    overflow: 'hidden',
    backgroundColor: '#1A171226',
  },
  header: { paddingTop: 18, paddingHorizontal: 28, paddingBottom: 12 },
  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 16, marginTop: 10 },
  eyebrow: { color: '#CBB99D', fontSize: fontSize.micro, letterSpacing: 2.2, flex: 1 },
  title: {
    flex: 1,
    fontSize: fontSize.title,
    letterSpacing: -0.8,
    lineHeight: 56,
  },
  close: {
    height: 48,
    width: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 24,
    borderWidth: 1,
    borderColor: '#FFFFFF20',
    backgroundColor: '#FFFFFF06',
  },
  section: { paddingTop: 7, paddingBottom: 14 },
  subheading: {
    paddingHorizontal: 28,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    marginBottom: 10,
  },
  sectionTitle: {
    flexShrink: 1,
    fontSize: fontSize.section,
    color: '#E9E1D4',
    fontFamily: fonts.medium,
  },
  detail: { flex: 1, textAlign: 'right', fontSize: fontSize.caption, color: '#B0A494' },
  chipRail: { paddingHorizontal: 28, gap: 8 },
  chipRows: { gap: 8 },
  chipRow: { flexDirection: 'row', gap: 8 },
  chip: {
    minHeight: 60,
    paddingHorizontal: 18,
    borderRadius: 30,
    borderWidth: 1,
    borderColor: '#EADCC429',
    backgroundColor: '#D9D0BD09',
    alignItems: 'center',
    flexDirection: 'row',
    gap: 7,
  },
  selectedChip: { backgroundColor: '#DDC8A6', borderColor: '#F2DFC0' },
  quietChip: { backgroundColor: '#FFFFFF14', borderColor: '#FFFFFF38' },
  dimmedChip: { backgroundColor: '#FFFFFF08', borderColor: '#FFFFFF14' },
  boundChip: { maxWidth: '100%', alignSelf: 'flex-start' },
  tabBar: {
    flexDirection: 'row',
    marginHorizontal: 28,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#E4D6BE40',
  },
  tab: {
    flex: 1,
    minHeight: 64,
    paddingHorizontal: 4,
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 10,
  },
  tabMark: {
    height: 3,
    width: '70%',
    borderRadius: 2,
    backgroundColor: 'transparent',
  },
  tabMarkActive: { backgroundColor: C.brass },
  tabPage: { paddingHorizontal: 28, paddingTop: 16, paddingBottom: 20 },
  dishGrid: { flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -5 },
  dishCell: { width: '25%', paddingHorizontal: 5, paddingBottom: 10 },
  dish: {
    alignSelf: 'stretch',
    minHeight: 128,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: '#EADCC429',
    backgroundColor: '#D9D0BD09',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 6,
    paddingVertical: 12,
  },
  dishSelected: { backgroundColor: '#DDC8A6', borderColor: '#F2DFC0' },
  leavingChips: { position: 'absolute', left: 0, right: 0, top: 0 },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 6 },
  collected: { flex: 1, minHeight: 0, gap: 8 },
  pickScroll: { flex: 1 },
  pickTitle: {
    flex: 1,
    fontSize: fontSize.label,
    color: '#E9E1D4',
    fontFamily: fonts.medium,
  },
  pickWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignContent: 'flex-start',
    gap: 8,
    paddingHorizontal: 28,
  },
  toggle: {
    flex: 1.15,
    minHeight: 58,
    borderRadius: 30,
    borderWidth: 1,
    borderColor: '#E4D6BE55',
    flexDirection: 'row',
    padding: 4,
    gap: 4,
  },
  toggleSide: {
    flex: 1,
    minHeight: 50,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 12,
  },
  toggleActive: { backgroundColor: '#E2CCAA' },
  selectionBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 44,
    paddingHorizontal: 28,
  },
  recommend: {
    height: 68,
    paddingHorizontal: 23,
    borderRadius: 30,
    overflow: 'hidden',
    backgroundColor: 'transparent',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
});
