// Isla del generador: un store en memoria por isla. Nada sale del navegador.
import type { QrTypeId } from '../../data/qr-types.ts';
import { QR_TYPE_IDS } from '../../data/qr-types.ts';
import { EMPTY_INPUTS, encodePayload, type PayloadInputs } from '../../lib/payloads/encode.ts';
import { parseMapsLink } from '../../lib/payloads/maps-link.ts';
import type { FieldErrors } from '../../lib/payloads/result.ts';
import { createPreview } from '../../lib/qr-renderer.ts';
import { assessScannability } from '../../lib/scannability.ts';
import { DEFAULT_STYLE, resolveEcc, type StyleOptions } from '../../lib/style-options.ts';
import { initCustomize } from './customize-client.ts';
import { canCopy, copyQr, downloadQr } from './export.ts';
import { errorId, TEXTO_MAX, warningId } from './fields.ts';

export type GeneratorStore = { type: QrTypeId; inputs: PayloadInputs; style: StyleOptions };

type FieldElement = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;

const PREVIEW_SIZE = 280;
const EMPTY_LABEL = 'Vista previa del código QR: sin contenido';
const GEO_DENIED =
  'No diste permiso para usar tu ubicación. Escribe las coordenadas o pega un enlace de Google Maps.';
const GEO_FAILED = 'No pudimos obtener tu ubicación. Intenta de nuevo o escribe las coordenadas.';
const GEO_BUSY = 'Buscando tu ubicación…';

function isQrTypeId(value: string | undefined): value is QrTypeId {
  return value !== undefined && (QR_TYPE_IDS as readonly string[]).includes(value);
}

function isField(target: EventTarget | null): target is FieldElement {
  return (
    target instanceof HTMLInputElement ||
    target instanceof HTMLSelectElement ||
    target instanceof HTMLTextAreaElement
  );
}

function fieldValue(field: FieldElement): string | boolean {
  return field instanceof HTMLInputElement && field.type === 'checkbox'
    ? field.checked
    : field.value;
}

