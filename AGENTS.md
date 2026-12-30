# Gato Pistola v3.0
Aplicativo React Native + Expo, mesa de sons offline.
- App.tsx: interface, reprodução, temporizador, favoritos e controles.
- src/gatoArte.ts: desenho original do gato e suas expressões; src/visual.tsx: cores, fontes e peças visuais.
- src/compartilhar.ts: envio do MP3 pelo menu de compartilhar do aparelho (compartilhar.web.ts é o substituto no navegador).
- assets/sounds/: efeitos sonoros locais; preserve briga-gato.mp3 ao adicionar novos sons.
- Não solicite acesso ao microfone, não adicione servidor ou coleta de dados sem aprovação.
- Instale bibliotecas nativas compatíveis via npx expo install.
- Antes de entregar alterações: npm run typecheck e npx expo export --platform android.
- Trabalhe em branch separada e preserve main estável.
