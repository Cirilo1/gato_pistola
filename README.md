# Gato Pistola — V3.0 😾

Soundboard de meme, para usar entre amigos. React Native + TypeScript + Expo SDK 58.
- Toque no gato ou em um dos quatro cartões para tocar; use o botão vermelho para interromper.
- Cada reprodução começa do início. O áudio toca localmente, sem internet quando o aplicativo está instalado.
- Animação e vibração no toque (quando suportada pelo aparelho).
- Não utiliza microfone, servidor, cadastro ou anúncios.

## 1. Requisitos (Windows)

- Node.js 24 LTS: https://nodejs.org/ (instale com npm e PATH).
- VS Code: https://code.visualstudio.com/
- Celular com Expo Go compatível com SDK 58: https://expo.dev/go
- Computador e celular na mesma rede Wi-Fi.

Feche e reabra o terminal após instalar o Node. Em um Prompt de Comando (cmd):
```bat
node -v
npm -v
```

## 2. Instalação e execução

1. Clone o repositório ou atualize sua cópia existente conforme as instruções V2 abaixo.
2. Abra a pasta GatoPistola no VS Code (Arquivo > Abrir Pasta).
3. Abra Terminal > Novo Terminal; selecione Command Prompt se o PowerShell bloquear scripts.
4. Execute:
```bat
npm ci
npm start
```
Alternativa: execute INSTALAR.bat e depois INICIAR.bat.
Não é necessário rodar create-expo-app novamente. A primeira instalação depende da internet.

5. Android: abra Expo Go e escaneie o QR mostrado no terminal.
   iOS: abra a câmera e escaneie o QR. Se solicitado, use a mesma conta Expo
   no CLI (`npx expo login`) e no Expo Go.
6. Ajuste o volume de mídia do aparelho e toque no botão.
7. Ctrl+C no terminal encerra o servidor.

## 3. Trocar pelo seu áudio

O efeito sonoro original incluído foi gerado por IA para o teste; não é o áudio de um vídeo específico.
Consiga um MP3 que você tenha autorização para reutilizar, inclusive se ele vier de um vídeo.
Não basta renomear um MP4 para MP3: converta para MP3 de verdade.

1. Pare o Expo (Ctrl+C).
2. Abra a pasta `assets/sounds`.
3. Substitua o arquivo `briga-gato.mp3` por seu MP3, com EXATAMENTE o mesmo nome.
4. Execute `npx expo start --clear` e escaneie novamente.
Não é preciso editar código.

## 4. Solução de problemas

- QR não conecta: mesma rede, permita Node.js na rede privada no Firewall do Windows.
  Se a rede impedir conexões locais, use `npx expo start --tunnel` (requer internet).
- Expo Go incompatível: use a versão SDK 58 indicada em https://expo.dev/go,
  ou faça um development build compatível do projeto.
- Sem áudio: verifique o volume de mídia, Bluetooth e se o MP3 abre em um player.
- PowerShell bloqueou npm.ps1: use o Prompt de Comando (cmd) ou `npm.cmd`.
- Erro de cache: pare o servidor e execute `npx expo start --clear`.
- Falha na instalação: confira a versão do Node, conexão de internet e execute novamente npm ci.

## 5. Estrutura

```text
GatoPistola/
  App.tsx                         # Interface e lógica
  src/                            # Desenho do gato, visual e compartilhamento
  index.ts                        # Entrada do app
  app.json                        # Configuração do Expo
  package.json                    # Dependências e comandos
  package-lock.json               # Versões reproduzíveis
  tsconfig.json
  assets/
    icon.png
    android-icon-foreground.png
    sounds/briga-gato.mp3
  INSTALAR.bat
  INICIAR.bat
  README.md
```

## 6. Validação / evolução

```sh
npm run typecheck
npx expo export --platform android
```

Expo Go é para desenvolvimento. Um APK independente pode ser criado posteriormente
com EAS Build. Este ZIP contém o código-fonte, não um APK.
Documentação: https://docs.expo.dev/get-started/start-developing/

## V3.0.0 — visual de meme

- Gato original desenhado em SVG, com uma expressão para cada som. Toque nele para tocar e subir o "Nível de pistola".
- Legenda de meme por som e visual novo (fontes Anton e Rubik, licença OFL).
- "Mandar no zap" abre o menu de compartilhar do aparelho com o MP3 do som escolhido (não funciona no navegador).
- O coração do topo filtra os favoritos; o coração ao lado do nível favorita o som atual. Favoritos da V2 são mantidos.
- Volume, repetição e temporizador ficam em botões no fim da tela: cada toque avança para o próximo valor.
- As expressões `risada` e `babao` estão prontas em `src/gatoArte.ts`, sem áudio. Para usar, adicione o MP3 e uma linha em `CLIPS`, no `App.tsx`.
- Usa versionCode 3. O ícone ainda é o da V2.

Para testar: `git switch develop/v3.0`, `npm.cmd ci` e `npx.cmd expo start --lan`.

## V2.0.0 — mesa de sons

- Quatro efeitos locais: Briga de gato (original da V1), Revoltado, Surtado e Chorão.
- Miau aleatório, favoritos persistidos no aparelho, temporizador (agora, 3, 5 ou 10 s), repetição e volume.
- O botão quadrado vermelho para o som e cancela o temporizador. Um novo som interrompe o anterior.
- Sem cadastro, servidor próprio, acesso ao microfone ou reprodução em segundo plano.
- Os três novos efeitos foram gerados por IA; o arquivo original foi preservado. Verifique se você tem autorização para distribuir todos os áudios antes de publicar.

### Atualizar uma cópia existente (Windows PowerShell)

Com a pasta de trabalho limpa, para testar a branch da V2:

```powershell
git fetch origin
git switch --track origin/develop/v2.0
npm.cmd ci
npx.cmd expo start --web
```

Se a branch local já existir, use `git switch develop/v2.0` e `git pull --ff-only`.
Para iniciar no Expo Go de Android, use `npx.cmd expo start --lan` e escaneie o QR pelo Expo Go (mesma rede Wi-Fi; versão compatível com o SDK do projeto).

### Validação e builds

```powershell
npm.cmd run typecheck
npx.cmd expo export --platform android
npx.cmd eas-cli@latest build --platform android --profile preview
```

O perfil preview produz APK para teste. O perfil production gera AAB para envio à Play Console:

```powershell
npx.cmd eas-cli@latest build --platform android --profile production
```

A V2 usa versionCode 2. Se existir um build publicado com código maior ou igual, aumente-o antes de enviar.
O projeto EAS e identificador Android existentes foram preservados. O build para distribuição e a publicação
não são automáticos; revise os requisitos da Play Console, direitos dos sons e política de privacidade.
No navegador, políticas de reprodução automática podem limitar disparos com temporizador.

## Gerar o app pelo GitHub (sem EAS)

O workflow *Gerar app Android* roda a cada envio para uma branch `develop/v*`:

- sem os segredos da chave, gera `apk-de-teste`;
- com os segredos `KEYSTORE_BASE64` e `KEYSTORE_PASSWORD`, gera `aab-play-store`, assinado para a Play Console.

O versionCode do AAB é o de `app.json` somado ao número da execução, então aumenta sozinho a cada execução.
A chave precisa ter o alias `upload` e nunca deve ir para o repositório.
