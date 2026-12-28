import React, { useEffect, useRef, useState } from 'react';
import { Animated, AppState, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { useAudioPlayer, useAudioPlayerStatus, setAudioModeAsync } from 'expo-audio';
import * as Haptics from 'expo-haptics';

const SOUND = require('./assets/sounds/briga-gato.mp3');

function Soundboard() {
  const player = useAudioPlayer(SOUND, { updateInterval: 100 });
  const status = useAudioPlayerStatus(player);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const lock = useRef(false);
  const active = useRef(AppState.currentState !== 'background' && AppState.currentState !== 'inactive');
  const scale = useRef(new Animated.Value(1)).current;
  const playing = status.playing;

  useEffect(() => {
    // Playback follows the phone's media volume, with no microphone access.
    setAudioModeAsync({ playsInSilentMode: true, shouldPlayInBackground: false })
      .catch(() => {});
    const sub = AppState.addEventListener('change', (state) => {
      active.current = state === 'active';
      if (!active.current) player.pause();
    });
    return () => sub.remove();
  }, [player]);

  useEffect(() => {
    if (!playing) {
      scale.setValue(1);
      return;
    }
    const animation = Animated.loop(Animated.sequence([
      Animated.timing(scale, { toValue: 1.06, duration: 240, useNativeDriver: true }),
      Animated.timing(scale, { toValue: 1, duration: 240, useNativeDriver: true }),
    ]));
    animation.start();
    return () => { animation.stop(); scale.setValue(1); };
  }, [playing, scale]);

  const toggle = async () => {
    if (lock.current || !status.isLoaded) return;
    lock.current = true;
    setBusy(true);
    setError('');
    try {
      if (player.playing) {
        player.pause();
        await player.seekTo(0);
      } else {
        void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy).catch(() => {});
        await player.seekTo(0);
        if (active.current) player.play();
      }
    } catch {
      setError('Não foi possível tocar o áudio. Tente novamente.');
    } finally {
      lock.current = false;
      setBusy(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar style="light" />
      <ScrollView contentContainerStyle={styles.content} bounces={false}>
        <View style={styles.header}>
          <Text style={styles.brand}>GATO<Text style={styles.accent}> PISTOLA</Text></Text>
          <Text style={styles.subtitle}>Aperte e solte a confusão.</Text>
        </View>
        <View style={styles.stage}>
          <Animated.View style={[styles.catDisc, { transform: [{ scale }] }]}>
            <Text style={styles.cat} accessibilityLabel="Gato irritado">{playing ? '🙀' : '😾'}</Text>
          </Animated.View>
          <Text style={[styles.indicator, playing && styles.live]} accessibilityLiveRegion="polite">
            {playing ? '●  MIAU CONTINUA!' : status.isLoaded ? '●  PRONTO PARA A ZOEIRA' : 'CARREGANDO ÁUDIO…'}
          </Text>
          <View style={styles.buttonBase}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={playing ? 'Parar som de briga de gato' : 'Tocar som de briga de gato'}
              accessibilityState={{ disabled: busy || !status.isLoaded }}
              disabled={busy || !status.isLoaded}
              onPress={toggle}
              style={({pressed}) => [styles.button, pressed && styles.pressed, (!status.isLoaded || busy) && styles.disabled]}
            >
              <Text style={styles.soundIcon}>{playing ? '■' : '▶'}</Text>
              <Text style={styles.buttonLabel}>{playing ? 'PARAR' : 'APERTE!'}</Text>
              <Text style={styles.buttonHint}>{playing ? 'Acalmar os gatos' : 'Soltar os gatos'}</Text>
            </Pressable>
          </View>
          {!!error && <Text style={styles.error} accessibilityLiveRegion="polite">{error}</Text>}
          <Text style={styles.hint}>🔊 Ajuste o volume do celular.</Text>
        </View>
        <View style={styles.footer}>
          <Text style={styles.footerText}>Feito para a resenha entre amigos.</Text>
          <Text style={styles.version}>V1.0</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

export default function App() {
  return <SafeAreaProvider><Soundboard /></SafeAreaProvider>;
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#151311' },
  content: { flexGrow: 1, alignItems: 'center', paddingHorizontal: 24, paddingVertical: 24, justifyContent: 'space-between' },
  header: { alignItems: 'center', gap: 8, paddingTop: 12 },
  brand: { fontSize: 36, fontWeight: '900', letterSpacing: -1.7, color: '#FFF6E4', textAlign: 'center' },
  accent: { color: '#FFD649' },
  subtitle: { fontSize: 15, color: '#B9AEA0', textAlign: 'center' },
  stage: { alignItems: 'center', width: '100%', gap: 18, paddingVertical: 26 },
  catDisc: { width: 144, height: 144, borderRadius: 72, backgroundColor: '#27221C', borderColor: '#493C29', borderWidth: 2, justifyContent: 'center', alignItems: 'center' },
  cat: { fontSize: 85, textAlign: 'center' },
  indicator: { color: '#FFD649', fontSize: 11, fontWeight: '800', letterSpacing: 1.2, textAlign: 'center' },
  live: { color: '#FF806A' },
  buttonBase: { width: 238, height: 248, borderRadius: 124, backgroundColor: '#701A1E', padding: 7, borderColor: '#342020', borderWidth: 3, alignItems: 'center' },
  button: { width: 218, height: 218, backgroundColor: '#D93132', borderColor: '#FF675B', borderWidth: 5, borderRadius: 109, justifyContent: 'center', alignItems: 'center', elevation: 5 },
  pressed: { transform: [{ translateY: 6 }, { scale: 0.97 }], backgroundColor: '#BA2427', elevation: 1 },
  disabled: { opacity: 0.7 },
  soundIcon: { color: '#FFF5E9', fontSize: 30, marginBottom: 6 },
  buttonLabel: { color: '#FFF5E9', fontSize: 30, fontWeight: '900' },
  buttonHint: { color: '#FFE0D8', fontSize: 13, marginTop: 7 },
  hint: { color: '#B9AEA0', fontSize: 13, textAlign: 'center' },
  error: { color: '#FFA89A', textAlign: 'center' },
  footer: { alignItems: 'center', gap: 7 },
  footerText: { color: '#B9AEA0', fontSize: 12, textAlign: 'center' },
  version: { color: '#8E8274', fontSize: 11, fontWeight: '700' }
});
