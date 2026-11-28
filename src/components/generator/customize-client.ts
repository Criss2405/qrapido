// Panel de personalización: vuelca los controles a un StyleOptions saneado y procesa el logo.
import {
  clampStyle,
  DEFAULT_STYLE,
  LOGO_MAX_PX,
  type StyleOptions,
  validateLogoFile,
} from '../../lib/style-options.ts';

const UNREADABLE = 'No pudimos leer esa imagen.';

/** Lee el archivo, lo reescala en <canvas> (lado máx. 512) y devuelve un data URL PNG. */
function logoToPng(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error(UNREADABLE));
    reader.onload = () => {
      const image = new Image();
      image.onerror = () => reject(new Error(UNREADABLE));
      image.onload = () => {
        // Un SVG sin tamaño propio llega con 0×0: se dibuja a 512×512.
        const w = image.naturalWidth || LOGO_MAX_PX;
        const h = image.naturalHeight || LOGO_MAX_PX;
        const scale = Math.min(1, LOGO_MAX_PX / Math.max(w, h));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(w * scale));
        canvas.height = Math.max(1, Math.round(h * scale));
        const context = canvas.getContext('2d');
        if (!context) {
          reject(new Error(UNREADABLE));
          return;
        }
        context.drawImage(image, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/png'));
      };
      image.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export function initCustomize(root: HTMLElement, onChange: (style: StyleOptions) => void): void {
  const panel = root.querySelector<HTMLElement>('[data-customize]');
  if (!panel) return;

  const control = <T extends HTMLElement = HTMLInputElement>(name: string) =>
    panel.querySelector<T>(`[data-style="${name}"]`);
  const value = (name: string) => control<HTMLInputElement | HTMLSelectElement>(name)?.value ?? '';
  const solidBox = panel.querySelector<HTMLElement>('[data-solid]');
  const gradientBox = panel.querySelector<HTMLElement>('[data-gradient]');
  const logoInput = panel.querySelector<HTMLInputElement>('[data-logo]');
  const logoError = panel.querySelector<HTMLElement>('#err-logo');
  const removeButton = panel.querySelector<HTMLButtonElement>('[data-logo-remove]');

  let logo: string | null = null;

  const setOutput = (name: string, text: string) => {
    const out = panel.querySelector<HTMLOutputElement>(`[data-out="${name}"]`);
    if (out) out.textContent = text;
  };

  const emit = () => {
    const gradient =
      panel.querySelector<HTMLInputElement>('input[name="dotsFill"]:checked')?.value === 'gradient';
    if (solidBox) solidBox.hidden = gradient;
    if (gradientBox) gradientBox.hidden = !gradient;

    const style = clampStyle({
      ...DEFAULT_STYLE,
      dotsType: value('dotsType') as StyleOptions['dotsType'],
      dotsColor: value('dotsColor'),
      dotsGradient: gradient
        ? {
            type: value('gradientType') as 'linear' | 'radial',
            rotation: Number(value('rotation')),
            from: value('gradientFrom'),
            to: value('gradientTo'),
          }
        : null,
      backgroundColor: value('backgroundColor'),
      transparentBackground: control('transparentBackground')?.checked ?? false,
      cornersSquareType: value('cornersSquareType') as StyleOptions['cornersSquareType'],
      cornersSquareColor: value('cornersSquareColor'),
      cornersDotType: value('cornersDotType') as StyleOptions['cornersDotType'],
      cornersDotColor: value('cornersDotColor'),
      logo,
      logoSize: Number(value('logoSize')) / 100,
      margin: Number(value('margin')),
      eccOverride: value('eccOverride') as StyleOptions['eccOverride'],
      exportSize: Number(value('exportSize')) as StyleOptions['exportSize'],
    });

    setOutput('rotation', `${style.dotsGradient?.rotation ?? 0}°`);
    setOutput('logoSize', `${Math.round(style.logoSize * 100)} %`);
    setOutput('margin', String(style.margin));
    if (removeButton) removeButton.disabled = logo === null;
    onChange(style);
  };

  const showLogoError = (message: string | null) => {
    if (!logoError || !logoInput) return;
    logoError.textContent = message ?? '';
    logoError.hidden = message === null;
    const base = logoInput.dataset.describedbyBase ?? '';
    if (message) {
      logoInput.setAttribute('aria-invalid', 'true');
      logoInput.setAttribute('aria-describedby', `${base} ${logoError.id}`.trim());
    } else {
      logoInput.removeAttribute('aria-invalid');
      logoInput.setAttribute('aria-describedby', base);
    }
  };

  panel.addEventListener('input', (event) => {
    if (event.target !== logoInput) emit();
  });
  panel.addEventListener('change', (event) => {
    if (event.target !== logoInput) emit();
  });

  logoInput?.addEventListener('change', async () => {
    const file = logoInput.files?.[0];
    if (!file) return;
    const problem = validateLogoFile(file);
    if (problem) {
      showLogoError(problem);
      logoInput.value = '';
      return;
    }
    try {
      logo = await logoToPng(file);
      showLogoError(null);
    } catch {
      logo = null;
      logoInput.value = '';
      showLogoError(UNREADABLE);
    }
    emit();
  });

  removeButton?.addEventListener('click', () => {
    logo = null;
    if (logoInput) logoInput.value = '';
    showLogoError(null);
    emit();
  });

  emit();
}
