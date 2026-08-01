import { Pressable, StyleSheet, Text, View } from 'react-native';

import { PerfumeImage } from './PerfumeImage';
import { colors, fonts, premiumShadow } from '../theme';
import type { DupePerfume, RatingValues } from '../types';

type Props = {
  dupe: DupePerfume;
  userRating?: RatingValues;
  rank: number;
  onPress: () => void;
};

function blendedScore(base: number, count: number, user?: number) {
  if (user === undefined) return base;
  return (base * count + user) / (count + 1);
}

export function DupeCard({ dupe, userRating, rank, onPress }: Props) {
  const similarity = Math.round(
    blendedScore(dupe.scores.similarity, dupe.ratingCount, userRating?.similarity),
  );
  const ratingCount = dupe.ratingCount + (userRating ? 1 : 0);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${dupe.brand} ${dupe.name}, yüzde ${similarity} benzerlik. Puanla.`}
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
    >
      <View style={styles.rankWrap}>
        <Text style={styles.rank}>0{rank}</Text>
      </View>
      <PerfumeImage
        imageUrl={dupe.imageUrl}
        color={dupe.bottleColor}
        accent={dupe.accentColor}
        label={dupe.name}
        variant={dupe.bottleVariant}
        size={80}
      />
      <View style={styles.content}>
        <Text style={styles.brand}>{dupe.brand}</Text>
        <Text numberOfLines={2} style={styles.name}>
          {dupe.name}
        </Text>
        <View style={styles.metaRow}>
          <Text style={styles.price}>{dupe.price}</Text>
          <View style={styles.dot} />
          <Text style={styles.votes}>{ratingCount} oy</Text>
        </View>
        {userRating && <Text style={styles.yourVote}>Oyun kaydedildi</Text>}
      </View>
      <View style={styles.scoreWrap}>
        <Text style={styles.score}>{similarity}</Text>
        <Text style={styles.percent}>%</Text>
        <Text style={styles.scoreLabel}>BENZERLİK</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    ...premiumShadow,
    minHeight: 126,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: colors.lineSoft,
    borderRadius: 22,
    backgroundColor: '#121318EC',
  },
  cardPressed: {
    opacity: 0.78,
    transform: [{ scale: 0.99 }],
  },
  rankWrap: {
    alignSelf: 'flex-start',
    width: 24,
  },
  rank: {
    color: colors.champagneSoft,
    fontFamily: fonts.sansMedium,
    fontSize: 10,
    letterSpacing: 1,
  },
  content: {
    flex: 1,
    minWidth: 0,
    marginLeft: 8,
  },
  brand: {
    color: colors.silver,
    fontFamily: fonts.sansMedium,
    fontSize: 9,
    letterSpacing: 1.4,
  },
  name: {
    marginTop: 4,
    color: colors.text,
    fontFamily: fonts.serif,
    fontSize: 17,
    lineHeight: 21,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
  },
  price: {
    color: colors.champagne,
    fontFamily: fonts.sansMedium,
    fontSize: 11,
  },
  dot: {
    width: 3,
    height: 3,
    marginHorizontal: 7,
    borderRadius: 2,
    backgroundColor: colors.textMuted,
  },
  votes: {
    color: colors.textMuted,
    fontFamily: fonts.sans,
    fontSize: 10,
  },
  yourVote: {
    marginTop: 6,
    color: colors.success,
    fontFamily: fonts.sansMedium,
    fontSize: 9,
    letterSpacing: 0.5,
  },
  scoreWrap: {
    width: 60,
    alignItems: 'center',
    marginLeft: 5,
  },
  score: {
    color: colors.champagne,
    fontFamily: fonts.serif,
    fontSize: 29,
    lineHeight: 32,
  },
  percent: {
    position: 'absolute',
    top: 3,
    right: 2,
    color: colors.champagneSoft,
    fontFamily: fonts.sans,
    fontSize: 9,
  },
  scoreLabel: {
    marginTop: 3,
    color: colors.textMuted,
    fontFamily: fonts.sansMedium,
    fontSize: 7,
    letterSpacing: 1,
  },
});
