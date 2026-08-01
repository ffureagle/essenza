import { useState } from 'react';
import { Image, StyleSheet, View } from 'react-native';

import type { BottleVariant } from '../types';
import { BottleArt } from './BottleArt';

type Props = {
  imageUrl?: string;
  label: string;
  color?: string;
  accent?: string;
  variant?: BottleVariant;
  size?: number;
};

export function PerfumeImage({
  imageUrl,
  label,
  color = '#26272D',
  accent = '#D8BD89',
  variant = 'square',
  size = 150,
}: Props) {
  const [failed, setFailed] = useState(false);

  if (!imageUrl || failed) {
    return <BottleArt color={color} accent={accent} label={label} variant={variant} size={size} />;
  }

  return (
    <View style={{ width: size, height: size }}>
      <Image
        accessibilityLabel={`${label} ürün görseli`}
        source={{ uri: imageUrl }}
        resizeMode="contain"
        onError={() => setFailed(true)}
        style={styles.image}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  image: { width: '100%', height: '100%' },
});
