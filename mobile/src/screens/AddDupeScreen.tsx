import { useState } from 'react';
import { LinearGradient } from 'expo-linear-gradient';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AmbientBackdrop } from '../components/AmbientBackdrop';
import { submitDupe } from '../lib/catalog';
import { colors, fonts, premiumShadow } from '../theme';
import type { OriginalPerfume } from '../types';

type Props = {
  original: OriginalPerfume;
  onBack: () => void;
  onSaved: () => void;
};

export function AddDupeScreen({ original, onBack, onSaved }: Props) {
  const [brand, setBrand] = useState('');
  const [name, setName] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [price, setPrice] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const save = async () => {
    if (brand.trim().length < 2 || name.trim().length < 2) {
      setError('Marka ve parfüm adı en az 2 karakter olmalı.');
      return;
    }
    const numericPrice = price.trim() ? Number(price.replace(',', '.')) : undefined;
    if (numericPrice !== undefined && (!Number.isFinite(numericPrice) || numericPrice < 0)) {
      setError('Fiyat geçerli bir sayı olmalı.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      await submitDupe({
        originalId: original.id,
        brand: brand.trim(),
        name: name.trim(),
        imageUrl: imageUrl.trim() || undefined,
        price: numericPrice,
      });
      onSaved();
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : 'Muadil kaydedilemedi.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <SafeAreaView edges={['top', 'bottom']} style={styles.safeArea}>
      <AmbientBackdrop intensity="rich" />
      <View style={styles.topbar}>
        <Pressable accessibilityLabel="Geri dön" onPress={onBack} style={styles.backButton}>
          <Text style={styles.backIcon}>‹</Text>
        </Pressable>
        <Text style={styles.topTitle}>MUADİL EKLE</Text>
        <View style={styles.spacer} />
      </View>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Text style={styles.eyebrow}>REFERANS</Text>
        <Text style={styles.title}>{original.brand}{'\n'}{original.name}</Text>
        <Text style={styles.copy}>Deneyimlediğin muadili ekle. Topluluk puanı henüz oy verilmediyse sıfırdan başlar.</Text>
        <TextInput value={brand} onChangeText={setBrand} placeholder="Muadil markası *" placeholderTextColor={colors.textMuted} style={styles.input} />
        <TextInput value={name} onChangeText={setName} placeholder="Muadil parfüm adı *" placeholderTextColor={colors.textMuted} style={styles.input} />
        <TextInput value={imageUrl} onChangeText={setImageUrl} placeholder="Ürün görseli URL'si (isteğe bağlı)" placeholderTextColor={colors.textMuted} autoCapitalize="none" keyboardType="url" style={styles.input} />
        <TextInput value={price} onChangeText={setPrice} placeholder="Yaklaşık fiyat, TL (isteğe bağlı)" placeholderTextColor={colors.textMuted} keyboardType="decimal-pad" style={styles.input} />
        {!!error && <Text style={styles.error}>{error}</Text>}
        <Pressable disabled={busy} onPress={save} style={styles.saveButton}>
          <LinearGradient colors={['#E2D0B0', '#CDB58D']} style={StyleSheet.absoluteFill} />
          {busy ? <ActivityIndicator color={colors.obsidian} /> : <Text style={styles.saveText}>MUADİLİ KAYDET</Text>}
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.obsidian, overflow: 'hidden' },
  topbar: { height: 58, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 18, borderBottomWidth: 1, borderBottomColor: colors.lineSoft },
  backButton: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: colors.lineSoft, borderRadius: 20, backgroundColor: '#FFFFFF05' },
  backIcon: { marginTop: -4, color: colors.text, fontFamily: fonts.serif, fontSize: 34 },
  topTitle: { color: colors.textMuted, fontFamily: fonts.sansMedium, fontSize: 8, letterSpacing: 2 },
  spacer: { width: 40 },
  content: { padding: 22, paddingBottom: 40 },
  eyebrow: { marginTop: 20, color: colors.champagne, fontFamily: fonts.sansMedium, fontSize: 8, letterSpacing: 2 },
  title: { marginTop: 11, color: colors.text, fontFamily: fonts.serif, fontSize: 32, lineHeight: 38 },
  copy: { marginTop: 13, marginBottom: 27, color: colors.silver, fontFamily: fonts.sans, fontSize: 12, lineHeight: 19 },
  input: { height: 56, marginBottom: 12, paddingHorizontal: 17, borderWidth: 1, borderColor: colors.lineSoft, borderRadius: 17, backgroundColor: '#121318E8', color: colors.text, fontFamily: fonts.sans, fontSize: 14 },
  error: { marginBottom: 12, color: colors.champagne, fontFamily: fonts.sans, fontSize: 11, lineHeight: 17 },
  saveButton: { ...premiumShadow, height: 58, alignItems: 'center', justifyContent: 'center', marginTop: 8, borderRadius: 17, backgroundColor: colors.champagne, overflow: 'hidden' },
  saveText: { color: colors.obsidian, fontFamily: fonts.sansMedium, fontSize: 11, letterSpacing: 1.5 },
});
