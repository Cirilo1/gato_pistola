import { Asset } from 'expo-asset';
import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';

/** Abre o menu de compartilhar do aparelho com o MP3; a pessoa escolhe o WhatsApp e o contato. */
export async function compartilharSom(source: number, nome: string) {
  if (!(await Sharing.isAvailableAsync())) throw new Error('Compartilhamento indisponível');
  const asset = await Asset.fromModule(source).downloadAsync();
  if (!asset.localUri) throw new Error('Áudio indisponível');
  const destino = new File(Paths.cache, `gato-pistola-${nome}.mp3`);
  await new File(asset.localUri).copy(destino, { overwrite: true });
  await Sharing.shareAsync(destino.uri, { mimeType: 'audio/mpeg', UTI: 'public.mp3', dialogTitle: 'Mandar o gato no zap' });
}
