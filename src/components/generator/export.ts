// Descargas PNG/SVG y copia al portapapeles. Todo se genera en el navegador.
import { encodePayload } from '../../lib/payloads/encode.ts';
import { exportBlob } from '../../lib/qr-renderer.ts';
import type { GeneratorStore } from './generator-client.ts';

async function blobFor(store: GeneratorStore, extension: 'png' | 'svg'): Promise<Blob> {
  const result = encodePayload(store.type, store.inputs[store.type]);
  if (!result.ok) throw new Error('El contenido no es válido.');
  return exportBlob(
    { data: result.value, style: store.style, size: store.style.exportSize },
    extension,
  );
}

const REVOKE_DELAY_MS = 60_000;

export function fileName(store: GeneratorStore, extension: 'png' | 'svg'): string {
  return `qrapido-${store.type}.${extension}`;
}

/** Genera el archivo y lo descarga; devuelve el nombre usado. */
export async function downloadQr(store: GeneratorStore, extension: 'png' | 'svg'): Promise<string> {
  const blob = await blobFor(store, extension);
  const name = fileName(store, extension);
  const href = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = href;
  link.download = name;
  link.hidden = true;
  document.body.append(link);
  link.click();
  link.remove();
  // Liberar el blob de inmediato cancela la descarga cuando el navegador va lento: se deja un
  // margen amplio antes de revocarlo.
  setTimeout(() => URL.revokeObjectURL(href), REVOKE_DELAY_MS);
  return name;
}

export async function copyQr(store: GeneratorStore): Promise<void> {
  const blob = await blobFor(store, 'png');
  await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
}

export function canCopy(): boolean {
  return typeof ClipboardItem !== 'undefined' && !!navigator.clipboard?.write;
}
