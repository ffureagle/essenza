import { useState } from 'react';
import type { AccessibilityActionEvent, GestureResponderEvent } from 'react-native';
import { StyleSheet, Text, View } from 'react-native';

import { colors, fonts } from '../theme';

type Props = {
  label: string;
  hint: string;
  value: number;
  min: number;
  max: number;
  suffix?: string;
  onChange: (value: number) => void;
};

export function ScoreSlider({ label, hint, value, min, max, suffix = '', onChange }: Props) {
  const [trackWidth, setTrackWidth] = useState(1);
  const progress = (value - min) / (max - min);

  const updateFromTouch = (event: GestureResponderEvent) => {
    const ratio = Math.max(0, Math.min(1, event.nativeEvent.locationX / trackWidth));
    onChange(Math.round(min + ratio * (max - min)));
  };

  const onAccessibilityAction = (event: AccessibilityActionEvent) => {
    if (event.nativeEvent.actionName === 'increment') onChange(Math.min(max, value + 1));
    if (event.nativeEvent.actionName === 'decrement') onChange(Math.max(min, value - 1));
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.copy}>
          <Text style={styles.label}>{label}</Text>
          <Text style={styles.hint}>{hint}</Text>
        </View>
        <View style={styles.valueWrap}>
          <Text style={styles.value}>{value}</Text>
          <Text style={styles.suffix}>{suffix}</Text>
        </View>
      </View>
      <View
        accessible
        accessibilityRole="adjustable"
        accessibilityLabel={label}
        accessibilityValue={{ min, max, now: value, text: `${value}${suffix}` }}
        accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
        onAccessibilityAction={onAccessibilityAction}
        onLayout={(event) => setTrackWidth(event.nativeEvent.layout.width)}
        onStartShouldSetResponder={() => true}
        onMoveShouldSetResponder={() => true}
        onResponderGrant={updateFromTouch}
        onResponderMove={updateFromTouch}
        style={styles.touchTrack}
      >
        <View style={styles.track} />
        <View style={[styles.fill, { width: `${progress * 100}%` }]} />
        <View style={[styles.thumb, { left: `${progress * 100}%` }]} />
      </View>
      <View style={styles.rangeRow}>
        <Text style={styles.range}>{min}{suffix}</Text>
        <Text style={styles.range}>{max}{suffix}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingVertical: 19,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  copy: {
    flex: 1,
    paddingRight: 16,
  },
  label: {
    color: colors.text,
    fontFamily: fonts.sansMedium,
    fontSize: 14,
  },
  hint: {
    marginTop: 3,
    color: colors.textMuted,
    fontFamily: fonts.sans,
    fontSize: 11,
    lineHeight: 16,
  },
  valueWrap: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  value: {
    color: colors.champagne,
    fontFamily: fonts.serif,
    fontSize: 30,
    lineHeight: 32,
  },
  suffix: {
    marginTop: 3,
    color: colors.champagneSoft,
    fontFamily: fonts.sans,
    fontSize: 10,
  },
  touchTrack: {
    height: 38,
    justifyContent: 'center',
    marginTop: 8,
  },
  track: {
    height: 2,
    backgroundColor: colors.line,
  },
  fill: {
    position: 'absolute',
    left: 0,
    height: 2,
    backgroundColor: colors.champagne,
  },
  thumb: {
    position: 'absolute',
    width: 18,
    height: 18,
    marginLeft: -9,
    borderWidth: 5,
    borderColor: colors.surfaceRaised,
    borderRadius: 10,
    backgroundColor: colors.champagne,
  },
  rangeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: -6,
  },
  range: {
    color: colors.textMuted,
    fontFamily: fonts.sans,
    fontSize: 9,
  },
});
