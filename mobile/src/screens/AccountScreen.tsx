import { useState } from 'react';
import { LinearGradient } from 'expo-linear-gradient';
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { Session } from '@supabase/supabase-js';

import { AmbientBackdrop } from '../components/AmbientBackdrop';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { colors, fonts, premiumShadow } from '../theme';

type Props = {
  session?: Session | null;
  onBack: () => void;
  onAuthenticated: () => void;
  onSignedOut?: () => void;
};

export function AccountScreen({ session, onBack, onAuthenticated, onSignedOut }: Props) {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  const submit = async () => {
    if (!supabase) {
      setMessage('Supabase bağlantı bilgileri .env dosyasına eklenmeli.');
      return;
    }
    if (!email.trim() || password.length < 6) {
      setMessage('Geçerli bir e-posta ve en az 6 karakterli şifre gir.');
      return;
    }
    setBusy(true);
    setMessage('');
    try {
      if (mode === 'login') {
        const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
        if (error) throw error;
        onAuthenticated();
      } else {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            emailRedirectTo: 'essenza://',
            data: { display_name: displayName.trim() || undefined },
          },
        });
        if (error) throw error;
        if (data.session) onAuthenticated();
        else setMessage('Kayıt oluşturuldu. E-postandaki doğrulama bağlantısını açıp giriş yap.');
      }
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'İşlem tamamlanamadı.');
    } finally {
      setBusy(false);
    }
  };

  const signOut = async () => {
    setBusy(true);
    const { error } = (await supabase?.auth.signOut()) ?? { error: null };
    setBusy(false);
    if (error) setMessage(error.message);
    else onSignedOut?.();
  };

  return (
    <SafeAreaView edges={['top', 'bottom']} style={styles.safeArea}>
      <AmbientBackdrop intensity="rich" />
      <View style={styles.topbar}>
        <Pressable accessibilityLabel="Geri dön" onPress={onBack} style={styles.backButton}>
          <Text style={styles.backIcon}>‹</Text>
        </Pressable>
        <Text style={styles.topTitle}>HESAP</Text>
        <View style={styles.spacer} />
      </View>
      <View style={styles.content}>
        {session ? (
          <>
            <Text style={styles.eyebrow}>AKTİF HESAP</Text>
            <Text style={styles.title}>Koku günlüğün hazır.</Text>
            <Text style={styles.copy}>{session.user.email}</Text>
            {!!message && <Text style={styles.message}>{message}</Text>}
            <Pressable disabled={busy} onPress={signOut} style={styles.primaryButton}>
              <LinearGradient colors={['#E2D0B0', '#CDB58D']} style={StyleSheet.absoluteFill} />
              {busy ? <ActivityIndicator color={colors.obsidian} /> : <Text style={styles.primaryText}>ÇIKIŞ YAP</Text>}
            </Pressable>
          </>
        ) : (
          <>
        <Text style={styles.eyebrow}>ESSENZA ÜYELİĞİ</Text>
        <Text style={styles.title}>{mode === 'login' ? 'Tekrar hoş geldin.' : 'Topluluğa katıl.'}</Text>
        <Text style={styles.copy}>Puanların hesabına kaydedilir ve tüm cihazlarında korunur.</Text>

        {mode === 'register' && (
          <TextInput
            value={displayName}
            onChangeText={setDisplayName}
            placeholder="Görünen ad (isteğe bağlı)"
            placeholderTextColor={colors.textMuted}
            style={styles.input}
          />
        )}
        <TextInput
          value={email}
          onChangeText={setEmail}
          placeholder="E-posta"
          placeholderTextColor={colors.textMuted}
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          style={styles.input}
        />
        <TextInput
          value={password}
          onChangeText={setPassword}
          placeholder="Şifre"
          placeholderTextColor={colors.textMuted}
          secureTextEntry
          style={styles.input}
        />
        {!!message && <Text style={styles.message}>{message}</Text>}
        {!isSupabaseConfigured && (
          <Text style={styles.config}>Geliştirici notu: Önce mobile/.env dosyasındaki Supabase anahtarlarını ekle.</Text>
        )}
        <Pressable disabled={busy} onPress={submit} style={styles.primaryButton}>
          <LinearGradient colors={['#E2D0B0', '#CDB58D']} style={StyleSheet.absoluteFill} />
          {busy ? <ActivityIndicator color={colors.obsidian} /> : <Text style={styles.primaryText}>{mode === 'login' ? 'GİRİŞ YAP' : 'HESAP OLUŞTUR'}</Text>}
        </Pressable>
        <Pressable onPress={() => { setMode(mode === 'login' ? 'register' : 'login'); setMessage(''); }} style={styles.switchButton}>
          <Text style={styles.switchText}>{mode === 'login' ? 'Hesabın yok mu? Kayıt ol' : 'Zaten hesabın var mı? Giriş yap'}</Text>
        </Pressable>
          </>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.obsidian, overflow: 'hidden' },
  topbar: { height: 58, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 18 },
  backButton: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: colors.lineSoft, borderRadius: 20, backgroundColor: '#FFFFFF05' },
  backIcon: { marginTop: -4, color: colors.text, fontFamily: fonts.serif, fontSize: 34 },
  topTitle: { color: colors.textMuted, fontFamily: fonts.sansMedium, fontSize: 8, letterSpacing: 2 },
  spacer: { width: 40 },
  content: { flex: 1, justifyContent: 'center', paddingHorizontal: 24, paddingBottom: 80 },
  eyebrow: { color: colors.champagne, fontFamily: fonts.sansMedium, fontSize: 9, letterSpacing: 2.2 },
  title: { marginTop: 12, color: colors.text, fontFamily: fonts.serif, fontSize: 39, lineHeight: 44 },
  copy: { marginTop: 12, marginBottom: 26, color: colors.silver, fontFamily: fonts.sans, fontSize: 13, lineHeight: 20 },
  input: { height: 56, marginBottom: 12, paddingHorizontal: 17, borderWidth: 1, borderColor: colors.lineSoft, borderRadius: 17, backgroundColor: '#121318E8', color: colors.text, fontFamily: fonts.sans, fontSize: 14 },
  message: { marginBottom: 12, color: colors.champagne, fontFamily: fonts.sans, fontSize: 11, lineHeight: 17 },
  config: { marginBottom: 12, color: colors.textMuted, fontFamily: fonts.sans, fontSize: 10, lineHeight: 15 },
  primaryButton: { ...premiumShadow, height: 58, alignItems: 'center', justifyContent: 'center', marginTop: 4, borderRadius: 17, backgroundColor: colors.champagne, overflow: 'hidden' },
  primaryText: { color: colors.obsidian, fontFamily: fonts.sansMedium, fontSize: 11, letterSpacing: 1.5 },
  switchButton: { alignItems: 'center', paddingVertical: 18 },
  switchText: { color: colors.silver, fontFamily: fonts.sans, fontSize: 12 },
});
