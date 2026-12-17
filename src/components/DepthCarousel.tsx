import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Image, PanResponder, StyleSheet, View } from 'react-native';
import type { GestureResponderEvent, PanResponderGestureState } from 'react-native';
import Svg, { Defs, Ellipse, RadialGradient, Stop } from 'react-native-svg';
import { bottleSource, showcaseWines } from '../data/wines';
import { swipeTarget, visiblePositions, wrapIndex } from '../lib/carousel';
import { useCanvasScale, useReducedMotion, useStage } from './Primitives';
import { useMessages } from '../state/Locale';

export function useBottleCarousel(initialIndex: number, paused = false) {
  const [position] = useState(() => new Animated.Value(initialIndex));
  const [center, setCenter] = useState(initialIndex);
  const [activity, setActivity] = useState(0);
  const latest = useRef(initialIndex);
  const nearest = useRef(initialIndex);
  const target = useRef(initialIndex);
  const origin = useRef(initialIndex);
  const touchStart = useRef({ x: 0, y: 0 });
  const dragging = useRef(false);
  const scale = useCanvasScale();
  const reduced = useReducedMotion();
  const noteActivity = useCallback(() => setActivity((value) => value + 1), []);

  useEffect(() => {
    const id = position.addListener(({ value }) => {
      latest.current = value;
      const next = Math.round(value);
      if (next !== nearest.current) {
        nearest.current = next;
        setCenter(next);
      }
    });
    return () => {
      position.removeListener(id);
      position.stopAnimation();
    };
  }, [position]);

  const settle = useCallback(
    (destination: number) => {
      target.current = destination;
      position.stopAnimation();
      if (reduced) {
        position.setValue(destination);
        return;
      }
      Animated.spring(position, {
        toValue: destination,
        stiffness: 100,
        damping: 21,
        mass: 1,
        overshootClamping: true,
        restDisplacementThreshold: 0.001,
        restSpeedThreshold: 0.001,
        useNativeDriver: true,
      }).start();
    },
    [position, reduced],
  );

  const step = useCallback(
    (direction: number) => {
      noteActivity();
      settle(target.current + direction);
    },
    [noteActivity, settle],
  );
  const beginDrag = useCallback(
    (event: GestureResponderEvent) => {
      dragging.current = true;
      noteActivity();
      touchStart.current = { x: event.nativeEvent.pageX, y: event.nativeEvent.pageY };
      origin.current = latest.current;
      position.stopAnimation((value) => {
        origin.current = value;
      });
    },
    [noteActivity, position],
  );
  const moveDrag = useCallback(
    (event: GestureResponderEvent) => {
      const dx = event.nativeEvent.pageX - touchStart.current.x;
      if (!reduced)
        position.setValue(origin.current - Math.max(-1.05, Math.min(1.05, dx / (260 * scale))));
    },
    [position, reduced, scale],
  );
  const endDrag = useCallback(
    (event: GestureResponderEvent, g: PanResponderGestureState) => {
      dragging.current = false;
      noteActivity();
      // Page coordinates also handle coalesced pointer events with no intermediate moves.
      const dx = event.nativeEvent.pageX - touchStart.current.x;
      const dy = event.nativeEvent.pageY - touchStart.current.y;
      settle(
        Math.abs(dx) >= Math.abs(dy)
          ? swipeTarget(origin.current, dx / scale, g.vx / scale)
          : Math.round(origin.current),
      );
    },
    [noteActivity, scale, settle],
  );
  const cancelDrag = useCallback(() => {
    dragging.current = false;
    noteActivity();
    settle(Math.round(latest.current));
  }, [noteActivity, settle]);
  useEffect(() => {
    if (paused || reduced) return;
    let timer: ReturnType<typeof setTimeout>;
    let stopped = false;
    const arm = (delay: number) => {
      timer = setTimeout(() => {
        if (stopped) return;
        if (dragging.current) {
          arm(2800);
          return;
        }
        settle(target.current + 1);
        arm(5600 + Math.round(Math.random() * 2800));
      }, delay);
    };
    arm(2800);
    return () => {
      stopped = true;
      clearTimeout(timer);
    };
  }, [activity, paused, reduced, settle]);
  const gesture = useMemo(
    () =>
      // PanResponder only registers these handlers; refs are read later during touch events.
      // eslint-disable-next-line react-hooks/refs
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dx) > Math.abs(g.dy),
        onPanResponderGrant: beginDrag,
        onPanResponderMove: moveDrag,
        onPanResponderRelease: endDrag,
        onPanResponderTerminate: cancelDrag,
        onPanResponderTerminationRequest: () => false,
      }),
    [beginDrag, moveDrag, endDrag, cancelDrag],
  );

  return { position, center, step, gesture, index: wrapIndex(center, showcaseWines.length) };
}

type Carousel = ReturnType<typeof useBottleCarousel>;

