import React, { useEffect, useRef, useState } from 'react';
import { Animated, AppState, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { useAudioPlayer, useAudioPlayerStatus, setAudioModeAsync } from 'expo-audio';
import * as Haptics from 'expo-haptics';
import AsyncStorage from '@react-native-async-storage/async-storage';

const CLIPS = [
  { id: 'briga', name: 'Briga de gato', emoji: '😾', color: '#FF675B', source: require('./assets/sounds/briga-gato.mp3') },
  { id: 'revoltado', name: 'Revoltado', emoji: '😼', color: '#FFD649', source: require('./assets/sounds/revoltado.mp3') },
  { id: 'surtado', name: 'Surtado', emoji: '🙀', color: '#9DD9FA', source: require('./assets/sounds/surtado.mp3') },
  { id: 'chorao', name: 'Chorão', emoji: '😿', color: '#D6B1FF', source: require('./assets/sounds/chorao.mp3') },
] as const;
type ClipId = typeof CLIPS[number]['id'];
const FAVORITES_KEY = 'gato-pistola:favorites:v2';
const initialVolume = 0.7;

function useClip(source: number) {
  const player = useAudioPlayer(source, { updateInterval: 100 });
  const status = useAudioPlayerStatus(player);
  return { player, status };
}

function Soundboard() {
  const briga = useClip(CLIPS[0].source);
  const revoltado = useClip(CLIPS[1].source);
  const surtado = useClip(CLIPS[2].source);
  const chorao = useClip(CLIPS[3].source);
  const tracks = [briga, revoltado, surtado, chorao];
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
    cancelPlayback(); setError('');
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
  const current = pending ?? (playing ? selected : null);
  return (
    <SafeAreaView style={s.safe}>
      <StatusBar style="light" />
      <ScrollView contentContainerStyle={s.content}>
        <View style={s.header}>
          <View><Text style={s.brand}>GATO<Text style={s.yellow}> PISTOLA</Text></Text><Text style={s.sub}>Aperte e solte a confusão.</Text></View>
          <Pressable accessibilityRole="button" accessibilityLabel="Sobre o aplicativo" onPress={() => setInfo(true)} style={s.info}><Text style={s.infoText}>ⓘ</Text></Pressable>
        </View>
        <View style={s.hero}>
          <Animated.Text style={[s.heroCat, {transform: [{scale}]}]}>{current !== null ? CLIPS[current].emoji : '😾'}</Animated.Text>
          <View style={s.heroText}>
            <Text style={s.live} accessibilityLiveRegion="polite">{pending !== null ? 'DISPARO EM ' + countdown + 's' : playing ? '●  TOCANDO' : '●  PRONTO PRA ZOEIRA'}</Text>
            <Text style={s.heroTitle}>{current !== null ? CLIPS[current].name : 'Solte os gatos!'}</Text>
          </View>
          <Pressable accessibilityRole="button" accessibilityLabel="Parar ou cancelar som" onPress={cancelPlayback} style={s.stop}><Text style={s.stopText}>■</Text></Pressable>
        </View>
        <View style={s.filters}>
          <Pressable accessibilityRole="button" accessibilityState={{selected: !onlyFavorites}} onPress={() => setOnlyFavorites(false)} style={[s.chip, !onlyFavorites && s.chipOn]}><Text style={[s.chipText, !onlyFavorites && s.chipTextOn]}>Todos</Text></Pressable>
          <Pressable accessibilityRole="button" accessibilityState={{selected: onlyFavorites}} onPress={() => setOnlyFavorites(true)} style={[s.chip, onlyFavorites && s.chipOn]}><Text style={[s.chipText, onlyFavorites && s.chipTextOn]}>★ Favoritos</Text></Pressable>
        </View>
        <View style={s.grid}>
          {visible.map(({clip, index}) => {
            const on = (playing && selected === index) || pending === index;
            const fav = favorites.includes(clip.id);
            return <View key={clip.id} style={[s.card, on && {borderColor: clip.color}]}>
              <Pressable accessibilityRole="button" accessibilityLabel={fav ? 'Remover ' + clip.name + ' dos favoritos' : 'Favoritar ' + clip.name} accessibilityState={{disabled: !hydrated}} disabled={!hydrated} onPress={() => setFavorites(prev => prev.includes(clip.id) ? prev.filter(id => id !== clip.id) : [...prev, clip.id])} style={s.star}><Text style={[s.starText, fav && s.yellow]}>{fav ? '★' : '☆'}</Text></Pressable>
              <Pressable accessibilityRole="button" accessibilityLabel={(on ? 'Parar ' : 'Tocar ') + clip.name} disabled={!tracks[index].status.isLoaded} onPress={() => trigger(index)} style={({pressed}) => [s.clip, pressed && {opacity: 0.65}]}>
                <Text style={s.emoji}>{clip.emoji}</Text><Text style={s.clipName}>{clip.name}</Text>
                <View style={[s.playPill, {backgroundColor: clip.color}]}><Text style={s.playText}>{on ? '■  PARAR' : tracks[index].status.isLoaded ? '▶  TOCAR' : 'CARREGANDO'}</Text></View>
              </Pressable>
            </View>;
          })}
        </View>
        {visible.length === 0 && <Text style={s.empty}>Toque na estrela de um som para adicioná-lo aqui.</Text>}
        <Pressable accessibilityRole="button" disabled={!visible.length} onPress={random} style={[s.random, !visible.length && {opacity: 0.4}]}><Text style={s.randomText}>🎲  MIAU ALEATÓRIO</Text></Pressable>
        <View style={s.settings}>
          <Text style={s.section}>CONTROLES</Text>
          <View style={s.settingRow}>
            <View><Text style={s.label}>Volume</Text><Text style={s.muted}>{Math.round(volume * 100)}%</Text></View>
            <View style={s.controls}>
              <Pressable accessibilityRole="button" accessibilityLabel="Diminuir volume" onPress={() => setVolume(v => Math.max(0, Math.round((v - 0.1) * 10) / 10))} style={s.square}><Text style={s.controlText}>−</Text></Pressable>
              <View style={s.meter}><View style={[s.meterFill, {width: (volume * 100) + '%'}]} /></View>
              <Pressable accessibilityRole="button" accessibilityLabel="Aumentar volume" onPress={() => setVolume(v => Math.min(1, Math.round((v + 0.1) * 10) / 10))} style={s.square}><Text style={s.controlText}>+</Text></Pressable>
            </View>
          </View>
          <View style={s.settingRow}>
            <View><Text style={s.label}>Repetição</Text><Text style={s.muted}>Toque em loop</Text></View>
            <Pressable accessibilityRole="switch" accessibilityState={{checked: loop}} onPress={() => setLoop(v => !v)} style={[s.switch, loop && s.chipOn]}><Text style={[s.chipText, loop && s.chipTextOn]}>{loop ? 'LIGADO' : 'DESLIGADO'}</Text></Pressable>
          </View>
          <Text style={s.label}>Temporizador</Text>
          <View style={s.controls}>{[0, 3, 5, 10].map(n => <Pressable key={n} accessibilityRole="button" accessibilityState={{selected: delay === n}} onPress={() => { if (pending !== null) cancelPlayback(); setDelay(n); }} style={[s.timer, delay === n && s.chipOn]}><Text style={[s.chipText, delay === n && s.chipTextOn]}>{n ? n + 's' : 'Agora'}</Text></Pressable>)}</View>
        </View>
        {!!error && <Text style={s.error} accessibilityLiveRegion="polite">{error}</Text>}
        <Text style={s.footer}>Gato Pistola • V2.0 · Feito para a resenha</Text>
      </ScrollView>
      <Modal transparent visible={info} animationType="fade" onRequestClose={() => setInfo(false)}>
        <View style={s.modalBackdrop}><View style={s.modal}>
          <Text style={s.heroTitle}>Sobre o Gato Pistola</Text>
          <Text style={s.sub}>Versão 2.0.0. Sons locais, sem cadastro ou acesso ao microfone. Os favoritos ficam salvos neste dispositivo. Use com respeito aos outros e aos animais.</Text>
          <Pressable accessibilityRole="button" onPress={() => setInfo(false)} style={s.random}><Text style={s.randomText}>FECHAR</Text></Pressable>
        </View></View>
      </Modal>
    </SafeAreaView>
  );
}
export default function App() { return <SafeAreaProvider><Soundboard /></SafeAreaProvider>; }

const s = StyleSheet.create({
  safe:{flex:1,backgroundColor:'#151311'},content:{width:'100%',maxWidth:620,alignSelf:'center',padding:18,paddingBottom:28,gap:16},
  header:{flexDirection:'row',justifyContent:'space-between',alignItems:'center',gap:12},brand:{fontSize:29,fontWeight:'900',letterSpacing:-1.1,color:'#FFF6E4'},yellow:{color:'#FFD649'},sub:{color:'#B9AEA0',fontSize:14,lineHeight:21},info:{padding:12},infoText:{color:'#FFD649',fontSize:25},
  hero:{flexDirection:'row',alignItems:'center',gap:12,borderRadius:23,padding:16,backgroundColor:'#29211B',borderWidth:1,borderColor:'#483A2A'},heroCat:{fontSize:53},heroText:{flex:1,gap:4},live:{color:'#FFD649',fontSize:11,fontWeight:'800',letterSpacing:0.6},heroTitle:{color:'#FFF6E4',fontSize:20,fontWeight:'900'},stop:{backgroundColor:'#D93132',width:48,height:48,borderRadius:14,alignItems:'center',justifyContent:'center'},stopText:{color:'#FFF6E4',fontSize:22},
  filters:{flexDirection:'row',gap:8},chip:{borderRadius:22,paddingVertical:11,paddingHorizontal:17,backgroundColor:'#2C2723'},chipOn:{backgroundColor:'#FFD649'},chipText:{color:'#E6DCD0',fontWeight:'700',fontSize:13},chipTextOn:{color:'#211A10'},
  grid:{flexDirection:'row',flexWrap:'wrap',gap:12},card:{flexBasis:'46%',flexGrow:1,minWidth:130,backgroundColor:'#221F1C',borderRadius:22,borderWidth:1,borderColor:'#39312A'},star:{alignSelf:'flex-end',paddingHorizontal:14,paddingVertical:7},starText:{color:'#AC9D8C',fontSize:27},clip:{alignItems:'center',paddingHorizontal:12,paddingBottom:14,gap:9},emoji:{fontSize:58},clipName:{color:'#FFF6E4',fontWeight:'800',fontSize:17,textAlign:'center'},playPill:{borderRadius:12,paddingVertical:10,alignSelf:'stretch',alignItems:'center'},playText:{color:'#211A10',fontSize:12,fontWeight:'900'},
  random:{backgroundColor:'#FFD649',borderRadius:15,padding:16,alignItems:'center'},randomText:{color:'#211A10',fontWeight:'900',fontSize:15},empty:{color:'#B9AEA0',textAlign:'center',padding:20},
  settings:{backgroundColor:'#221F1C',borderRadius:20,borderColor:'#39312A',borderWidth:1,padding:16,gap:14},section:{fontSize:12,color:'#FFD649',fontWeight:'900',letterSpacing:1.2},settingRow:{flexDirection:'row',justifyContent:'space-between',alignItems:'center',gap:8,paddingBottom:12,borderBottomColor:'#39312A',borderBottomWidth:1},label:{color:'#FFF6E4',fontWeight:'800',fontSize:15},muted:{color:'#B9AEA0',fontSize:12,marginTop:4},controls:{flexDirection:'row',alignItems:'center',gap:7},square:{width:38,height:38,borderRadius:11,backgroundColor:'#38302A',alignItems:'center',justifyContent:'center'},controlText:{color:'#FFD649',fontSize:23,fontWeight:'900'},meter:{height:8,width:65,borderRadius:4,backgroundColor:'#51463D',overflow:'hidden'},meterFill:{backgroundColor:'#FFD649',height:8},switch:{backgroundColor:'#38302A',padding:12,borderRadius:12},timer:{flex:1,backgroundColor:'#38302A',paddingVertical:12,borderRadius:10,alignItems:'center'},footer:{textAlign:'center',color:'#A99C8D',fontSize:12},error:{color:'#FFA89A',textAlign:'center'},modalBackdrop:{flex:1,backgroundColor:'#000B',justifyContent:'center',alignItems:'center',padding:24},modal:{maxWidth:440,width:'100%',borderRadius:24,backgroundColor:'#29211B',padding:24,gap:18},
});
