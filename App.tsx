import React, { useEffect, useRef, useState } from 'react';
import { Animated, AppState, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { useAudioPlayer, useAudioPlayerStatus, setAudioModeAsync } from 'expo-audio';
import * as Haptics from 'expo-haptics';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFonts } from 'expo-font';
import { Anton_400Regular } from '@expo-google-fonts/anton/400Regular';
import { Rubik_600SemiBold } from '@expo-google-fonts/rubik/600SemiBold';
import { Rubik_800ExtraBold } from '@expo-google-fonts/rubik/800ExtraBold';
import type { Humor } from './src/gatoArte';
import { compartilharSom } from './src/compartilhar';
import { COR, Coracao, FONTE, Fundo, Gato, TextoMeme } from './src/visual';

// Para adicionar um som: coloque o MP3 em assets/sounds e inclua uma linha aqui.
// Expressões prontas e ainda sem áudio: 'risada' e 'babao'.
const CLIPS = [
  { id: 'briga', name: 'Briga de gato', humor: 'briga', legenda: 'QUEM MEXEU NO MEU ATUM?', source: require('./assets/sounds/briga-gato.mp3') },
  { id: 'revoltado', name: 'Revoltado', humor: 'revoltado', legenda: 'EU? DE BOA. (MENTIRA)', source: require('./assets/sounds/revoltado.mp3') },
  { id: 'surtado', name: 'Surtado', humor: 'surtado', legenda: '3 DA MANHÃ: HORA DE CORRER', source: require('./assets/sounds/surtado.mp3') },
  { id: 'chorao', name: 'Chorão', humor: 'chorao', legenda: 'O POTE TÁ PELA METADE', source: require('./assets/sounds/chorao.mp3') },
] as const satisfies readonly { id: string; name: string; humor: Humor; legenda: string; source: number }[];
const TEMPOS = [0, 3, 5, 10];
type ClipId = typeof CLIPS[number]['id'];
const FAVORITES_KEY = 'gato-pistola:favorites:v2';
const initialVolume = 0.7;

function useClip(source: number) {
  const player = useAudioPlayer(source, { updateInterval: 100 });
  const status = useAudioPlayerStatus(player);
  return { player, status };
}

