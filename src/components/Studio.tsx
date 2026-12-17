import { Image, StyleSheet, View } from 'react-native';
import Svg, { Defs, LinearGradient, RadialGradient, Rect, Stop } from 'react-native-svg';

export function Studio() {
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <Image
        source={require('../../assets/environment/walnut-studio.png')}
        style={{ width: '100%', height: '100%' }}
        resizeMode="cover"
      />
      <Svg
        width="100%"
        height="100%"
        viewBox="0 0 1194 834"
        preserveAspectRatio="none"
        style={StyleSheet.absoluteFill}
      >
        <Defs>
          <RadialGradient id="halo" cx="67%" cy="42%" rx="42%" ry="60%">
            <Stop offset="0" stopColor="#AD8A60" stopOpacity="0.15" />
            <Stop offset="1" stopColor="#AD8A60" stopOpacity="0" />
          </RadialGradient>
          <LinearGradient id="bottomShade" x1="0" x2="0" y1="0" y2="1">
            <Stop offset="0.7" stopColor="#080706" stopOpacity="0" />
            <Stop offset="1" stopColor="#080706" stopOpacity="0.7" />
          </LinearGradient>
        </Defs>
        <Rect width="1194" height="834" fill="url(#halo)" />
        <Rect width="1194" height="834" fill="url(#bottomShade)" />
      </Svg>
    </View>
  );
}

export function ForegroundShade() {
  return (
    <Svg
      pointerEvents="none"
      width="100%"
      height="100%"
      viewBox="0 0 1194 834"
      preserveAspectRatio="none"
      style={StyleSheet.absoluteFill}
    >
      <Defs>
        <LinearGradient id="leftShade" x1="0" x2="1" y1="0" y2="0">
          <Stop offset="0" stopColor="#080807" stopOpacity="0.98" />
          <Stop offset="0.27" stopColor="#080807" stopOpacity="0.92" />
          <Stop offset="0.43" stopColor="#080807" stopOpacity="0.45" />
          <Stop offset="0.56" stopColor="#080807" stopOpacity="0" />
        </LinearGradient>
      </Defs>
      <Rect width="1194" height="834" fill="url(#leftShade)" />
    </Svg>
  );
}