export function initGenerator(root: HTMLElement): void {
  const initial = root.dataset.initialType;
  const store: GeneratorStore = {
    type: isQrTypeId(initial) ? initial : 'url',
    inputs: structuredClone(EMPTY_INPUTS),
    style: { ...DEFAULT_STYLE },
  };

  const previewBox = root.querySelector<HTMLElement>('[data-testid="qr-preview"]');
  const canvas = root.querySelector<HTMLElement>('[data-qr-canvas]');
  const empty = root.querySelector<HTMLElement>('[data-qr-empty]');
  const payloadOut = root.querySelector<HTMLOutputElement>('[data-testid="payload"]');
  const findingsList = root.querySelector<HTMLUListElement>('[data-testid="scan-findings"]');
  const eccOut = root.querySelector<HTMLOutputElement>('[data-testid="ecc-effective"]');
  if (!previewBox || !canvas || !empty || !payloadOut) return;

  const fieldsets = new Map<QrTypeId, HTMLFieldSetElement>();
  for (const fieldset of root.querySelectorAll<HTMLFieldSetElement>('fieldset[data-type]')) {
    const type = fieldset.dataset.type;
    if (isQrTypeId(type)) fieldsets.set(type, fieldset);
  }

  const copyButton = root.querySelector<HTMLButtonElement>('[data-copy]');
  if (copyButton && !canCopy()) copyButton.hidden = true;
  const exportButtons = [
    ...root.querySelectorAll<HTMLButtonElement>('[data-export]'),
    ...(copyButton && !copyButton.hidden ? [copyButton] : []),
  ];
  const exportStatus = root.querySelector<HTMLElement>('[data-export-status]');
  let exportReady = false;
  let busy = false;
  const syncExportButtons = () => {
    for (const button of exportButtons) button.disabled = !exportReady || busy;
  };
  const announce = (message: string) => {
    if (exportStatus) exportStatus.textContent = message;
  };

  // Campos que ya perdieron el foco o cambiaron: solo ellos muestran errores.
  const touched = new Set<string>();
  let preview: ReturnType<typeof createPreview> | null = null;
  let frame = 0;

  const inputsOf = (type: QrTypeId) => store.inputs[type] as Record<string, string | boolean>;

  const showFieldMessages = (type: QrTypeId, errors: FieldErrors, warnings: FieldErrors) => {
    const fieldset = fieldsets.get(type);
    if (!fieldset) return;
    for (const name of Object.keys(inputsOf(type))) {
      const field = fieldset.querySelector<FieldElement>(`[name="${name}"]`);
      const errorEl = root.querySelector<HTMLElement>(`#${errorId(type, name)}`);
      const warnEl = root.querySelector<HTMLElement>(`#${warningId(type, name)}`);
      const message = touched.has(`${type}.${name}`) ? errors[name] : undefined;

      if (field && errorEl) {
        const base = field.dataset.describedbyBase ?? '';
        if (message) {
          errorEl.textContent = message;
          errorEl.hidden = false;
          field.setAttribute('aria-invalid', 'true');
          field.setAttribute('aria-describedby', [base, errorEl.id].filter(Boolean).join(' '));
        } else {
          errorEl.textContent = '';
          errorEl.hidden = true;
          field.removeAttribute('aria-invalid');
          if (base) field.setAttribute('aria-describedby', base);
          else field.removeAttribute('aria-describedby');
        }
      }

      if (warnEl) {
        warnEl.textContent = warnings[name] ?? '';
        warnEl.hidden = !warnings[name];
      }
    }
  };

  const syncTypeUi = () => {
    for (const [type, fieldset] of fieldsets) fieldset.hidden = type !== store.type;

    const wifi = fieldsets.get('wifi');
    const passwordField = wifi?.querySelector<HTMLElement>('[data-field="password"]');
    if (passwordField) passwordField.hidden = store.inputs.wifi.security === 'nopass';

    const counter = fieldsets.get('texto')?.querySelector<HTMLElement>('[data-counter]');
    if (counter) counter.textContent = `${[...store.inputs.texto.texto].length} / ${TEXTO_MAX}`;
  };

  const render = () => {
    frame = 0;
    syncTypeUi();
    const result = encodePayload(store.type, store.inputs[store.type]);
    showFieldMessages(
      store.type,
      result.ok ? {} : result.errors,
      result.ok ? (result.warnings ?? {}) : {},
    );

    // Los avisos de estilo se muestran siempre; el de capacidad solo con un payload válido.
    const findings = assessScannability(result.ok ? result.value : '', store.style);
    if (findingsList) {
      findingsList.replaceChildren(
        ...findings.map((finding) => {
          const item = document.createElement('li');
          item.className = `notice notice--${finding.level}`;
          item.dataset.code = finding.code;
          item.textContent = finding.message;
          return item;
        }),
      );
    }
    if (eccOut) eccOut.textContent = resolveEcc(store.style);
    const blocked = findings.some((finding) => finding.level === 'error');
    root.dataset.blocked = String(blocked);
    exportReady = result.ok && !blocked;
    syncExportButtons();

    // Con un error de legibilidad (demasiado largo) no se dibuja: la librería no cabe el payload.
    if (result.ok && !blocked) {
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

  /** Copia el valor del campo al store; devuelve la clave `tipo.campo` o null. */
  const readField = (field: FieldElement): string | null => {
    const type = field.closest<HTMLElement>('fieldset[data-type]')?.dataset.type;
    if (!isQrTypeId(type)) return null;
    const inputs = inputsOf(type);
    if (!(field.name in inputs)) return null;
    inputs[field.name] = fieldValue(field);
    return `${type}.${field.name}`;
  };

  const onInput = (event: Event) => {
    const target = event.target;
    if (!isField(target)) return;
    if (target instanceof HTMLInputElement && target.type === 'radio' && target.name === 'type') {
      if (isQrTypeId(target.value)) store.type = target.value;
      schedule();
      return;
    }
    const key = readField(target);
    if (!key) return;
    if (event.type === 'change') touched.add(key);
    schedule();
  };

  const onBlur = (event: FocusEvent) => {
    if (!isField(event.target)) return;
    const key = readField(event.target);
    if (!key) return;
    touched.add(key);
    schedule();
  };

  root.addEventListener('input', onInput);
  root.addEventListener('change', onInput);
  root.addEventListener('focusout', onBlur);

  // Recoge el tipo y los valores que el navegador haya restaurado al volver a la página.
  const checked = root.querySelector<HTMLInputElement>('input[name="type"]:checked');
  if (checked && isQrTypeId(checked.value)) store.type = checked.value;
  for (const field of root.querySelectorAll<FieldElement>('fieldset[data-type] [name]')) {
    readField(field);
  }

  for (const button of exportButtons) {
    button.addEventListener('click', async () => {
      const kind = button.dataset.export === 'svg' ? 'svg' : button.dataset.export ? 'png' : null;
      busy = true;
      syncExportButtons();
      try {
        if (kind) {
          const name = await downloadQr(store, kind);
          announce(`Descarga lista: ${name}`);
        } else {
          await copyQr(store);
          announce('Imagen copiada al portapapeles.');
        }
      } catch {
        announce(
          kind
            ? 'No se pudo generar la imagen.'
            : 'No se pudo copiar la imagen. Usa Descargar PNG.',
        );
      } finally {
        busy = false;
        syncExportButtons();
      }
    });
  }

  initCustomize(root, (style) => {
    store.style = style;
    schedule();
  });

  initLocationTools(root, (lat, lng) => {
    const fieldset = fieldsets.get('ubicacion');
    for (const [name, value] of [
      ['lat', lat],
      ['lng', lng],
    ] as const) {
      const field = fieldset?.querySelector<HTMLInputElement>(`[name="${name}"]`);
      if (field) field.value = value;
      store.inputs.ubicacion[name] = value;
      touched.add(`ubicacion.${name}`);
    }
    schedule();
  });

  schedule();
}

function initLocationTools(root: HTMLElement, fill: (lat: string, lng: string) => void): void {
  const status = root.querySelector<HTMLElement>('[data-location-status]');
  const geoButton = root.querySelector<HTMLButtonElement>('[data-geolocate]');
  const mapsInput = root.querySelector<HTMLInputElement>('[data-maps-link]');
  const mapsButton = root.querySelector<HTMLButtonElement>('[data-read-maps]');
  const say = (message: string) => {
    if (status) status.textContent = message;
  };

  if (geoButton && 'geolocation' in navigator) {
    const idleLabel = geoButton.textContent?.trim() ?? 'Usar mi ubicación';
    geoButton.hidden = false;
    geoButton.addEventListener('click', () => {
      geoButton.setAttribute('aria-busy', 'true');
      geoButton.disabled = true;
      geoButton.textContent = GEO_BUSY;
      say(GEO_BUSY);
      const done = () => {
        geoButton.removeAttribute('aria-busy');
        geoButton.disabled = false;
        geoButton.textContent = idleLabel;
      };
      navigator.geolocation.getCurrentPosition(
        (position) => {
          done();
          fill(position.coords.latitude.toFixed(6), position.coords.longitude.toFixed(6));
          say('Listo: usamos tu ubicación actual.');
        },
        (error) => {
          done();
          say(error.code === error.PERMISSION_DENIED ? GEO_DENIED : GEO_FAILED);
        },
        { enableHighAccuracy: true, timeout: 10_000, maximumAge: 60_000 },
      );
    });
  }

  if (mapsInput && mapsButton) {
    mapsButton.addEventListener('click', () => {
      const result = parseMapsLink(mapsInput.value);
      if (result.ok) {
        fill(result.lat, result.lng);
        say('Listo: leímos las coordenadas del enlace.');
      } else {
        say(result.error);
      }
    });
  }
}
