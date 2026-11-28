// Único archivo que importa qr-code-styling. Solo se carga desde <script> (toca `document`).
import QRCodeStyling from 'qr-code-styling';
import { resolveEcc, type StyleOptions } from './style-options.ts';

export type RenderRequest = { data: string; style: StyleOptions; size: number };

type LibraryOptions = NonNullable<ConstructorParameters<typeof QRCodeStyling>[0]>;

const TRANSPARENT = 'rgba(0, 0, 0, 0)';
const FADE_MS = 150;

export function toLibraryOptions(request: RenderRequest): LibraryOptions {
  const { data, style, size } = request;
  const gradient = style.dotsGradient;

  return {
    type: 'svg',
    width: size,
    height: size,
    data,
    margin: style.margin,
    qrOptions: { errorCorrectionLevel: resolveEcc(style) },
    dotsOptions: gradient
      ? {
          type: style.dotsType,
          gradient: {
            type: gradient.type,
            rotation: (gradient.rotation * Math.PI) / 180,
            colorStops: [
              { offset: 0, color: gradient.from },
              { offset: 1, color: gradient.to },
            ],
          },
        }
      : { type: style.dotsType, color: style.dotsColor, gradient: undefined },
    backgroundOptions: {
      color: style.transparentBackground ? TRANSPARENT : style.backgroundColor,
    },
    cornersSquareOptions: { type: style.cornersSquareType, color: style.cornersSquareColor },
    cornersDotOptions: { type: style.cornersDotType, color: style.cornersDotColor },
    image: style.logo ?? undefined,
    // saveAsBlob: false es obligatorio: con true la librería vuelve a pedir el logo por
    // XMLHttpRequest y la CSP (connect-src 'self') lo bloquea en producción.
    imageOptions: {
      hideBackgroundDots: true,
      imageSize: style.logoSize,
      margin: 4,
      saveAsBlob: false,
    },
  };
}

function prefersReducedMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function createPreview(
  container: HTMLElement,
  request: RenderRequest,
): { update(request: RenderRequest): void } {
  const instance = new QRCodeStyling(toLibraryOptions(request));
  instance.append(container);

  return {
    update(next: RenderRequest) {
      instance.update(toLibraryOptions(next));
      if (!prefersReducedMotion() && typeof container.animate === 'function') {
        container.animate([{ opacity: 0.4 }, { opacity: 1 }], {
          duration: FADE_MS,
          easing: 'ease-out',
        });
      }
    },
  };
}

export async function exportBlob(request: RenderRequest, extension: 'png' | 'svg'): Promise<Blob> {
  const instance = new QRCodeStyling(
    toLibraryOptions({ ...request, size: request.style.exportSize }),
  );
  const raw = await instance.getRawData(extension);
  if (!(raw instanceof Blob)) throw new Error('No se pudo generar la imagen.');
  return raw;
}
