// Isla del generador: un store en memoria por isla. Nada sale del navegador.
import type { QrTypeId } from '../../data/qr-types.ts';
import { QR_TYPE_IDS } from '../../data/qr-types.ts';
import { EMPTY_INPUTS, encodePayload, type PayloadInputs } from '../../lib/payloads/encode.ts';
import { createPreview } from '../../lib/qr-renderer.ts';
import { DEFAULT_STYLE, type StyleOptions } from '../../lib/style-options.ts';

export type GeneratorStore = { type: QrTypeId; inputs: PayloadInputs; style: StyleOptions };

const PREVIEW_SIZE = 280;
const EMPTY_LABEL = 'Vista previa del código QR: sin contenido';

function isQrTypeId(value: string): value is QrTypeId {
  return (QR_TYPE_IDS as readonly string[]).includes(value);
}

export function initGenerator(root: HTMLElement): void {
  const initial = root.dataset.initialType ?? 'url';
  const store: GeneratorStore = {
    type: isQrTypeId(initial) ? initial : 'url',
    inputs: structuredClone(EMPTY_INPUTS),
    style: { ...DEFAULT_STYLE },
  };

  const previewBox = root.querySelector<HTMLElement>('[data-testid="qr-preview"]');
  const canvas = root.querySelector<HTMLElement>('[data-qr-canvas]');
  const empty = root.querySelector<HTMLElement>('[data-qr-empty]');
  const payloadOut = root.querySelector<HTMLOutputElement>('[data-testid="payload"]');
  if (!previewBox || !canvas || !empty || !payloadOut) return;

  let preview: ReturnType<typeof createPreview> | null = null;
  let frame = 0;

  const render = () => {
    frame = 0;
    const result = encodePayload(store.type, store.inputs[store.type]);

    if (result.ok) {
      const request = { data: result.value, style: store.style, size: PREVIEW_SIZE };
      if (preview) preview.update(request);
      else preview = createPreview(canvas, request);
      canvas.hidden = false;
      empty.hidden = true;
      payloadOut.textContent = result.value;
      previewBox.setAttribute('aria-label', `Vista previa del código QR: ${result.value}`);
    } else {
      preview = null;
      canvas.replaceChildren();
      canvas.hidden = true;
      empty.hidden = false;
      payloadOut.textContent = '';
      previewBox.setAttribute('aria-label', EMPTY_LABEL);
    }
  };

  const schedule = () => {
    if (frame === 0) frame = requestAnimationFrame(render);
  };

  const onFieldChange = (event: Event) => {
    const target = event.target;
    if (!(target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement)) return;
    if (target instanceof HTMLInputElement && target.type === 'radio' && target.name === 'type') {
      if (isQrTypeId(target.value)) store.type = target.value;
      schedule();
      return;
    }

    const fieldset = target.closest<HTMLElement>('[data-type-fields]');
    const type = fieldset?.dataset.typeFields;
    if (!type || !isQrTypeId(type)) return;
    const inputs = store.inputs[type] as Record<string, unknown>;
    if (!(target.name in inputs)) return;
    inputs[target.name] =
      target instanceof HTMLInputElement && target.type === 'checkbox'
        ? target.checked
        : target.value;
    schedule();
  };

  root.addEventListener('input', onFieldChange);
  root.addEventListener('change', onFieldChange);

  // Recoge valores que el navegador haya restaurado al volver a la página.
  for (const field of root.querySelectorAll<HTMLInputElement>('[data-type-fields] input')) {
    if (field.value !== '') onFieldChange({ target: field } as unknown as Event);
  }
  schedule();
}
