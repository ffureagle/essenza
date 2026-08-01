import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, Text, View } from 'react-native';

import { colors, fonts } from '../theme';
import type { BottleVariant } from '../types';

type Props = {
  color: string;
  accent: string;
  label: string;
  variant?: BottleVariant;
  size?: number;
};

export function BottleArt({ color, accent, label, variant = 'square', size = 150 }: Props) {
  const bottleWidth = variant === 'tall' ? size * 0.48 : variant === 'round' ? size * 0.68 : size * 0.66;
  const bottleHeight = variant === 'tall' ? size * 0.8 : variant === 'round' ? size * 0.66 : size * 0.7;
  const radius = variant === 'round' ? bottleWidth / 2.5 : variant === 'square' ? 10 : 5;

  return (
    <View style={[styles.stage, { width: size, height: size }]}>
      <View style={[styles.shadow, { width: bottleWidth * 0.9 }]} />
      <View style={[styles.cap, { width: bottleWidth * 0.46, borderColor: accent }]} />
      <LinearGradient
        colors={[accent, color, '#08090C']}
        locations={[0, 0.32, 1]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[
          styles.bottle,
          {
            width: bottleWidth,
            height: bottleHeight,
            borderRadius: radius,
            borderColor: `${accent}80`,
          },
        ]}
      >
        <View style={styles.glint} />
        <View style={[styles.label, { borderColor: `${accent}80` }]}>
          <Text numberOfLines={2} style={[styles.labelText, { color: accent }]}>
            {label}
          </Text>
        </View>
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  stage: {
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  shadow: {
    position: 'absolute',
    bottom: 0,
    height: 10,
    borderRadius: 99,
    backgroundColor: '#00000090',
    transform: [{ scaleX: 1.2 }],
  },
  cap: {
    height: 22,
    borderWidth: 1,
    borderBottomWidth: 0,
    borderTopLeftRadius: 4,
    borderTopRightRadius: 4,
    backgroundColor: '#17181D',
  },
  bottle: {
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  glint: {
    position: 'absolute',
    top: 8,
    left: 9,
    width: 5,
    height: '70%',
    borderRadius: 99,
    backgroundColor: '#FFFFFF25',
  },
  label: {
    width: '72%',
    minHeight: 38,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 5,
    paddingVertical: 6,
    borderWidth: 0.5,
    backgroundColor: `${colors.obsidian}B8`,
  },
  labelText: {
    fontFamily: fonts.serif,
    fontSize: 9,
    lineHeight: 11,
    textAlign: 'center',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
});
