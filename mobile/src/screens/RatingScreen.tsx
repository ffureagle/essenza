import { useState } from 'react';
import { LinearGradient } from 'expo-linear-gradient';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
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
  onSave: (values: RatingValues) => void;
};

const defaultRating: RatingValues = {
  similarity: 75,
  longevity: 7,
  sillage: 7,
  value: 7,
};

export function RatingScreen({ original, dupe, initialValue, onBack, onSave }: Props) {
  const [rating, setRating] = useState<RatingValues>(initialValue ?? defaultRating);
  const setValue = (key: keyof RatingValues, value: number) =>
    setRating((current) => ({ ...current, [key]: value }));

  return (
    <SafeAreaView edges={['top', 'bottom']} style={styles.safeArea}>
      <AmbientBackdrop intensity="rich" />
      <View style={styles.topbar}>
        <Pressable accessibilityLabel="Geri dön" hitSlop={12} onPress={onBack} style={styles.backButton}>
          <Text style={styles.backIcon}>‹</Text>
        </Pressable>
        <Text style={styles.topTitle}>DENEYİMİNİ PUANLA</Text>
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
          <Text style={styles.eyebrow}>DÖRT KRİTER • TEK DENEYİM</Text>
          <Text style={styles.title}>Sende nasıl{`\n`}bir iz bıraktı?</Text>
          <Text style={styles.subtitle}>
            Değerleri kaydırarak seç. Oyunu daha sonra yeniden düzenleyebilirsin.
          </Text>
        </View>

        <View style={styles.sliders}>
          <ScoreSlider
            label="Orijinaline benzerlik"
            hint="Koku karakteri ve gelişimi ne kadar yakın?"
            value={rating.similarity}
            min={0}
            max={100}
            suffix="%"
            onChange={(value) => setValue('similarity', value)}
          />
          <ScoreSlider
            label="Kalıcılık"
            hint="Teninde veya kıyafetinde ne kadar süre kaldı?"
            value={rating.longevity}
            min={1}
            max={10}
            onChange={(value) => setValue('longevity', value)}
          />
          <ScoreSlider
            label="Yayılım / Silaj"
            hint="Çevrende ne kadar belirgin bir iz bıraktı?"
            value={rating.sillage}
            min={1}
            max={10}
            onChange={(value) => setValue('sillage', value)}
          />
          <ScoreSlider
            label="Fiyat / Performans"
            hint="Ödediğin bedele karşılık sunduğu deneyim"
            value={rating.value}
            min={1}
            max={10}
            onChange={(value) => setValue('value', value)}
          />
        </View>

        <Pressable
          accessibilityRole="button"
          onPress={() => onSave(rating)}
          style={({ pressed }) => [styles.saveButton, pressed && styles.savePressed]}
        >
          <LinearGradient
            colors={['#E2D0B0', '#CDB58D']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={StyleSheet.absoluteFill}
          />
          <Text style={styles.saveText}>{initialValue ? 'OYUMU GÜNCELLE' : 'OYUMU KAYDET'}</Text>
          <Text style={styles.saveArrow}>→</Text>
        </Pressable>
        <Text style={styles.privacy}>Oyun topluluk ortalamasına anonim olarak eklenir.</Text>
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
  intro: { paddingTop: 37, paddingBottom: 18 },
  eyebrow: { color: colors.champagne, fontFamily: fonts.sansMedium, fontSize: 8, letterSpacing: 2 },
  title: {
    marginTop: 11,
    color: colors.text,
    fontFamily: fonts.serif,
    fontSize: 38,
    lineHeight: 42,
    letterSpacing: -0.7,
  },
  subtitle: { maxWidth: 320, marginTop: 12, color: colors.silver, fontFamily: fonts.sans, fontSize: 12, lineHeight: 18 },
  sliders: {
    ...premiumShadow,
    marginTop: 5,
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
  saveText: { color: colors.obsidian, fontFamily: fonts.sansMedium, fontSize: 11, letterSpacing: 1.6 },
  saveArrow: { position: 'absolute', right: 20, color: colors.obsidian, fontFamily: fonts.sans, fontSize: 20 },
  privacy: { marginTop: 12, color: colors.textMuted, fontFamily: fonts.sans, fontSize: 9, textAlign: 'center' },
});
