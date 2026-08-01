import { useMemo, useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import { LinearGradient } from 'expo-linear-gradient';
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AmbientBackdrop } from '../components/AmbientBackdrop';
import { PerfumeImage } from '../components/PerfumeImage';
import { colors, fonts, premiumShadow } from '../theme';
import type { OriginalPerfume } from '../types';

type Props = {
  perfumes: OriginalPerfume[];
  session: Session | null;
  onAccount: () => void;
  onSelect: (id: string) => void;
};

function normalize(value: string) {
  return value.toLocaleLowerCase('tr-TR').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

export function HomeScreen({ perfumes, session, onAccount, onSelect }: Props) {
  const [query, setQuery] = useState('');
  const filteredPerfumes = useMemo(() => {
    const normalizedQuery = normalize(query.trim());
    if (!normalizedQuery) return perfumes;
    return perfumes.filter((perfume) => normalize(`${perfume.brand} ${perfume.name}`).includes(normalizedQuery));
  }, [perfumes, query]);

  return (
    <SafeAreaView edges={['top']} style={styles.safeArea}>
      <AmbientBackdrop intensity="rich" />
      <FlatList
        data={filteredPerfumes}
        keyExtractor={(item) => item.id}
        numColumns={2}
        columnWrapperStyle={styles.columns}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        ListHeaderComponent={
          <View>
            <View style={styles.topbar}>
              <View>
                <Text style={styles.wordmark}>ESSENZA</Text>
                <Text style={styles.wordmarkSub}>SCENT SOCIETY</Text>
              </View>
              <Pressable accessibilityLabel="Hesabı aç" onPress={onAccount} style={styles.avatar}>
                <Text style={styles.avatarText}>{session?.user.email?.[0]?.toUpperCase() ?? 'E'}</Text>
                {!!session && <View style={styles.onlineDot} />}
              </Pressable>
            </View>
            <View style={styles.hero}>
              <Text style={styles.eyebrow}>KOKU KÜTÜPHANESİ</Text>
              <Text style={styles.title}>Kokunun{`\n`}izini sür.</Text>
              <Text style={styles.subtitle}>Orijinal parfümleri keşfet. Topluluğun deneyimiyle en iyi alternatifini bul.</Text>
              <View style={styles.heroPill}>
                <View style={styles.heroPillDot} />
                <Text style={styles.heroPillText}>TOPLULUK TARAFINDAN KÜRATÖRLÜ</Text>
              </View>
            </View>
            <View style={styles.searchWrap}>
              <Text style={styles.searchIcon}>⌕</Text>
              <TextInput
                value={query}
                onChangeText={setQuery}
                placeholder="Orijinal parfüm ara"
                placeholderTextColor={colors.textMuted}
                selectionColor={colors.champagne}
                autoCapitalize="none"
                autoCorrect={false}
                returnKeyType="search"
                style={styles.searchInput}
              />
              {query.length > 0 && <Pressable accessibilityLabel="Aramayı temizle" onPress={() => setQuery('')}><Text style={styles.clear}>×</Text></Pressable>}
            </View>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Seçkin orijinaller</Text>
              <Text style={styles.count}>{filteredPerfumes.length} PARFÜM</Text>
            </View>
          </View>
        }
        ListEmptyComponent={<View style={styles.empty}><Text style={styles.emptyTitle}>Aradığın koku henüz burada değil.</Text><Text style={styles.emptyCopy}>Yalnızca orijinal parfüm adı veya markasıyla arama yapabilirsin.</Text></View>}
        renderItem={({ item }) => (
          <Pressable accessibilityRole="button" accessibilityLabel={`${item.brand} ${item.name} detayını aç`} onPress={() => onSelect(item.id)} style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}>
            <LinearGradient
              colors={['#1A1B20', '#111216', '#0D0E12']}
              start={{ x: 0.15, y: 0 }}
              end={{ x: 0.9, y: 1 }}
              style={styles.artWrap}
            >
              <PerfumeImage imageUrl={item.imageUrl} color={item.bottleColor} accent={item.accentColor} label={item.name} variant={item.bottleVariant} size={142} />
              <View style={styles.dupeBadge}><Text style={styles.dupeBadgeText}>{item.dupes.length} MUADİL</Text></View>
            </LinearGradient>
            <Text style={styles.brand}>{item.brand}</Text>
            <Text numberOfLines={2} style={styles.name}>{item.name}</Text>
            <Text style={styles.family}>{item.concentration} · {item.gender === 'male' ? 'Erkek' : item.gender === 'female' ? 'Kadın' : item.gender === 'unisex' ? 'Unisex' : 'Belirtilmedi'}</Text>
          </Pressable>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.obsidian, overflow: 'hidden' },
  content: { paddingHorizontal: 18, paddingBottom: 40 },
  columns: { gap: 12 },
  topbar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingTop: 10 },
  wordmark: { color: colors.text, fontFamily: fonts.serif, fontSize: 18, letterSpacing: 4 },
  wordmarkSub: { marginTop: 2, color: colors.champagneSoft, fontFamily: fonts.sansMedium, fontSize: 7, letterSpacing: 2.3 },
  avatar: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: '#D7C3A066', borderRadius: 20, backgroundColor: '#D7C3A00A' },
  avatarText: { color: colors.champagne, fontFamily: fonts.serif, fontSize: 16 },
  onlineDot: { position: 'absolute', right: 0, bottom: 1, width: 8, height: 8, borderRadius: 4, backgroundColor: colors.success, borderWidth: 1, borderColor: colors.obsidian },
  hero: { paddingTop: 50, paddingBottom: 28 },
  eyebrow: { color: colors.champagne, fontFamily: fonts.sansMedium, fontSize: 9, letterSpacing: 2.4 },
  title: { marginTop: 13, color: colors.text, fontFamily: fonts.serif, fontSize: 51, lineHeight: 53, letterSpacing: -1.2 },
  subtitle: { maxWidth: 330, marginTop: 17, color: colors.silver, fontFamily: fonts.sans, fontSize: 13, lineHeight: 20 },
  heroPill: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', marginTop: 22, paddingHorizontal: 11, paddingVertical: 8, borderWidth: 1, borderColor: colors.lineSoft, borderRadius: 99, backgroundColor: '#D7C3A008' },
  heroPillDot: { width: 4, height: 4, marginRight: 8, borderRadius: 2, backgroundColor: colors.champagne },
  heroPillText: { color: colors.textMuted, fontFamily: fonts.sansMedium, fontSize: 7, letterSpacing: 1.4 },
  searchWrap: { ...premiumShadow, height: 56, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 17, borderWidth: 1, borderColor: colors.lineSoft, borderRadius: 17, backgroundColor: '#121318F2' },
  searchIcon: { marginRight: 10, marginTop: -6, color: colors.champagne, fontFamily: fonts.serif, fontSize: 28 },
  searchInput: { flex: 1, height: 54, color: colors.text, fontFamily: fonts.sans, fontSize: 14 },
  clear: { paddingHorizontal: 5, color: colors.silver, fontSize: 23 },
  sectionHeader: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', marginTop: 34, marginBottom: 16 },
  sectionTitle: { color: colors.text, fontFamily: fonts.serif, fontSize: 22 },
  count: { color: colors.textMuted, fontFamily: fonts.sansMedium, fontSize: 8, letterSpacing: 1.5 },
  card: { flex: 1, minWidth: 0, marginBottom: 24 },
  cardPressed: { opacity: 0.82, transform: [{ scale: 0.98 }] },
  artWrap: { ...premiumShadow, height: 185, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: colors.lineSoft, borderRadius: 22, overflow: 'hidden' },
  dupeBadge: { position: 'absolute', top: 10, right: 10, paddingHorizontal: 7, paddingVertical: 5, borderRadius: 8, backgroundColor: '#0B0C10B8' },
  dupeBadgeText: { color: colors.champagneSoft, fontFamily: fonts.sansMedium, fontSize: 7, letterSpacing: 0.8 },
  brand: { marginTop: 13, color: colors.champagneSoft, fontFamily: fonts.sansMedium, fontSize: 8, letterSpacing: 1.3 },
  name: { minHeight: 43, marginTop: 5, color: colors.text, fontFamily: fonts.serif, fontSize: 18, lineHeight: 21 },
  family: { marginTop: 5, color: colors.textMuted, fontFamily: fonts.sans, fontSize: 10 },
  empty: { alignItems: 'center', paddingVertical: 60, paddingHorizontal: 25 },
  emptyTitle: { color: colors.text, fontFamily: fonts.serif, fontSize: 21, textAlign: 'center' },
  emptyCopy: { marginTop: 10, color: colors.textMuted, fontFamily: fonts.sans, fontSize: 12, lineHeight: 18, textAlign: 'center' },
});