function Soundboard() {
  // CLIPS é constante, então a ordem dos hooks nunca muda entre renderizações.
  const tracks = CLIPS.map(clip => useClip(clip.source));
  const players = useRef(tracks.map(t => t.player));
  players.current = tracks.map(t => t.player);
  const [selected, setSelected] = useState<number | null>(null);
  const [favorites, setFavorites] = useState<ClipId[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [volume, setVolume] = useState(initialVolume);
  const [loop, setLoop] = useState(false);
  const [delay, setDelay] = useState(0);
  const [countdown, setCountdown] = useState(0);
  const [pending, setPending] = useState<number | null>(null);
  const [error, setError] = useState('');
  const [info, setInfo] = useState(false);
  const [focus, setFocus] = useState(0);
  const [nivel, setNivel] = useState(10);
  const sharing = useRef(false);
  const generation = useRef(0);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const active = useRef(true);
  const scale = useRef(new Animated.Value(1)).current;
  const playing = selected !== null && tracks[selected].status.playing;

  function cancelPlayback() {
    generation.current++;
    if (timer.current !== null) { clearInterval(timer.current); timer.current = null; }
    for (const player of players.current) { try { player.pause(); } catch {} }
    setCountdown(0); setPending(null); setSelected(null);
  }

  useEffect(() => {
    let mounted = true;
    AsyncStorage.getItem(FAVORITES_KEY).then(value => {
      if (!mounted || !value) return;
      const parsed: unknown = JSON.parse(value);
      if (Array.isArray(parsed)) setFavorites(CLIPS.filter(c => parsed.includes(c.id)).map(c => c.id));
    }).catch(() => {}).finally(() => { if (mounted) setHydrated(true); });
    setAudioModeAsync({ playsInSilentMode: true, shouldPlayInBackground: false }).catch(() => {});
    const sub = AppState.addEventListener('change', state => {
      active.current = state === 'active';
      if (!active.current) cancelPlayback();
    });
    return () => {
      mounted = false; generation.current++;
      if (timer.current !== null) clearInterval(timer.current);
      sub.remove();
    };
  }, []);

  useEffect(() => {
    if (hydrated) AsyncStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites))
      .catch(() => setError('Não foi possível salvar os favoritos.'));
  }, [favorites, hydrated]);

  useEffect(() => {
    for (const player of players.current) { player.volume = volume; player.loop = loop; }
  }, [volume, loop]);

  useEffect(() => {
    if (!playing) { scale.setValue(1); return; }
    const animation = Animated.loop(Animated.sequence([
      Animated.timing(scale, { toValue: 1.12, duration: 220, useNativeDriver: Platform.OS !== 'web' }),
      Animated.timing(scale, { toValue: 1, duration: 220, useNativeDriver: Platform.OS !== 'web' }),
    ]));
    animation.start();
    return () => { animation.stop(); scale.setValue(1); };
  }, [playing, scale]);

  async function playNow(index: number, token: number) {
    if (token !== generation.current || !active.current) return;
    const player = players.current[index];
    try {
      await player.seekTo(0);
      if (token !== generation.current || !active.current) return;
      setSelected(index);
      player.play();
      if (Platform.OS !== 'web') void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy).catch(() => {});
    } catch {
      if (token === generation.current) { setSelected(null); setError('Não foi possível tocar este som. Tente novamente.'); }
    }
  }

  function trigger(index: number, force = false) {
    const wasPlaying = (selected === index && tracks[index].status.playing) || pending === index;
    cancelPlayback(); setError(''); setFocus(index);
    if (wasPlaying && !force) return;
    if (!tracks[index].status.isLoaded) { setError('Áudio carregando. Tente novamente.'); return; }
    const token = generation.current;
    if (!delay) { void playNow(index, token); return; }
    const deadline = Date.now() + delay * 1000;
    setPending(index); setCountdown(delay);
    timer.current = setInterval(() => {
      if (token !== generation.current) return;
      const remaining = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      setCountdown(remaining);
      if (!remaining) {
        if (timer.current !== null) clearInterval(timer.current);
        timer.current = null; setPending(null);
        void playNow(index, token);
      }
    }, 100);
  }
  function random() {
    const candidates = CLIPS.map((_, i) => i).filter(i => tracks[i].status.isLoaded && (!onlyFavorites || favorites.includes(CLIPS[i].id)));
    const available = candidates.filter(i => i !== selected && i !== pending);
    const pool = available.length ? available : candidates;
    if (pool.length) trigger(pool[Math.floor(Math.random() * pool.length)], true);
  }
  const visible = CLIPS.map((clip, index) => ({ clip, index })).filter(({clip}) => !onlyFavorites || favorites.includes(clip.id));
  const { width, height } = useWindowDimensions();
  const inner = Math.min(width, 480) - 32;
  const clip = CLIPS[focus];
  const fav = favorites.includes(clip.id);
  const nivelNome = nivel >= 100 ? 'PISTOLA TOTAL' : nivel >= 70 ? 'Vai dar ruim' : nivel >= 40 ? 'Bufando' : 'De boa';

  function apertarGato() {
    setNivel(n => (n >= 100 ? 10 : n + 10));
    trigger(focus, true);
  }
  function parar() { cancelPlayback(); setNivel(10); }
  async function mandar() {
    if (sharing.current) return;
    sharing.current = true; setError('');
    try { await compartilharSom(clip.source, clip.id); }
    catch { setError(Platform.OS === 'web' ? 'O envio funciona só no aplicativo do celular.' : 'Não foi possível compartilhar este som.'); }
    finally { sharing.current = false; }
  }
  return (
    <View style={s.safe}>
      <Fundo />
      <SafeAreaView style={s.fill}>
      <StatusBar style="light" />
      <ScrollView contentContainerStyle={s.content}>
        <View style={s.header}>
          <View style={s.logo}><TextoMeme texto="GATO PISTOLA" tamanho={Math.min(38, (inner - 118) / 5.35)} largura={inner - 110} cor={COR.amarelo} alinhar="start" /></View>
          <Pressable accessibilityRole="button" accessibilityLabel="Mostrar só os favoritos" accessibilityState={{selected: onlyFavorites}} onPress={() => setOnlyFavorites(v => !v)} style={[s.round, onlyFavorites && s.on]}><Coracao cheio={onlyFavorites} cor={COR.tinta} /></Pressable>
          <Pressable accessibilityRole="button" accessibilityLabel="Sobre o aplicativo" onPress={() => setInfo(true)} style={s.round}><Text style={s.infoText}>i</Text></Pressable>
        </View>

        <View accessibilityLiveRegion="polite"><TextoMeme texto={pending !== null ? 'SURTO EM ' + countdown + 's' : clip.legenda} tamanho={inner < 340 ? 23 : 26} largura={inner} /></View>
        <Pressable accessibilityRole="button" accessibilityLabel={'Apertar o gato: ' + clip.name} onPress={apertarGato} style={({pressed}) => [s.cat, pressed && s.catPressed]}>
          <Animated.View style={{transform: [{scale}]}}><Gato humor={clip.humor} largura={Math.max(170, Math.min(280, inner * 0.8, height * 0.26))} /></Animated.View>
        </Pressable>

        <View style={s.levelRow}>
          <Pressable accessibilityRole="button" accessibilityLabel={fav ? 'Remover ' + clip.name + ' dos favoritos' : 'Favoritar ' + clip.name} accessibilityState={{disabled: !hydrated, selected: fav}} disabled={!hydrated} onPress={() => setFavorites(prev => prev.includes(clip.id) ? prev.filter(id => id !== clip.id) : [...prev, clip.id])} style={s.square}><Coracao cheio={fav} cor="#E3123C" /></Pressable>
          <View style={s.level}>
            <View style={s.levelText}><Text style={s.label}>Nível de pistola</Text><Text style={s.label}>{nivelNome}</Text></View>
            <View style={s.meter}><View style={[s.meterFill, {width: `${nivel}%`}]} /></View>
          </View>
          <Pressable accessibilityRole="button" accessibilityLabel="Parar ou cancelar som" onPress={parar} style={[s.square, s.stop]}><View style={s.stopIcon} /></Pressable>
        </View>

        <View style={s.grid}>
          {visible.map(({clip: item, index}) => {
            const on = (playing && selected === index) || pending === index;
            return <Pressable key={item.id} accessibilityRole="button" accessibilityLabel={(on ? 'Parar ' : 'Tocar ') + item.name} accessibilityState={{selected: focus === index}} disabled={!tracks[index].status.isLoaded} onPress={() => trigger(index)} style={({pressed}) => [s.card, focus === index && s.on, pressed && s.pressed]}>
              <Gato humor={item.humor} largura={78} />
              <Text style={[s.cardText, focus === index && s.textOn]}>{!tracks[index].status.isLoaded ? 'Carregando' : on ? 'Parar' : item.name}</Text>
            </Pressable>;
          })}
        </View>
        {visible.length === 0 && <Text style={s.empty}>Escolha um som e toque no coração ao lado do nível de pistola para guardá-lo aqui.</Text>}

        <View style={s.row}>
          <Pressable accessibilityRole="button" disabled={!visible.length} onPress={random} style={({pressed}) => [s.big, {backgroundColor: COR.amarelo}, !visible.length && s.disabled, pressed && s.pressed]}><Text style={s.bigText}>MIAU ALEATÓRIO</Text></Pressable>
          <Pressable accessibilityRole="button" accessibilityHint="Abre o menu de compartilhar com o áudio escolhido" onPress={mandar} style={({pressed}) => [s.big, {backgroundColor: COR.verde}, pressed && s.pressed]}><Text style={s.bigText}>MANDAR NO ZAP</Text></Pressable>
        </View>
        {!!error && <Text style={s.error} accessibilityLiveRegion="polite">{error}</Text>}
        <View style={s.row}>
          <Pressable accessibilityRole="button" accessibilityHint="Aumenta 10 por cento; depois de 100 volta a zero" onPress={() => setVolume(v => v >= 1 ? 0 : Math.round((v + 0.1) * 10) / 10)} style={s.dock}><Text style={s.dockText}>Volume {Math.round(volume * 100)}%</Text></Pressable>
          <Pressable accessibilityRole="switch" accessibilityState={{checked: loop}} onPress={() => setLoop(v => !v)} style={[s.dock, loop && s.on]}><Text style={[s.dockText, loop && s.textOn]}>Repetir: {loop ? 'sim' : 'não'}</Text></Pressable>
          <Pressable accessibilityRole="button" accessibilityLabel={'Temporizador: ' + (delay ? delay + ' segundos' : 'agora')} onPress={() => { if (pending !== null) cancelPlayback(); setDelay(d => TEMPOS[(TEMPOS.indexOf(d) + 1) % TEMPOS.length]); }} style={[s.dock, delay > 0 && s.on]}><Text style={[s.dockText, delay > 0 && s.textOn]}>Tocar: {delay ? delay + 's' : 'agora'}</Text></Pressable>
        </View>
      </ScrollView>
      </SafeAreaView>
      <Modal transparent visible={info} animationType="fade" onRequestClose={() => setInfo(false)}>
        <View style={s.modalBackdrop}><View style={s.modal}>
          <Text style={s.modalTitle}>Sobre o Gato Pistola</Text>
          <Text style={s.modalText}>Versão 3.0.0. Sons locais, sem cadastro ou acesso ao microfone. Os favoritos ficam salvos neste dispositivo. Ao mandar um som, você escolhe o aplicativo e quem recebe. Use com respeito aos outros e aos animais.</Text>
          <Pressable accessibilityRole="button" onPress={() => setInfo(false)} style={[s.big, s.modalButton]}><Text style={s.bigText}>FECHAR</Text></Pressable>
        </View></View>
      </Modal>
    </View>
  );
}
export default function App() {
  const [loaded, fontError] = useFonts({ Anton_400Regular, Rubik_600SemiBold, Rubik_800ExtraBold });
  if (!loaded && !fontError) return <View style={s.safe} />;
  return <SafeAreaProvider><Soundboard /></SafeAreaProvider>;
}

