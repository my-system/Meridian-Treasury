// lib/seo/jsonld.ts — Server-Rendered Post-May-2026 Schema.org JSON-LD Entity Graph

import { Locale } from '../i18n/dictionaries';

const BASE_URL = (process.env.APP_URL || 'https://meridiantreasury.example').replace(/\/$/, '');

export interface BreadcrumbItem {
  name: string;
  path: string;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export function buildEntityGraphJsonLd(opts: {
  locale: Locale;
  includeFinancialService?: boolean;
  includeSoftwareApp?: boolean;
  breadcrumbs?: BreadcrumbItem[];
  faqs?: FaqItem[];
}) {
  const graph: Record<string, unknown>[] = [];

  if (opts.includeFinancialService) {
    graph.push({
      '@type': ['Organization', 'FinancialService'],
      '@id': `${BASE_URL}/#organization`,
      name: 'Meridian Treasury Technologies',
      url: `${BASE_URL}/${opts.locale}`,
      description:
        'Multi-currency business treasury, transparent cross-border FX execution, and programmable corporate spend platform for global and APAC/SEA enterprises.',
      areaServed: ['US', 'SG', 'ID', 'GB', 'EU', 'AU', 'JP'],
      currenciesAccepted: 'USD, EUR, GBP, SGD, IDR, AUD, JPY',
      contactPoint: [
        {
          '@type': 'ContactPoint',
          contactType: 'enterprise treasury desk',
          email: 'treasury@meridiantreasury.example',
          availableLanguage: ['English', 'Indonesian'],
        },
        {
          '@type': 'ContactPoint',
          contactType: 'data protection officer',
          email: 'dpo@meridiantreasury.example',
        },
      ],
    });
  }

  if (opts.includeSoftwareApp) {
    graph.push({
      '@type': 'SoftwareApplication',
      '@id': `${BASE_URL}/#platform`,
      name: 'Meridian Business Treasury OS',
      applicationCategory: 'FinanceApplication',
      operatingSystem: 'Web, iOS, Android',
      provider: { '@id': `${BASE_URL}/#organization` },
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'USD',
        description: 'Growth tier with $0 monthly fee and transparent basis-point FX pricing.',
      },
    });
  }

  if (opts.breadcrumbs && opts.breadcrumbs.length > 0) {
    graph.push({
      '@type': 'BreadcrumbList',
      itemListElement: opts.breadcrumbs.map((b, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        name: b.name,
        item: `${BASE_URL}${b.path}`,
      })),
    });
  }

  if (opts.faqs && opts.faqs.length > 0) {
    graph.push({
      '@type': 'FAQPage',
      mainEntity: opts.faqs.map((f) => ({
        '@type': 'Question',
        name: f.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: f.answer,
        },
      })),
    });
  }

  return {
    '@context': 'https://schema.org',
    '@graph': graph,
  };
}
