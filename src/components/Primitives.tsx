import { createContext, useContext, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import {
  AccessibilityInfo,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import type { StyleProp, TextStyle, ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path, Line } from 'react-native-svg';
import { storeName } from '../data/store';
import { languages } from '../i18n/types';
import type { Language } from '../i18n/types';
import { useLocale, useMessages } from '../state/Locale';

export const C = {
  background: '#0A0908',
  ivory: '#F1EDE5',
  muted: '#A79F93',
  brass: '#C6A679',
  line: '#FFFFFF20',
  cta: '#C23B2E',
  onCta: '#FFF8F3',
};
export const fonts = { sans: 'DM', medium: 'DMMedium' };
/** Artboard type scale (1194×834, before the canvas shrinks it to the screen). */
export const fontSize = {
  micro: 17,
  caption: 21,
  label: 24,
  body: 26,
  button: 28,
  section: 28,
  title: 46,
  headline: 68,
  story: 66,
  hero: 108,
  price: 40,
  numeral: 42,
  stat: 78,
  brand: 44,
} as const;
export const ARTBOARD = { width: 1194, height: 834 };

type Stage = {
  width: number;
  height: number;
  scale: number;
  extraX: number;
  extraY: number;
};

const StageContext = createContext<Stage>({
  width: ARTBOARD.width,
  height: ARTBOARD.height,
  scale: 1,
  extraX: 0,
  extraY: 0,
});
export const useCanvasScale = () => useContext(StageContext).scale;
export const useStage = () => useContext(StageContext);

function typeface(language: Language) {
  if (language === 'en') return fonts;
  if (Platform.OS === 'ios') {
    return language === 'th'
      ? { sans: 'Thonburi', medium: 'Thonburi-Bold' }
      : { sans: 'PingFangSC-Regular', medium: 'PingFangSC-Medium' };
  }
  if (Platform.OS === 'web') {
    return language === 'th'
      ? {
          sans: '"Noto Sans Thai", Thonburi, sans-serif',
          medium: '"Noto Sans Thai", Thonburi, sans-serif',
        }
      : {
          sans: '"PingFang SC", "Noto Sans SC", "Microsoft YaHei", sans-serif',
          medium: '"PingFang SC", "Noto Sans SC", "Microsoft YaHei", sans-serif',
        };
  }
  return { sans: 'sans-serif', medium: 'sans-serif-medium' };
}

export function Copy({
  children,
  style,
  ...props
}: {
  children: ReactNode;
  style?: StyleProp<TextStyle>;
  accessibilityRole?: 'header';
  numberOfLines?: number;
  adjustsFontSizeToFit?: boolean;
  minimumFontScale?: number;
}) {
  const { language } = useLocale();
  const face = typeface(language);
  const flat = StyleSheet.flatten(style) ?? {};
  const size = typeof flat.fontSize === 'number' ? flat.fontSize : fontSize.body;
  const fontFamily =
    flat.fontFamily === fonts.medium
      ? face.medium
      : flat.fontFamily === fonts.sans || flat.fontFamily == null
        ? face.sans
        : flat.fontFamily;
  const next: TextStyle = {
    ...flat,
    fontFamily,
    letterSpacing: language === 'en' ? flat.letterSpacing : 0,
    lineHeight:
      language !== 'en' && flat.lineHeight == null
        ? Math.round(size * (language === 'th' ? 1.5 : 1.35))
        : flat.lineHeight,
  };
  return (
    <Text
      {...props}
      style={[{ color: C.ivory, fontFamily: face.sans, fontSize: fontSize.body }, next]}
    >
      {children}
    </Text>
  );
}

export function At({
  x,
  y,
  w,
  h,
  pinX = 'left',
  pinY = 'top',
  children,
  style,
  pointerEvents,
}: {
  x: number;
  y: number;
  w?: number;
  h?: number;
  pinX?: 'left' | 'right' | 'center' | 'stretch';
  pinY?: 'top' | 'bottom' | 'stretch';
  children?: ReactNode;
  style?: StyleProp<ViewStyle>;
  pointerEvents?: 'none' | 'auto' | 'box-none';
}) {
  const { extraX, extraY } = useStage();
  const left = pinX === 'right' ? x + extraX : pinX === 'center' ? x + extraX / 2 : x;
  const top = pinY === 'bottom' ? y + extraY : y;
  const width = w == null ? undefined : pinX === 'stretch' ? w + extraX : w;
  const height = h == null ? undefined : pinY === 'stretch' ? h + extraY : h;
  return (
    <View
      pointerEvents={pointerEvents}
      style={[{ position: 'absolute', left, top, width, height }, style]}
    >
      {children}
    </View>
  );
}

export function useArtboard(): Stage | null {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const w = width - insets.left - insets.right;
  const h = height - insets.top - insets.bottom;
  if (w <= 0 || h <= 0) return null;
  const scale = Math.min(w / ARTBOARD.width, h / ARTBOARD.height);
  const artboardWidth = w / scale;
  const artboardHeight = h / scale;
  return {
    width: artboardWidth,
    height: artboardHeight,
    scale,
    extraX: Math.max(0, artboardWidth - ARTBOARD.width),
    extraY: Math.max(0, artboardHeight - ARTBOARD.height),
  };
}

export function Canvas({ children }: { children: ReactNode }) {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const w = width - insets.left - insets.right;
  const h = height - insets.top - insets.bottom;
  const stage = useArtboard();
  if (!stage) return <View style={{ flex: 1, backgroundColor: C.background }} />;
  return (
    <View
      style={{
        flex: 1,
        backgroundColor: C.background,
        paddingTop: insets.top,
        paddingLeft: insets.left,
      }}
    >
      <View style={{ width: w, height: h, overflow: 'hidden' }}>
        <StageContext value={stage}>
          <View
            style={{
              position: 'absolute',
              width: stage.width,
              height: stage.height,
              left: (w - stage.width) / 2,
              top: (h - stage.height) / 2,
              transform: [{ scale: stage.scale }],
              backgroundColor: C.background,
            }}
          >
            {children}
          </View>
        </StageContext>
      </View>
    </View>
  );
}

export function useReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    let mounted = true;
    AccessibilityInfo.isReduceMotionEnabled().then((value) => {
      if (mounted) setReduced(value);
    });
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduced);
    return () => {
      mounted = false;
      sub.remove();
    };
  }, []);
  return reduced;
}

