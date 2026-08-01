import { useState } from 'react';
import { LinearGradient } from 'expo-linear-gradient';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AmbientBackdrop } from '../components/AmbientBackdrop';
import { PerfumeImage } from '../components/PerfumeImage';
import { ScoreSlider } from '../components/ScoreSlider';
import { colors, fonts, premiumShadow } from '../theme';
import type { DupePerfume, OriginalPerfume, RatingValues } from '../types';

type Props = {
  original: OriginalPerfume;
  dupe: DupePerfume;
  initialValue?: RatingValues;
  onBack: () => void;
  onSave: (values: RatingValues) => Promise<void> | void;
};

const defaultRating: RatingValues = {
  similarity: 75,
  longevity: 7,
  sillage: 7,
  value: 7,
};

const scoreItems: Array<{
  key: keyof RatingValues;
  label: string;
  shortLabel: string;
  hint: string;
  min: number;
  max: number;
  suffix?: string;
}> = [
  {
    key: 'similarity',
    label: 'Orijinaline benzerlik',
    shortLabel: 'BENZERLİK',
    hint: 'Koku karakteri ve gelişimi ne kadar yakın?',
    min: 0,
    max: 100,
    suffix: '%',
  },
  {
    key: 'longevity',
    label: 'Kalıcılık',
    shortLabel: 'KALICILIK',
    hint: 'Teninde veya kıyafetinde ne kadar süre kaldı?',
    min: 1,
    max: 10,
  },
  {
    key: 'sillage',
    label: 'Yayılım / Silaj',
    shortLabel: 'SİLAJ',
    hint: 'Çevrende ne kadar belirgin bir iz bıraktı?',
    min: 1,
    max: 10,
  },
  {
    key: 'value',
    label: 'Fiyat / Performans',
    shortLabel: 'FİYAT / PERFORMANS',
    hint: 'Ödediğin bedele karşılık sunduğu deneyim',
    min: 1,
    max: 10,
  },
];

function scoreText(value: number, key: keyof RatingValues, hasVotes = true) {
  if (!hasVotes) return '—';
  if (key === 'similarity') return `${Math.round(value)}%`;
  return value.toFixed(1).replace('.', ',');
}

function ScoreOverview({
  values,
  hasVotes = true,
}: {
  values: RatingValues;
  hasVotes?: boolean;
}) {
  return (
    <View style={styles.scoreGrid}>
      {scoreItems.map((item) => (
        <View key={item.key} style={styles.scoreCell}>
          <Text style={styles.scoreValue}>{scoreText(values[item.key], item.key, hasVotes)}</Text>
          <Text style={styles.scoreLabel}>{item.shortLabel}</Text>
        </View>
      ))}
    </View>
  );
}

