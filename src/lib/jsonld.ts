// Constructores de JSON-LD (schema.org). Se insertan siempre con serializeLd y set:html.
import type { QrFaq } from '../data/qr-types.ts';

const CONTEXT = 'https://schema.org';

export function webApplicationLd(input: { name: string; url: string; description: string }) {
  return {
    '@context': CONTEXT,
    '@type': 'WebApplication',
    name: input.name,
    url: input.url,
    description: input.description,
    applicationCategory: 'UtilitiesApplication',
    operatingSystem: 'Cualquiera (navegador web)',
    inLanguage: 'es-MX',
    browserRequirements: 'Requiere JavaScript',
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'MXN' },
  };
}

export function faqPageLd(faqs: QrFaq[]) {
  return {
    '@context': CONTEXT,
    '@type': 'FAQPage',
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.q,
      acceptedAnswer: { '@type': 'Answer', text: faq.a },
    })),
  };
}

export function breadcrumbLd(items: { name: string; url: string }[]) {
  return {
    '@context': CONTEXT,
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

/** JSON seguro dentro de <script>: escapa `<` para que nada cierre la etiqueta. */
export function serializeLd(value: unknown): string {
  return JSON.stringify(value).replaceAll('<', '\\u003c');
}