export function Arrow({
  direction = 'right',
  size = 24,
  color = C.ivory,
}: {
  direction?: 'left' | 'right' | 'diagonal';
  size?: number;
  color?: string;
}) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d={
          direction === 'left'
            ? 'M20 12H4m6-6-6 6 6 6'
            : direction === 'diagonal'
              ? 'M6 18 18 6M6 6h12v12'
              : 'M4 12h16m-6-6 6 6-6 6'
        }
        stroke={color}
        strokeWidth={1.2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function ArrowButton({
  direction,
  onPress,
  label,
}: {
  direction: 'left' | 'right';
  onPress: () => void;
  label: string;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => ({
        width: 54,
        height: 54,
        borderRadius: 27,
        borderWidth: 1,
        borderColor: pressed ? C.brass : '#FFFFFF35',
        backgroundColor: pressed ? '#C6A67922' : '#0A090840',
        alignItems: 'center',
        justifyContent: 'center',
      })}
    >
      <Arrow direction={direction} size={21} />
    </Pressable>
  );
}

export function LanguageSwitch() {
  const { language, setLanguage } = useLocale();
  return (
    <View
      accessibilityLabel={language === 'zh' ? '语言' : language === 'th' ? 'ภาษา' : 'Language'}
      style={{ flexDirection: 'row', alignItems: 'center', gap: 2 }}
    >
      {languages.map((item) => {
        const active = item.id === language;
        return (
          <Pressable
            key={item.id}
            onPress={() => setLanguage(item.id)}
            accessibilityRole="button"
            accessibilityLabel={item.accessibilityLabel}
            accessibilityState={{ selected: active }}
            hitSlop={6}
            style={({ pressed }) => ({
              minWidth: 44,
              minHeight: 52,
              paddingHorizontal: 8,
              borderRadius: 18,
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: active ? '#C6A67922' : 'transparent',
              opacity: pressed ? 0.6 : 1,
            })}
          >
            <Text
              style={{
                fontSize: fontSize.label,
                color: active ? C.brass : '#B3A794',
                fontFamily: item.id === 'en' ? fonts.medium : undefined,
              }}
            >
              {item.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

function WineListButton({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => ({
        flexDirection: 'row',
        gap: 10,
        height: 52,
        paddingHorizontal: 16,
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: 22,
        borderWidth: 1,
        borderColor: pressed ? C.brass : '#C6A67966',
        backgroundColor: pressed ? '#C6A67928' : '#C6A67916',
      })}
    >
      <Copy
        numberOfLines={1}
        style={{ fontSize: fontSize.label, color: '#E8DCC8', fontFamily: fonts.medium }}
      >
        {label}
      </Copy>
      <Arrow direction="diagonal" size={18} color={C.brass} />
    </Pressable>
  );
}

export function Header({
  cellar = false,
  onNavigate,
  navigationLabel,
  wineListBelow = false,
}: {
  cellar?: boolean;
  onNavigate: () => void;
  navigationLabel?: string;
  wineListBelow?: boolean;
}) {
  const m = useMessages();
  const label = navigationLabel ?? (cellar ? m.showcase : m.cellar);
  return (
    <>
      <At x={58} y={34} pointerEvents="none">
        <Text
          style={{
            fontSize: fontSize.brand,
            letterSpacing: -1.5,
            color: C.ivory,
            fontFamily: fonts.sans,
          }}
        >
          winenot
          <Text style={{ color: C.brass, fontSize: fontSize.brand, fontFamily: fonts.sans }}>
            .
          </Text>
        </Text>
      </At>
      <At x={467} y={38} w={260} pinX="center" pointerEvents="none">
        <Copy
          style={{
            textAlign: 'center',
            fontSize: 36,
            letterSpacing: 1.2,
            color: '#AAA092',
          }}
        >
          {storeName}
        </Copy>
      </At>
      <At x={700} y={18} w={436} h={60} pinX="right">
        <View
          style={{
            flex: 1,
            flexDirection: 'row',
            gap: 18,
            justifyContent: 'flex-end',
            alignItems: 'center',
          }}
        >
          <LanguageSwitch />
          {wineListBelow ? (
            <WineListButton label={m.seeWineList} onPress={onNavigate} />
          ) : (
            <Pressable
              onPress={onNavigate}
              accessibilityRole="button"
              accessibilityLabel={navigationLabel ?? (cellar ? m.backToShowcase : m.openCellar)}
              style={({ pressed }) => ({
                flexDirection: 'row',
                gap: 14,
                alignItems: 'center',
                opacity: pressed ? 0.55 : 1,
                maxWidth: 220,
              })}
            >
              <Copy
                numberOfLines={1}
                style={{ fontSize: fontSize.label, color: '#D9D0C3', flexShrink: 1 }}
              >
                {label}
              </Copy>
              <Arrow direction={cellar ? 'left' : 'diagonal'} size={18} color={C.brass} />
            </Pressable>
          )}
        </View>
      </At>
      <View
        pointerEvents="none"
        style={{
          position: 'absolute',
          top: 94,
          left: 58,
          right: 58,
          height: StyleSheet.hairlineWidth,
          backgroundColor: C.line,
        }}
      />
    </>
  );
}

export function SwipeMark() {
  return (
    <Svg width={45} height={12} viewBox="0 0 45 12">
      <Line x1="1" x2="44" y1="6" y2="6" stroke={C.brass} strokeWidth={0.8} />
      <Path d="m5 2-4 4 4 4m35-8 4 4-4 4" stroke={C.brass} strokeWidth={0.8} fill="none" />
    </Svg>
  );
}
