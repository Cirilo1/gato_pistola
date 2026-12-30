import React, { memo } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Path, SvgXml, Text as SvgText } from 'react-native-svg';
import { gatoXml, type Humor } from './gatoArte';

export const COR = {
  fundo: '#2A1AD8', raio: '#4A38FF', cartao: '#5B4BFF', dock: '#170C86', tinta: '#140A3A',
  amarelo: '#FFE03A', vermelho: '#FF3148', verde: '#2EE67A', branco: '#FFFFFF',
} as const;
export const FONTE = { meme: 'Anton_400Regular', forte: 'Rubik_800ExtraBold', media: 'Rubik_600SemiBold' } as const;

export const Gato = memo(function Gato({ humor, largura }: { humor: Humor; largura: number }) {
  return <SvgXml xml={gatoXml(humor)} width={largura} height={largura * 316 / 332} />;
});

/** Texto de meme: contorno escuro por trás do preenchimento. */
export const TextoMeme = memo(function TextoMeme({ texto, tamanho, largura, cor = COR.branco, alinhar = 'middle' }: {
  texto: string; tamanho: number; largura: number; cor?: string; alinhar?: 'start' | 'middle';
}) {
  const altura = tamanho * 1.6;
  const comum = {
    x: alinhar === 'middle' ? largura / 2 : 5, y: tamanho * 1.27,
    fontFamily: FONTE.meme, fontSize: tamanho, textAnchor: alinhar,
  } as const;
  return (
    <View accessible accessibilityRole="text" accessibilityLabel={texto}>
      <Svg width={largura} height={altura}>
        <SvgText {...comum} fill={COR.tinta} stroke={COR.tinta} strokeWidth={tamanho * 0.24} strokeLinejoin="round">{texto}</SvgText>
        <SvgText {...comum} fill={cor}>{texto}</SvgText>
      </Svg>
    </View>
  );
});

const RAIOS = Array.from({ length: 15 }, (_, i) => {
  const ponto = (graus: number) => {
    const r = graus * Math.PI / 180;
    return `${(195 + 1400 * Math.cos(r)).toFixed(1)} ${(255 + 1400 * Math.sin(r)).toFixed(1)}`;
  };
  return `M195 255 L${ponto(i * 24 + 4)} L${ponto(i * 24 + 16)}Z`;
}).join(' ');

export const Fundo = memo(function Fundo() {
  return (
    <View style={[StyleSheet.absoluteFill, { pointerEvents: 'none' }]}>
      <Svg width="100%" height="100%" viewBox="0 0 390 844" preserveAspectRatio="xMidYMin slice">
        <Path d={RAIOS} fill={COR.raio} />
      </Svg>
    </View>
  );
});

export function Coracao({ cheio, cor }: { cheio: boolean; cor: string }) {
  return (
    <Svg width={26} height={26} viewBox="0 0 24 24">
      <Path d="M12 20 C4 14 3 10 3 8 a4.5 4.5 0 0 1 9 -1 a4.5 4.5 0 0 1 9 1 c0 2 -1 6 -9 12Z" fill={cheio ? cor : 'none'} stroke={cor} strokeWidth={2.6} strokeLinejoin="round" />
    </Svg>
  );
}
