import { useEffect, useMemo, useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import { StatusBar } from 'expo-status-bar';
import * as Haptics from 'expo-haptics';
import { ActivityIndicator, Alert, StyleSheet, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { colors } from './src/theme';
import { ScreenTransition } from './src/components/ScreenTransition';
import { AccountScreen } from './src/screens/AccountScreen';
import { AddDupeScreen } from './src/screens/AddDupeScreen';
import { DetailScreen } from './src/screens/DetailScreen';
import { HomeScreen } from './src/screens/HomeScreen';
import { RatingScreen } from './src/screens/RatingScreen';
import { loadCatalog, loadUserRatings, saveUserRating } from './src/lib/catalog';
import { supabase } from './src/lib/supabase';
import { originalPerfumes as bundledPerfumes } from './src/data/perfumes';
import type { OriginalPerfume, RatingValues } from './src/types';

type Destination =
  | { name: 'home' }
  | { name: 'detail'; originalId: string }
  | { name: 'rating'; originalId: string; dupeId: string }
  | { name: 'addDupe'; originalId: string };

type Screen = Destination | { name: 'account'; after?: Destination };

export default function App() {
  const [screen, setScreen] = useState<Screen>({ name: 'home' });
  const [catalog, setCatalog] = useState<OriginalPerfume[]>(bundledPerfumes);
  const [session, setSession] = useState<Session | null>(null);
  const [authReady, setAuthReady] = useState(!supabase);
  const [userRatings, setUserRatings] = useState<Record<string, RatingValues>>({});

  const refreshCatalog = async () => {
    try {
      setCatalog(await loadCatalog());
    } catch (error) {
      console.warn('Katalog yüklenemedi, paketlenmiş veri kullanılıyor.', error);
      setCatalog(bundledPerfumes);
    }
  };

  useEffect(() => {
    refreshCatalog();
    if (!supabase) return;

    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setAuthReady(true);
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      setAuthReady(true);
    });
    return () => listener.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    loadUserRatings(session)
      .then(setUserRatings)
      .catch((error) => console.warn('Kullanıcı oyları yüklenemedi.', error));
  }, [session]);

  const selectedOriginal = useMemo(() => {
    if (screen.name === 'home' || screen.name === 'account') return undefined;
    return catalog.find((perfume) => perfume.id === screen.originalId);
  }, [catalog, screen]);

  const selectedDupe = useMemo(() => {
    if (screen.name !== 'rating') return undefined;
    return selectedOriginal?.dupes.find((dupe) => dupe.id === screen.dupeId);
  }, [screen, selectedOriginal]);

  const openProtected = (destination: Destination) => {
    if (session) setScreen(destination);
    else setScreen({ name: 'account', after: destination });
  };

  const completeAuthentication = async () => {
    const nextSession = (await supabase?.auth.getSession())?.data.session ?? null;
    setSession(nextSession);
    if (screen.name === 'account') setScreen(screen.after ?? { name: 'home' });
  };

  const saveRating = async (values: RatingValues) => {
    if (!selectedDupe || !selectedOriginal || !session) return;
    try {
      await saveUserRating(session, selectedDupe.id, values);
      setUserRatings((current) => ({ ...current, [selectedDupe.id]: values }));
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      await refreshCatalog();
      setScreen({ name: 'detail', originalId: selectedOriginal.id });
    } catch (error) {
      Alert.alert('Oy kaydedilemedi', error instanceof Error ? error.message : 'Lütfen tekrar dene.');
    }
  };

  if (!authReady) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator color={colors.champagne} />
      </View>
    );
  }

  return (
    <SafeAreaProvider style={styles.appFrame}>
      <StatusBar style="light" />
      <ScreenTransition key={`${screen.name}-${'originalId' in screen ? screen.originalId : ''}`}>
        {screen.name === 'home' && (
          <HomeScreen
            perfumes={catalog}
            session={session}
            onAccount={() => setScreen({ name: 'account' })}
            onSelect={(originalId) => setScreen({ name: 'detail', originalId })}
          />
        )}

        {screen.name === 'account' && (
          <AccountScreen
            session={session}
            onBack={() => setScreen({ name: 'home' })}
            onAuthenticated={completeAuthentication}
            onSignedOut={() => { setSession(null); setUserRatings({}); setScreen({ name: 'home' }); }}
          />
        )}

        {screen.name === 'detail' && selectedOriginal && (
          <DetailScreen
            perfume={selectedOriginal}
            userRatings={userRatings}
            isSignedIn={Boolean(session)}
            onBack={() => setScreen({ name: 'home' })}
            onAddDupe={() => openProtected({ name: 'addDupe', originalId: selectedOriginal.id })}
            onRate={(dupeId) => openProtected({ name: 'rating', originalId: selectedOriginal.id, dupeId })}
          />
        )}

        {screen.name === 'addDupe' && selectedOriginal && (
          <AddDupeScreen
            original={selectedOriginal}
            onBack={() => setScreen({ name: 'detail', originalId: selectedOriginal.id })}
            onSaved={async () => {
              await refreshCatalog();
              setScreen({ name: 'detail', originalId: selectedOriginal.id });
            }}
          />
        )}

        {screen.name === 'rating' && selectedOriginal && selectedDupe && (
          <RatingScreen
            original={selectedOriginal}
            dupe={selectedDupe}
            initialValue={userRatings[selectedDupe.id]}
            onBack={() => setScreen({ name: 'detail', originalId: selectedOriginal.id })}
            onSave={saveRating}
          />
        )}
      </ScreenTransition>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.obsidian },
  appFrame: { flex: 1, width: '100%', maxWidth: 520, alignSelf: 'center', backgroundColor: colors.obsidian },
});
