import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';

import { AmbientBackdrop } from '../components/AmbientBackdrop';
import { DupeCard } from '../components/DupeCard';
import { PerfumeImage } from '../components/PerfumeImage';
import { colors, fonts, premiumShadow } from '../theme';
import type { OriginalPerfume, RatingValues } from '../types';

type Props = {
  perfume: OriginalPerfume;
  userRatings: Record<string, RatingValues>;
  isSignedIn: boolean;
  onBack: () => void;
  onRate: (dupeId: string) => void;
  onAddDupe: () => void;
};

export function DetailScreen({ perfume, userRatings, isSignedIn, onBack, onRate, onAddDupe }: Props) {
  const sortedDupes = [...perfume.dupes].sort((a, b) => b.scores.similarity - a.scores.similarity);
  const gender = perfume.gender === 'male' ? 'Erkek' : perfume.gender === 'female' ? 'Kadın' : perfume.gender === 'unisex' ? 'Unisex' : 'Belirtilmedi';

  return (
    <SafeAreaView edges={['top']} style={styles.safeArea}>
      <AmbientBackdrop intensity="rich" />
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.topbar}>
          <Pressable accessibilityLabel="Geri dön" hitSlop={12} onPress={onBack} style={styles.backButton}><Text style={styles.backIcon}>‹</Text></Pressable>
          <Text style={styles.topTitle}>ORİJİNAL PARFÜM</Text><View style={styles.topSpacer} />
        </View>

        <View style={styles.heroArt}>
          <LinearGradient
            colors={['#D7C3A012', '#17181D8C', '#0D0E1200']}
            locations={[0, 0.56, 1]}
            style={StyleSheet.absoluteFill}
          />
          <View style={styles.halo} />
          <PerfumeImage imageUrl={perfume.imageUrl} color={perfume.bottleColor} accent={perfume.accentColor} label={perfume.name} variant={perfume.bottleVariant} size={260} />
          <Text style={styles.edition}>ORIGINAL</Text>
        </View>
        <Text style={styles.brand}>{perfume.brand}</Text>
        <Text style={styles.title}>{perfume.name}</Text>
        {!!perfume.family && <Text style={styles.family}>{perfume.family}</Text>}

        <View style={styles.meta}>
          <View style={styles.metaItem}><Text style={styles.metaLabel}>KONSANTRASYON</Text><Text style={styles.metaValue}>{perfume.concentration}</Text></View>
          <View style={styles.metaDivider} />
          <View style={styles.metaItem}><Text style={styles.metaLabel}>KULLANIM</Text><Text style={styles.metaValue}>{gender}</Text></View>
          <View style={styles.metaDivider} />
          <View style={styles.metaItem}><Text style={styles.metaLabel}>MUADİL</Text><Text style={styles.metaValue}>{perfume.dupes.length} seçenek</Text></View>
        </View>

        {!!perfume.description && <Text style={styles.description}>{perfume.description}</Text>}
        <View style={styles.sectionRule} />
        <Text style={styles.sectionEyebrow}>KOKU PROFİLİ</Text>
        <Text style={styles.sectionTitle}>Koku notaları</Text>
        <View style={styles.notesCard}><Text style={styles.notesText}>{perfume.notesText || 'Kaynak sayfada nota bilgisi belirtilmemiş.'}</Text></View>

        <View style={styles.dupeHeader}>
          <View style={styles.goldLine} />
          <Text style={styles.sectionEyebrow}>TOPLULUK EŞLEŞMELERİ</Text>
          <Text style={styles.dupeTitle}>Muadil listesi</Text>
          <Text style={styles.dupeCopy}>Muadilleri kullanıcılar ekler; sıralama topluluğun benzerlik puanına göre oluşur.</Text>
          <Pressable onPress={onAddDupe} style={styles.addButton}>
            <Text style={styles.addButtonText}>{isSignedIn ? '+ MUADİL EKLE' : 'GİRİŞ YAP VE MUADİL EKLE'}</Text>
          </Pressable>
        </View>

        {sortedDupes.length === 0 ? (
          <View style={styles.empty}><Text style={styles.emptyTitle}>Henüz muadil eklenmedi.</Text><Text style={styles.emptyCopy}>Bu orijinal için ilk topluluk eşleşmesini hesabına giriş yaparak ekleyebilirsin.</Text></View>
        ) : sortedDupes.map((dupe, index) => (
          <DupeCard key={dupe.id} dupe={dupe} rank={index + 1} userRating={userRatings[dupe.id]} onPress={() => onRate(dupe.id)} />
        ))}

        <Text style={styles.disclaimer}>Ürün görselleri kaynak mağazadaki orijinal ürün görselleridir. Puanlar topluluk deneyimlerine dayanır; marka sahipliği veya ticari bağlantı ifade etmez.</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.obsidian, overflow: 'hidden' },
  content: { paddingHorizontal: 18, paddingBottom: 46 },
  topbar: { height: 52, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  backButton: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: colors.lineSoft, borderRadius: 20, backgroundColor: '#FFFFFF05' },
  backIcon: { marginTop: -4, color: colors.text, fontFamily: fonts.serif, fontSize: 34 },
  topTitle: { color: colors.textMuted, fontFamily: fonts.sansMedium, fontSize: 8, letterSpacing: 2 },
  topSpacer: { width: 40 },
  heroArt: { ...premiumShadow, height: 304, alignItems: 'center', justifyContent: 'center', marginTop: 8, marginBottom: 20, borderWidth: 1, borderColor: colors.lineSoft, borderRadius: 30, overflow: 'hidden', backgroundColor: '#111216C8' },
  halo: { position: 'absolute', width: 230, height: 230, borderRadius: 120, backgroundColor: '#D8BD8908', borderWidth: 1, borderColor: '#D8BD8912' },
  edition: { position: 'absolute', right: 3, bottom: 34, color: colors.champagneSoft, fontFamily: fonts.sansMedium, fontSize: 7, letterSpacing: 2, transform: [{ rotate: '90deg' }] },
  brand: { color: colors.champagne, fontFamily: fonts.sansMedium, fontSize: 9, letterSpacing: 2.2, textAlign: 'center' },
  title: { marginTop: 10, color: colors.text, fontFamily: fonts.serif, fontSize: 39, lineHeight: 43, letterSpacing: -0.7, textAlign: 'center' },
  family: { marginTop: 9, color: colors.silver, fontFamily: fonts.sans, fontSize: 11, textAlign: 'center' },
  meta: { flexDirection: 'row', alignItems: 'stretch', marginTop: 30, paddingVertical: 18, borderWidth: 1, borderColor: colors.lineSoft, borderRadius: 17, backgroundColor: '#111216B8' },
  metaItem: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4 },
  metaDivider: { width: 1, backgroundColor: colors.line },
  metaLabel: { color: colors.textMuted, fontFamily: fonts.sansMedium, fontSize: 7, letterSpacing: 1.1, textAlign: 'center' },
  metaValue: { marginTop: 6, color: colors.text, fontFamily: fonts.sansMedium, fontSize: 9, textAlign: 'center' },
  description: { marginTop: 24, paddingHorizontal: 8, color: colors.silver, fontFamily: fonts.sans, fontSize: 13, lineHeight: 21, textAlign: 'center' },
  sectionRule: { width: 28, height: 1, marginTop: 42, marginBottom: 25, backgroundColor: colors.champagne },
  sectionEyebrow: { color: colors.champagne, fontFamily: fonts.sansMedium, fontSize: 8, letterSpacing: 2 },
  sectionTitle: { marginTop: 8, color: colors.text, fontFamily: fonts.serif, fontSize: 27 },
  notesCard: { ...premiumShadow, marginTop: 18, padding: 20, borderWidth: 1, borderColor: colors.lineSoft, borderRadius: 20, backgroundColor: '#121318E8' },
  notesText: { color: colors.silver, fontFamily: fonts.sans, fontSize: 12, lineHeight: 20 },
  dupeHeader: { alignItems: 'center', paddingTop: 55, paddingBottom: 26 },
  goldLine: { width: 1, height: 36, marginBottom: 18, backgroundColor: colors.champagne },
  dupeTitle: { marginTop: 9, color: colors.text, fontFamily: fonts.serif, fontSize: 31, textAlign: 'center' },
  dupeCopy: { maxWidth: 310, marginTop: 10, color: colors.textMuted, fontFamily: fonts.sans, fontSize: 11, lineHeight: 17, textAlign: 'center' },
  addButton: { marginTop: 18, paddingHorizontal: 20, paddingVertical: 13, borderWidth: 1, borderColor: '#D7C3A070', borderRadius: 99, backgroundColor: '#D7C3A00A' },
  addButtonText: { color: colors.champagne, fontFamily: fonts.sansMedium, fontSize: 9, letterSpacing: 1.3 },
  empty: { ...premiumShadow, alignItems: 'center', padding: 27, borderWidth: 1, borderColor: colors.lineSoft, borderRadius: 22, backgroundColor: '#121318E8' },
  emptyTitle: { color: colors.text, fontFamily: fonts.serif, fontSize: 20 },
  emptyCopy: { marginTop: 8, color: colors.textMuted, fontFamily: fonts.sans, fontSize: 11, lineHeight: 17, textAlign: 'center' },
  disclaimer: { paddingTop: 22, paddingHorizontal: 24, color: colors.textMuted, fontFamily: fonts.sans, fontSize: 9, lineHeight: 14, textAlign: 'center' },
});
