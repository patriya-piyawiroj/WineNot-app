import { useEffect, useRef, useState } from 'react';
import type { ComponentRef } from 'react';
import { Animated, Easing, Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Defs, Ellipse, RadialGradient, Stop } from 'react-native-svg';
import { BlurTargetView } from 'expo-blur';
import { router, useLocalSearchParams } from 'expo-router';
import {
  At,
  Canvas,
  Copy,
  Header,
  C,
  fontSize,
  Arrow,
  ArrowButton,
  useReducedMotion,
} from '../components/Primitives';
import { Studio, ForegroundShade } from '../components/Studio';
import { DepthCarousel, useBottleCarousel } from '../components/DepthCarousel';
import { showcaseWines, price } from '../data/wines';
import { countryFlag } from '../data/flags';
import { PreferencePane } from '../components/PreferencePane';
import { useLocalizedWine, useMessages } from '../state/Locale';

export default function Home() {
  const { wine } = useLocalSearchParams<{ wine?: string }>();
  const initialIndex = Math.max(
    0,
    showcaseWines.findIndex((item) => item.id === wine),
  );
  return (
    <Canvas>
      <Showcase key={wine || 'collection'} initialIndex={initialIndex} showPreferences={!wine} />
    </Canvas>
  );
}

function Showcase({
  initialIndex,
  showPreferences,
}: {
  initialIndex: number;
  showPreferences: boolean;
}) {
  const [paneMounted, setPaneMounted] = useState(showPreferences);
  const [open] = useState(() => new Animated.Value(showPreferences ? 1 : 0));
  const intent = useRef<'open' | 'closed'>(showPreferences ? 'open' : 'closed');
  const blurTarget = useRef<ComponentRef<typeof View> | null>(null);
  const reducedMotion = useReducedMotion();
  const carousel = useBottleCarousel(initialIndex, paneMounted);
  const wine = showcaseWines[carousel.index];
  const copy = useLocalizedWine(wine);
  const m = useMessages();
  const textOpacity = carousel.position.interpolate({
    inputRange: [carousel.center - 0.5, carousel.center, carousel.center + 0.5],
    outputRange: [0.25, 1, 0.25],
    extrapolate: 'clamp',
  });
  const copyOpacity = Animated.multiply(
    textOpacity,
    open.interpolate({ inputRange: [0, 1], outputRange: [1, 0] }),
  );
  const shadeOpacity = open.interpolate({ inputRange: [0, 1], outputRange: [1, 0] });
  const dimOpacity = open.interpolate({ inputRange: [0, 1], outputRange: [0, 0.58] });
  const glow = useRef(new Animated.Value(reducedMotion ? 0.6 : 0)).current;
  useEffect(() => {
    if (reducedMotion) {
      glow.setValue(0.6);
      return;
    }
    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(glow, {
          toValue: 1,
          duration: 2200,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(glow, {
          toValue: 0,
          duration: 2200,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ]),
    );
    pulse.start();
    return () => pulse.stop();
  }, [glow, reducedMotion]);
  useEffect(() => {
    return () => open.stopAnimation();
  }, [open]);
  const runPane = (to: 0 | 1) => {
    intent.current = to === 1 ? 'open' : 'closed';
    if (to === 1) setPaneMounted(true);
    Animated.timing(open, {
      toValue: to,
      duration: reducedMotion ? 0 : to === 1 ? 640 : 480,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start(({ finished }) => {
      if (finished && intent.current === 'closed') setPaneMounted(false);
    });
  };
  return (
    <>
      <BlurTargetView ref={blurTarget} style={StyleSheet.absoluteFill}>
        <Studio />
        <DepthCarousel carousel={carousel} veil={open} />
        <Animated.View
          pointerEvents="none"
          style={[StyleSheet.absoluteFill, { opacity: shadeOpacity }]}
        >
          <ForegroundShade />
        </Animated.View>
        <Animated.View
          pointerEvents="none"
          style={[StyleSheet.absoluteFill, { backgroundColor: '#080706', opacity: dimOpacity }]}
        />
      </BlurTargetView>
      <At x={58} y={184} pointerEvents={paneMounted ? 'none' : 'box-none'}>
        <Animated.View
          style={{ opacity: open.interpolate({ inputRange: [0, 1], outputRange: [1, 0] }) }}
        >
          <Copy style={{ color: C.brass, fontSize: fontSize.caption, letterSpacing: 2.2 }}>
            {m.discover}
          </Copy>
        </Animated.View>
      </At>
      <At x={58} y={683} w={380} h={56} pinY="bottom" pointerEvents={paneMounted ? 'none' : 'auto'}>
        <Animated.View style={{ flex: 1, opacity: shadeOpacity }}>
          <Animated.View
            pointerEvents="none"
            style={{
              position: 'absolute',
              left: -28,
              top: -18,
              width: 436,
              height: 92,
              opacity: glow.interpolate({ inputRange: [0, 1], outputRange: [0.18, 0.42] }),
            }}
          >
            <Svg width={436} height={92} viewBox="0 0 436 92">
              <Defs>
                <RadialGradient id="recommendGlow" cx="50%" cy="50%" rx="50%" ry="50%">
                  <Stop offset="0%" stopColor="#F3E6CF" stopOpacity="0.4" />
                  <Stop offset="46%" stopColor="#C6A679" stopOpacity="0.16" />
                  <Stop offset="100%" stopColor="#C6A679" stopOpacity="0" />
                </RadialGradient>
              </Defs>
              <Ellipse cx="218" cy="46" rx="218" ry="46" fill="url(#recommendGlow)" />
            </Svg>
          </Animated.View>
          <Pressable
            onPress={() => runPane(1)}
            accessibilityRole="button"
            accessibilityLabel={m.recommendMe}
            style={({ pressed }) => ({
              flex: 1,
              paddingHorizontal: 22,
              borderRadius: 28,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 12,
              borderWidth: 1,
              borderColor: '#DDC8A650',
              backgroundColor: pressed ? '#C6A67940' : '#C6A67916',
            })}
          >
            <Copy
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.72}
              style={{ flex: 1, fontSize: fontSize.body, color: '#E6D4B9' }}
            >
              {m.recommendMe}
            </Copy>
            <Arrow size={22} color={C.brass} />
          </Pressable>
        </Animated.View>
      </At>
      <At x={58} y={232} w={380} pointerEvents="none">
        <Animated.View
          style={{
            opacity: copyOpacity,
            transform: [
              { translateY: open.interpolate({ inputRange: [0, 1], outputRange: [0, 16] }) },
            ],
          }}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Text accessibilityLabel={wine.country} style={{ fontSize: 24, lineHeight: 30 }}>
              {countryFlag(wine.country)}
            </Text>
            <Copy style={{ color: '#B9AC99', letterSpacing: 1.8, fontSize: fontSize.caption }}>
              {copy.place}
            </Copy>
          </View>
          <Copy
            accessibilityRole="header"
            style={{ fontSize: fontSize.hero, letterSpacing: -4.2, lineHeight: 120, marginTop: 4 }}
          >
            {wine.name}
          </Copy>
          <Copy style={{ fontSize: fontSize.section, color: '#D3C8B7', marginTop: 4 }}>
            {copy.grape}
          </Copy>
          <Copy
            numberOfLines={4}
            style={{
              color: C.muted,
              fontSize: fontSize.label,
              lineHeight: 34,
              width: 360,
              marginTop: 10,
            }}
          >
            {copy.description}
          </Copy>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 17, marginTop: 14 }}>
            <Copy style={{ fontSize: fontSize.caption, color: '#D0C4B3', letterSpacing: 1.2 }}>
              {wine.vintage}
            </Copy>
            <View style={{ width: 20, height: 1, backgroundColor: '#75624B' }} />
            <Copy style={{ fontSize: fontSize.caption, color: '#D0C4B3', letterSpacing: 1.2 }}>
              {copy.typeLabel}
            </Copy>
          </View>
          <Copy style={{ fontSize: fontSize.price, letterSpacing: -0.6, marginTop: 10 }}>
            {price(wine.price)}
            <Copy style={{ fontSize: fontSize.caption, color: '#93897B', letterSpacing: 0 }}>
              {' '}
              {m.per750}
            </Copy>
          </Copy>
        </Animated.View>
      </At>
      <At x={877} y={761} w={90} h={54} pinX="right" pinY="bottom" pointerEvents="none">
        <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 12 }}>
          <Copy style={{ fontSize: fontSize.numeral, color: C.ivory }}>
            {String(carousel.index + 1).padStart(2, '0')}
          </Copy>
          <Copy style={{ color: '#8A7C6A', fontSize: fontSize.caption }}>
            / {String(showcaseWines.length).padStart(2, '0')}
          </Copy>
        </View>
      </At>
      <At x={1006} y={749} w={130} h={54} pinX="right" pinY="bottom">
        <View style={{ flexDirection: 'row', gap: 14 }}>
          <ArrowButton direction="left" label={m.previousWine} onPress={() => carousel.step(-1)} />
          <ArrowButton direction="right" label={m.nextWine} onPress={() => carousel.step(1)} />
        </View>
      </At>
      {paneMounted && (
        <PreferencePane
          progress={open}
          blurTarget={blurTarget}
          onClose={() => runPane(0)}
          onRecommend={() => router.push('/recommendations')}
        />
      )}
      <Header wineListBelow onNavigate={() => router.push('/cellar')} />
    </>
  );
}