const borda = { borderWidth: 3, borderColor: COR.tinta } as const;
const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COR.fundo }, fill: { flex: 1 },
  content: { width: '100%', maxWidth: 480, alignSelf: 'center', paddingHorizontal: 16, paddingTop: 8, paddingBottom: 20, gap: 10 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 8 }, logo: { flex: 1, transform: [{ rotate: '-2deg' }] },
  round: { ...borda, width: 46, height: 46, borderRadius: 23, backgroundColor: COR.branco, alignItems: 'center', justifyContent: 'center' },
  infoText: { fontFamily: FONTE.forte, fontSize: 22, color: COR.tinta },
  cat: { alignSelf: 'center' }, catPressed: { transform: [{ scaleX: 1.08 }, { scaleY: 0.88 }] },
  levelRow: { flexDirection: 'row', alignItems: 'center', gap: 10 }, level: { flex: 1, gap: 4 }, levelText: { flexDirection: 'row', justifyContent: 'space-between' },
  label: { fontFamily: FONTE.forte, fontSize: 14, color: COR.branco },
  meter: { ...borda, height: 24, borderRadius: 12, backgroundColor: COR.branco, overflow: 'hidden' }, meterFill: { height: '100%', backgroundColor: COR.vermelho },
  square: { ...borda, width: 50, height: 50, borderRadius: 16, backgroundColor: COR.branco, alignItems: 'center', justifyContent: 'center' },
  stop: { backgroundColor: COR.vermelho }, stopIcon: { width: 18, height: 18, borderRadius: 3, backgroundColor: COR.branco },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  card: { ...borda, flexBasis: '45%', flexGrow: 1, borderRadius: 20, backgroundColor: COR.cartao, alignItems: 'center', paddingVertical: 8, gap: 2 },
  cardText: { fontFamily: FONTE.forte, fontSize: 15, color: COR.branco }, on: { backgroundColor: COR.amarelo }, textOn: { color: COR.tinta },
  pressed: { transform: [{ translateY: 3 }] }, disabled: { opacity: 0.4 },
  empty: { fontFamily: FONTE.media, fontSize: 15, lineHeight: 22, color: COR.branco, textAlign: 'center', padding: 16 },
  row: { flexDirection: 'row', gap: 10 },
  big: { ...borda, borderBottomWidth: 8, flex: 1, minHeight: 62, borderRadius: 20, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 6 },
  bigText: { fontFamily: FONTE.meme, fontSize: 20, lineHeight: 30, color: COR.tinta },
  dock: { flex: 1, minHeight: 48, borderRadius: 16, backgroundColor: COR.dock, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4 },
  dockText: { fontFamily: FONTE.media, fontSize: 14, color: COR.branco, textAlign: 'center' },
  error: { fontFamily: FONTE.media, fontSize: 14, color: COR.branco, textAlign: 'center' },
  modalBackdrop: { flex: 1, backgroundColor: '#000B', justifyContent: 'center', alignItems: 'center', padding: 24 },
  modal: { ...borda, maxWidth: 440, width: '100%', borderRadius: 24, backgroundColor: COR.branco, padding: 24, gap: 16 },
  modalTitle: { fontFamily: FONTE.forte, fontSize: 21, color: COR.tinta }, modalText: { fontFamily: FONTE.media, fontSize: 15, lineHeight: 23, color: COR.tinta },
  modalButton: { flex: 0, backgroundColor: COR.amarelo },
});