export function RatingScreen({ original, dupe, initialValue, onBack, onSave }: Props) {
  const hasExistingRating = Boolean(initialValue);
  const [isEditing, setIsEditing] = useState(!hasExistingRating);
  const [isSaving, setIsSaving] = useState(false);
  const [rating, setRating] = useState<RatingValues>(initialValue ?? defaultRating);

  const setValue = (key: keyof RatingValues, value: number) =>
    setRating((current) => ({ ...current, [key]: value }));

  const save = async () => {
    setIsSaving(true);
    try {
      await onSave(rating);
    } finally {
      setIsSaving(false);
    }
  };

  const cancelEditing = () => {
    if (initialValue) setRating(initialValue);
    setIsEditing(false);
  };

  return (
    <SafeAreaView edges={['top', 'bottom']} style={styles.safeArea}>
      <AmbientBackdrop intensity="rich" />
      <View style={styles.topbar}>
        <Pressable accessibilityLabel="Geri dön" hitSlop={12} onPress={onBack} style={styles.backButton}>
          <Text style={styles.backIcon}>‹</Text>
        </Pressable>
        <Text style={styles.topTitle}>{isEditing ? 'DENEYİMİNİ PUANLA' : 'PUAN DETAYI'}</Text>
        <View style={styles.topSpacer} />
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.productRow}>
          <LinearGradient
            colors={['#D7C3A00D', '#16171C', '#111216']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={StyleSheet.absoluteFill}
          />
          <PerfumeImage
            imageUrl={dupe.imageUrl}
            color={dupe.bottleColor}
            accent={dupe.accentColor}
            label={dupe.name}
            variant={dupe.bottleVariant}
            size={105}
          />
          <View style={styles.productCopy}>
            <Text style={styles.brand}>{dupe.brand}</Text>
            <Text style={styles.name}>{dupe.name}</Text>
            <Text style={styles.comparison}>Referans: {original.brand} {original.name}</Text>
          </View>
        </View>

        <View style={styles.intro}>
          <Text style={styles.eyebrow}>
            {dupe.ratingCount > 0 ? `${dupe.ratingCount} TOPLULUK DENEYİMİ` : 'İLK DENEYİMİ SEN PAYLAŞ'}
          </Text>
          <Text style={styles.title}>
            {isEditing ? 'Sende nasıl bir iz bıraktı?' : 'Puanlar tek bakışta.'}
          </Text>
          <Text style={styles.subtitle}>
            {isEditing
              ? 'Kendi deneyimini dört kriter üzerinden paylaş.'
              : 'Topluluk ortalamasını ve kendi kayıtlı puanını karşılaştır.'}
          </Text>
        </View>

        <View style={styles.overviewCard}>
          <View style={styles.cardHeader}>
            <View>
              <Text style={styles.cardEyebrow}>TOPLULUK ORTALAMASI</Text>
              <Text style={styles.cardTitle}>İnsanlar ne düşünüyor?</Text>
            </View>
            <View style={styles.votePill}>
              <Text style={styles.voteCount}>{dupe.ratingCount}</Text>
              <Text style={styles.voteLabel}>OY</Text>
            </View>
          </View>
          <ScoreOverview values={dupe.scores} hasVotes={dupe.ratingCount > 0} />
        </View>

        {!isEditing && initialValue ? (
          <>
            <View style={styles.yourScoreCard}>
              <Text style={styles.cardEyebrow}>SENİN PUANIN</Text>
              <Text style={styles.cardTitle}>Kayıtlı deneyimin</Text>
              <ScoreOverview values={initialValue} />
            </View>

            <Pressable
              accessibilityRole="button"
              onPress={() => setIsEditing(true)}
              style={({ pressed }) => [styles.editButton, pressed && styles.secondaryPressed]}
            >
              <Text style={styles.editIcon}>✦</Text>
              <Text style={styles.editText}>PUANIMI DÜZENLE</Text>
            </Pressable>
            <Text style={styles.privacy}>Puanın yalnızca sen düzenleme butonuna bastığında değiştirilebilir.</Text>
          </>
        ) : (
          <>
            <View style={styles.sliders}>
              {scoreItems.map((item) => (
                <ScoreSlider
                  key={item.key}
                  label={item.label}
                  hint={item.hint}
                  value={rating[item.key]}
                  min={item.min}
                  max={item.max}
                  suffix={item.suffix}
                  onChange={(value) => setValue(item.key, value)}
                />
              ))}
            </View>

            <Pressable
              accessibilityRole="button"
              disabled={isSaving}
              onPress={save}
              style={({ pressed }) => [styles.saveButton, pressed && styles.savePressed, isSaving && styles.disabled]}
            >
              <LinearGradient
                colors={['#E2D0B0', '#CDB58D']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={StyleSheet.absoluteFill}
              />
              {isSaving ? (
                <ActivityIndicator color={colors.obsidian} />
              ) : (
                <>
                  <Text style={styles.saveText}>{hasExistingRating ? 'DEĞİŞİKLİKLERİ KAYDET' : 'OYUMU KAYDET'}</Text>
                  <Text style={styles.saveArrow}>→</Text>
                </>
              )}
            </Pressable>

            {hasExistingRating && (
              <Pressable disabled={isSaving} onPress={cancelEditing} style={styles.cancelButton}>
                <Text style={styles.cancelText}>VAZGEÇ</Text>
              </Pressable>
            )}
            <Text style={styles.privacy}>Oyun topluluk ortalamasına anonim olarak eklenir.</Text>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.obsidian, overflow: 'hidden' },
  topbar: {
    height: 58,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    borderBottomWidth: 1,
    borderBottomColor: colors.lineSoft,
  },
  backButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.lineSoft,
    borderRadius: 20,
  },
  backIcon: { marginTop: -4, color: colors.text, fontFamily: fonts.serif, fontSize: 34 },
  topTitle: { color: colors.textMuted, fontFamily: fonts.sansMedium, fontSize: 8, letterSpacing: 2 },
  topSpacer: { width: 40 },
  content: { paddingHorizontal: 18, paddingBottom: 35 },
  productRow: {
    ...premiumShadow,
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.lineSoft,
    borderRadius: 22,
    backgroundColor: colors.surface,
    overflow: 'hidden',
  },
  productCopy: { flex: 1, marginLeft: 14 },
  brand: { color: colors.champagneSoft, fontFamily: fonts.sansMedium, fontSize: 8, letterSpacing: 1.5 },
  name: { marginTop: 5, color: colors.text, fontFamily: fonts.serif, fontSize: 21, lineHeight: 25 },
  comparison: { marginTop: 8, color: colors.textMuted, fontFamily: fonts.sans, fontSize: 9, lineHeight: 14 },
  intro: { paddingTop: 34, paddingBottom: 20 },
  eyebrow: { color: colors.champagne, fontFamily: fonts.sansMedium, fontSize: 8, letterSpacing: 2 },
  title: {
    maxWidth: 330,
    marginTop: 11,
    color: colors.text,
    fontFamily: fonts.serif,
    fontSize: 37,
    lineHeight: 41,
    letterSpacing: -0.7,
  },
  subtitle: { maxWidth: 320, marginTop: 12, color: colors.silver, fontFamily: fonts.sans, fontSize: 12, lineHeight: 18 },
  overviewCard: {
    ...premiumShadow,
    padding: 18,
    borderWidth: 1,
    borderColor: '#D7C3A02E',
    borderRadius: 22,
    backgroundColor: '#141419F2',
  },
  yourScoreCard: {
    marginTop: 14,
    padding: 18,
    borderWidth: 1,
    borderColor: colors.lineSoft,
    borderRadius: 22,
    backgroundColor: '#101115E8',
  },
  cardHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  cardEyebrow: { color: colors.champagne, fontFamily: fonts.sansMedium, fontSize: 7, letterSpacing: 1.7 },
  cardTitle: { marginTop: 6, color: colors.text, fontFamily: fonts.serif, fontSize: 20 },
  votePill: {
    minWidth: 48,
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: colors.lineSoft,
    borderRadius: 14,
    backgroundColor: '#FFFFFF05',
  },
  voteCount: { color: colors.text, fontFamily: fonts.serif, fontSize: 18 },
  voteLabel: { marginTop: 1, color: colors.textMuted, fontFamily: fonts.sansMedium, fontSize: 6, letterSpacing: 1.2 },
  scoreGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', marginTop: 17 },
  scoreCell: {
    width: '48.5%',
    minHeight: 78,
    justifyContent: 'center',
    marginBottom: 8,
    paddingHorizontal: 13,
    borderWidth: 1,
    borderColor: colors.lineSoft,
    borderRadius: 15,
    backgroundColor: '#FFFFFF04',
  },
  scoreValue: { color: colors.champagne, fontFamily: fonts.serif, fontSize: 26, lineHeight: 29 },
  scoreLabel: { marginTop: 5, color: colors.textMuted, fontFamily: fonts.sansMedium, fontSize: 7, letterSpacing: 1 },
  sliders: {
    ...premiumShadow,
    marginTop: 16,
    paddingHorizontal: 17,
    borderWidth: 1,
    borderColor: colors.lineSoft,
    borderRadius: 22,
    backgroundColor: '#121318EC',
    overflow: 'hidden',
  },
  saveButton: {
    ...premiumShadow,
    height: 58,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 24,
    borderRadius: 17,
    backgroundColor: colors.champagne,
    overflow: 'hidden',
  },
  savePressed: { opacity: 0.82, transform: [{ scale: 0.99 }] },
  disabled: { opacity: 0.68 },
  saveText: { color: colors.obsidian, fontFamily: fonts.sansMedium, fontSize: 10, letterSpacing: 1.45 },
  saveArrow: { position: 'absolute', right: 20, color: colors.obsidian, fontFamily: fonts.sans, fontSize: 20 },
  editButton: {
    height: 56,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 20,
    borderWidth: 1,
    borderColor: '#D7C3A070',
    borderRadius: 17,
    backgroundColor: '#D7C3A00A',
  },
  secondaryPressed: { opacity: 0.72, transform: [{ scale: 0.99 }] },
  editIcon: { marginRight: 9, color: colors.champagne, fontFamily: fonts.serif, fontSize: 14 },
  editText: { color: colors.champagne, fontFamily: fonts.sansMedium, fontSize: 10, letterSpacing: 1.5 },
  cancelButton: { alignItems: 'center', justifyContent: 'center', paddingVertical: 17 },
  cancelText: { color: colors.silver, fontFamily: fonts.sansMedium, fontSize: 9, letterSpacing: 1.4 },
  privacy: { marginTop: 12, color: colors.textMuted, fontFamily: fonts.sans, fontSize: 9, lineHeight: 14, textAlign: 'center' },
});