export function DepthCarousel({ carousel, veil }: { carousel: Carousel; veil: Animated.Value }) {
  const { center, position, gesture, step, index } = carousel;
  const m = useMessages();
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
      <View
        pointerEvents="none"
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        style={StyleSheet.absoluteFill}
      >
        {visiblePositions(center).map((slot) => (
          <BottleLayer key={slot} slot={slot} position={position} veil={veil} />
        ))}
      </View>
      <View
        {...gesture.panHandlers}
        accessible
        accessibilityRole="adjustable"
        accessibilityLabel={m.carouselLabel}
        accessibilityHint={m.carouselHint}
        accessibilityValue={{
          min: 1,
          max: showcaseWines.length,
          now: index + 1,
          text: showcaseWines[index].name,
        }}
        accessibilityActions={[
          { name: 'increment', label: m.nextWine },
          { name: 'decrement', label: m.previousWine },
        ]}
        onAccessibilityAction={({ nativeEvent }) =>
          step(nativeEvent.actionName === 'increment' ? 1 : -1)
        }
        style={{ position: 'absolute', left: 0, right: 0, top: 104, bottom: 92 }}
      />
    </View>
  );
}

function BottleLayer({
  slot,
  position,
  veil,
}: {
  slot: number;
  position: Animated.Value;
  veil: Animated.Value;
}) {
  const wine = showcaseWines[wrapIndex(slot, showcaseWines.length)];
  const source = bottleSource(wine);
  const { extraX } = useStage();
  // This diagonal track is a virtual dolly through the bottles, not a row of cards.
  // Each visual property is derived from the same continuous depth coordinate.
  const range = [slot - 4, slot - 3, slot - 2, slot - 1, slot, slot + 1, slot + 2];
  const interpolate = (outputRange: number[]) =>
    position.interpolate({ inputRange: range, outputRange, extrapolate: 'clamp' });
  const focusRange = [
    slot - 4,
    slot - 3,
    slot - 2,
    slot - 1,
    slot - 0.55,
    slot,
    slot + 0.55,
    slot + 1,
    slot + 2,
  ];
  const sharpness = [0, 0, 0, 0, 0.18, 1, 0.18, 0, 0];
  const sharp = position.interpolate({
    inputRange: focusRange,
    outputRange: sharpness,
    extrapolate: 'clamp',
  });
  const soft = position.interpolate({
    inputRange: focusRange,
    outputRange: [0, 0, 0, 1, 0.82, 0, 0.82, 1, 0],
    extrapolate: 'clamp',
  });
  const distant = position.interpolate({
    inputRange: focusRange,
    outputRange: [1, 1, 1, 0, 0, 0, 0, 0, 1],
    extrapolate: 'clamp',
  });
  const veilInverse = veil.interpolate({ inputRange: [0, 1], outputRange: [1, 0] });
  const sharpOpacity = Animated.multiply(sharp, veilInverse);
  const softOpacity = Animated.add(soft, Animated.multiply(veil, sharp));
  return (
    <Animated.View
      style={{
        position: 'absolute',
        left: -650 / 3,
        top: 0,
        width: 1300 / 3,
        height: 650,
        opacity: interpolate([0, 0.2, 0.42, 0.72, 1, 0.34, 0]),
        transform: [
          {
            translateX: interpolate(
              [1120, 1045, 960, 850, 710, 480, -100].map((value) => value + extraX),
            ),
          },
          { translateY: interpolate([12, 20, 30, 57, 90, 160, 220]) },
          { perspective: 1400 },
          {
            rotateY: position.interpolate({
              inputRange: range,
              outputRange: ['12deg', '10deg', '8deg', '5deg', '-3deg', '-10deg', '-14deg'],
              extrapolate: 'clamp',
            }),
          },
          { scale: interpolate([0.28, 0.43, 0.6, 0.79, 1, 1.34, 1.68]) },
        ],
      }}
    >
      <Svg width={320} height={55} style={{ position: 'absolute', left: 57, top: 632 }}>
        <Defs>
          <RadialGradient id={`contact-${slot}`}>
            <Stop offset="0" stopColor="#000" stopOpacity="0.95" />
            <Stop offset="1" stopColor="#000" stopOpacity="0" />
          </RadialGradient>
        </Defs>
        <Ellipse cx={160} cy={27} rx={155} ry={24} fill={`url(#contact-${slot})`} />
      </Svg>
      <View
        style={{
          position: 'absolute',
          top: 636,
          height: 76,
          width: '100%',
          overflow: 'hidden',
          opacity: 0.12,
        }}
      >
        <Image
          source={source}
          blurRadius={12}
          resizeMode="contain"
          style={{ width: '100%', height: 650, transform: [{ scaleY: -1 }] }}
        />
      </View>
      <Animated.Image
        source={source}
        resizeMode="contain"
        blurRadius={32}
        fadeDuration={0}
        style={[StyleSheet.absoluteFill, { width: '100%', height: '100%', opacity: distant }]}
      />
      <Animated.Image
        source={source}
        resizeMode="contain"
        blurRadius={12}
        fadeDuration={0}
        style={[StyleSheet.absoluteFill, { width: '100%', height: '100%', opacity: softOpacity }]}
      />
      <Animated.Image
        source={source}
        resizeMode="contain"
        fadeDuration={0}
        style={[StyleSheet.absoluteFill, { width: '100%', height: '100%', opacity: sharpOpacity }]}
      />
    </Animated.View>
  );
}
