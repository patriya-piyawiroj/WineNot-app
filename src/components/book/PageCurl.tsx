import {
  forwardRef,
  useCallback,
  useId,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
} from 'react';
import type { ComponentRef, ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { cornerPoint, peelLayout } from './curl';
import type { Corner, Placed, Point, TransformStep } from './curl';

export const bookPaper = '#F7F5F2';

export type PageCurlHandle = {
  setFinger: (finger: Point) => void;
};

type CurlNode = ComponentRef<typeof View>;

/**
 * Two opaque faces of one sheet. Content and paper share the same clip and
 * transform on every platform; only those views move during the animation.
 */
export const PageCurl = forwardRef<
  PageCurlHandle,
  {
    originX: number;
    width: number;
    height: number;
    corner: Corner;
    renderFront: () => ReactNode;
    renderBack: () => ReactNode;
  }
>(function PageCurl({ originX, width, height, corner, renderFront, renderBack }, ref) {
  const flatClip = useRef<CurlNode>(null);
  const flatPage = useRef<CurlNode>(null);
  const cast = useRef<CurlNode>(null);
  const flapClip = useRef<CurlNode>(null);
  const flapPage = useRef<CurlNode>(null);
  const fold = useRef<CurlNode>(null);
  const finger = useRef(cornerPoint(corner, width, height));

  const apply = useCallback(
    (next: Point) => {
      const layout = peelLayout(width, height, corner, next);
      paint(flatClip.current, layout.flatClip, originX);
      paint(flatPage.current, layout.flatPage, 0, bookPaper);
      paint(cast.current, layout.cast, originX);
      paint(flapClip.current, layout.flapClip, originX);
      paint(flapPage.current, layout.flapPaper, 0, bookPaper);
      paint(fold.current, layout.fold, originX);
    },
    [corner, height, originX, width],
  );

  useImperativeHandle(
    ref,
    () => ({
      setFinger(next) {
        finger.current = next;
        apply(next);
      },
    }),
    [apply],
  );

  useLayoutEffect(() => {
    apply(finger.current);
  }, [apply]);

  return (
    <View
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      testID="page-turn"
      style={[StyleSheet.absoluteFill, styles.bounds]}
    >
      <View
        ref={flatClip}
        collapsable={false}
        testID="page-turn-front"
        style={[styles.clip, { left: originX, width, height }]}
      >
        <View ref={flatPage} collapsable={false} style={[styles.page, { width, height }]}>
          {renderFront()}
        </View>
      </View>
      <View ref={cast} collapsable={false} style={styles.shade}>
        <CreaseShade />
      </View>
      <View
        ref={flapClip}
        collapsable={false}
        testID="page-turn-back"
        style={[styles.clip, styles.hidden]}
      >
        <View ref={flapPage} collapsable={false} style={[styles.page, { width, height }]}>
          {/* Reflection folds the sheet; reversing the back's local X axis
              makes its printing readable when it lands on the opposite page. */}
          <View style={[StyleSheet.absoluteFill, styles.reverse]}>{renderBack()}</View>
        </View>
      </View>
      <View ref={fold} collapsable={false} style={styles.shade}>
        <CreaseShade folded />
      </View>
    </View>
  );
});

function CreaseShade({ folded = false }: { folded?: boolean }) {
  const id = useId().replace(/:/g, '');
  const stops: [string, string, number][] = folded
    ? [
        ['0', '#FFFFFF', 0],
        ['0.25', '#FFFFFF', 0.32],
        ['0.7', '#8A7862', 0.08],
        ['1', '#3A2D20', 0.2],
      ]
    : [
        ['0', '#24180E', 0.25],
        ['0.2', '#24180E', 0.13],
        ['0.65', '#24180E', 0.035],
        ['1', '#24180E', 0],
      ];
  return (
    <Svg width="100%" height="100%" preserveAspectRatio="none">
      <Defs>
        <LinearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          {stops.map(([offset, color, opacity]) => (
            <Stop key={offset} offset={offset} stopColor={color} stopOpacity={opacity} />
          ))}
        </LinearGradient>
      </Defs>
      <Rect width="100%" height="100%" fill={`url(#${id})`} />
    </Svg>
  );
}

function paint(
  node: CurlNode | null,
  placed: Placed,
  shiftX: number,
  backgroundColor = 'transparent',
) {
  setViewStyle(node, { ...placedStyle(placed, shiftX), backgroundColor });
}

function setViewStyle(node: CurlNode | null, style: ReturnType<typeof placedStyle>) {
  if (!node) return;
  const host = node as {
    setNativeProps?: (props: { style: object }) => void;
    style?: CSSStyleDeclaration;
  };
  const dom = host.style;
  if (dom && typeof dom.setProperty === 'function') {
    dom.setProperty('position', 'absolute');
    dom.setProperty('left', `${style.left}px`);
    dom.setProperty('top', `${style.top}px`);
    dom.setProperty('width', `${style.width}px`);
    dom.setProperty('height', `${style.height}px`);
    dom.setProperty('opacity', String(style.opacity));
    dom.setProperty('overflow', 'hidden');
    dom.setProperty('transform-origin', 'center');
    dom.setProperty('background-color', style.backgroundColor);
    dom.setProperty('transform', toCss(style.transform));
    return;
  }
  host.setNativeProps?.({ style });
}

function toCss(steps: ReturnType<typeof stepStyle>[]) {
  return steps
    .map((step) => {
      if ('translateX' in step && step.translateX != null)
        return `translateX(${step.translateX}px)`;
      if ('translateY' in step && step.translateY != null)
        return `translateY(${step.translateY}px)`;
      if ('rotate' in step && step.rotate != null) {
        return String(step.rotate).startsWith('rotate')
          ? String(step.rotate)
          : `rotate(${step.rotate})`;
      }
      if ('scaleX' in step && step.scaleX != null) return `scaleX(${step.scaleX})`;
      if ('scaleY' in step && step.scaleY != null) return `scaleY(${step.scaleY})`;
      return '';
    })
    .filter(Boolean)
    .join(' ');
}

function placedStyle(placed: Placed, shiftX: number) {
  return {
    position: 'absolute' as const,
    left: placed.left + shiftX,
    top: placed.top,
    width: placed.width,
    height: placed.height,
    opacity: placed.opacity,
    overflow: 'hidden' as const,
    backgroundColor: 'transparent',
    transform: placed.transform.map(stepStyle),
  };
}

function stepStyle(step: TransformStep) {
  if ('rotate' in step) return { rotate: `${step.rotate}deg` };
  return step;
}

const styles = StyleSheet.create({
  bounds: { overflow: 'hidden' },
  clip: { position: 'absolute', overflow: 'hidden' },
  page: { position: 'absolute', overflow: 'hidden', backgroundColor: bookPaper },
  reverse: { backgroundColor: bookPaper, transform: [{ scaleX: -1 }] },
  hidden: { opacity: 0 },
  shade: { position: 'absolute', opacity: 0 },
});
