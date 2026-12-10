// Organization JSON-LD builder — single source for the sitewide Organization
// schema emitted by each language layout (W3c).
//
// Regulatory properties are deliberately absent and must not be added here:
// no hasCredential, regulatoryStatus/legalStatus, or CE/MDR/FDA wording of any
// kind. Regulatory claims are handled exclusively in the regulatory correction
// pass. MedicalDevice page-level schemas are not built here either — they are
// on the D6 deletion list.

const LOGO = {
  '@type': 'ImageObject',
  url: 'https://www.pixformance.com/images/pix-favicon.png',
  width: 1024,
  height: 1024,
} as const;

// All verified public profiles — used by every locale.
// TODO(Wikidata): add https://www.wikidata.org/wiki/Q<ID> once the item exists
//   (Q-ID to be provided — one-line follow-up commit).
// TODO: kununu and Google Business Profile URLs not yet verified — never add
//   unverified URLs here.
const SAME_AS_FULL = [
  'https://www.linkedin.com/company/pixformance',
  'https://www.linkedin.com/company/pixformance-usa-inc',
  'https://www.youtube.com/@pixformance',
  'https://www.facebook.com/pixformancesports',
  'https://www.instagram.com/pixformance/',
  'https://www.crunchbase.com/organization/pixformance',
] as const;

const ORG_LOCALES = {
  de: {
    name: 'Pixformance Sports GmbH',
    legalName: 'Pixformance Sports GmbH',
    url: 'https://www.pixformance.com',
    description:
      'Pionier in digitaler Bewegungsanalyse und Echtzeit-Feedback für Physiotherapie, Kliniken, Fitness und betriebliches Gesundheitsmanagement.',
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'Hauptstraße 19–20',
      addressLocality: 'Dallgow-Döberitz',
      postalCode: '14624',
      addressCountry: 'DE',
    },
    telephone: '+493039805610',
    email: 'contact@pixformance.com',
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'sales',
      email: 'contact@pixformance.com',
      telephone: '+493039805610',
      availableLanguage: ['German', 'English'],
    },
    knowsAbout: [
      'Digitale Bewegungstherapie',
      'Rehabilitation',
      'Physiotherapie',
      'Funktionelles Training',
      'Betriebliches Gesundheitsmanagement',
      'Echtzeit-Bewegungsanalyse',
      'Telerehabilitation',
      'Patientenaktivierung',
    ],
    award: 'FORTEe EU Research Partner',
    sameAs: SAME_AS_FULL,
    areaServed: ['DE', 'AT', 'CH', 'NL', 'FR', 'IT'],
  },
  en: {
    name: 'Pixformance USA Inc.',
    url: 'https://www.pixformance.com/en/',
    description:
      'Pioneer in digital motion analysis and real-time feedback for physical therapy, clinics, fitness and corporate wellness.',
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'sales',
      telephone: '+1-888-420-4572',
      email: 'info@pixformance.com',
      availableLanguage: ['English', 'German'],
    },
    address: {
      '@type': 'PostalAddress',
      streetAddress: '3 Windward Way',
      addressLocality: 'East Windsor',
      addressRegion: 'NJ',
      postalCode: '08520',
      addressCountry: 'US',
    },
    sameAs: SAME_AS_FULL,
    areaServed: ['US', 'CA', 'GB', 'AU'],
  },
  fr: {
    name: 'Pixformance Sports GmbH',
    url: 'https://www.pixformance.com/fr/',
    description:
      "Pionnier de l'analyse du mouvement digital et du retour en temps réel pour la physiothérapie, les cliniques, le fitness et le bien-être en entreprise.",
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'sales',
      telephone: '+49-30-39805610',
      email: 'info@pixformance.com',
      availableLanguage: ['French', 'German'],
    },
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'Großbeerenstraße 2',
      addressLocality: 'Unterhaching',
      postalCode: '82008',
      addressCountry: 'DE',
    },
    sameAs: SAME_AS_FULL,
    areaServed: ['FR', 'BE', 'CH', 'LU'],
  },
  it: {
    name: 'Pixformance Sports GmbH',
    url: 'https://www.pixformance.com/it/',
    description:
      "Pioniere nell'analisi del movimento digitale e del feedback in tempo reale per la fisioterapia, le cliniche, il fitness e il benessere aziendale.",
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'sales',
      telephone: '+49-30-39805610',
      email: 'info@pixformance.com',
      availableLanguage: ['Italian', 'German', 'English'],
    },
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'Großbeerenstraße 2',
      addressLocality: 'Unterhaching',
      postalCode: '82008',
      addressCountry: 'DE',
    },
    sameAs: SAME_AS_FULL,
    areaServed: ['IT', 'CH', 'AT'],
  },
  nl: {
    name: 'Pixformance Sports GmbH',
    url: 'https://www.pixformance.com/nl/',
    description:
      'Pionier in digitale bewegingsanalyse en real-time feedback voor fysiotherapie, klinieken, fitness en bedrijfswelzijn.',
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'sales',
      telephone: '+49-30-39805610',
      email: 'info@pixformance.com',
      availableLanguage: ['Dutch', 'German'],
    },
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'Großbeerenstraße 2',
      addressLocality: 'Unterhaching',
      postalCode: '82008',
      addressCountry: 'DE',
    },
    sameAs: SAME_AS_FULL,
    areaServed: ['NL', 'BE'],
  },
} as const;

export type OrgLocale = keyof typeof ORG_LOCALES;

export function orgSchema(locale: OrgLocale): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    logo: LOGO,
    foundingDate: '2012',
    founder: { '@type': 'Person', name: 'Valerie Bures-Bönström' },
    ...ORG_LOCALES[locale],
  };
}

// Product JSON-LD for the Pixformance Station (SEO/GEO study, Dec 2026).
// Describes what the product is, without medical or regulatory claims and without
// a price (no public list price). Never turn this into MedicalDevice.
const PRODUCT_LOCALES = {
  de: {
    description:
      'Die Pixformance Station ist ein digitales Bewegungstherapiesystem: Eine 2D Full-HD Kamera erfasst 25 Gelenkpunkte in Echtzeit, ein virtueller Trainer zeigt die Übungen auf dem Display und gibt Korrekturfeedback. Bis zu 4 Nutzende gleichzeitig, 700+ funktionelle Übungen, vernetzt mit Online-Plattform und App. Für Physiotherapiepraxen, Rehakliniken, Fitnessstudios und Unternehmen.',
    category: 'Digitales Bewegungstherapiesystem',
  },
  en: {
    description:
      'The Pixformance Station is a digital movement therapy system: a 2D Full-HD camera tracks 25 joint points in real time, a virtual trainer demonstrates the exercises on screen and gives corrective feedback. Up to 4 users at once, 700+ functional exercises, connected to an online platform and app. For physiotherapy practices, rehab clinics, fitness studios and companies.',
    category: 'Digital movement therapy system',
  },
} as const;

export function productSchema(locale: keyof typeof PRODUCT_LOCALES): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: 'Pixformance Station',
    brand: { '@type': 'Brand', name: 'Pixformance' },
    manufacturer: {
      '@type': 'Organization',
      name: 'Pixformance Sports GmbH',
      url: 'https://www.pixformance.com',
    },
    image: 'https://www.pixformance.com/images/Pixformance-Station-Konzept-voll-vernetzt-Digitales-Trainingsgeraet-Funktionelles-Training-eGym.jpg',
    url: locale === 'de' ? 'https://www.pixformance.com/konzept/' : 'https://www.pixformance.com/en/',
    ...PRODUCT_LOCALES[locale],
  };
}

// BreadcrumbList built from the URL, for every indexable page below the home page.
// Pages that bring their own BreadcrumbList (jobs, blog) keep theirs.
const LOCALE_HOME: Record<string, string> = { en: 'Home', fr: 'Accueil', nl: 'Home', it: 'Home', jp: 'ホーム' };
const SEGMENT_NAMES: Record<string, string> = {
  erfolgsgeschichten: 'Erfolgsgeschichten',
  'success-stories': 'Success Stories',
  'storie-di-successo': 'Storie di successo',
};

function pageName(title: string, slug: string): string {
  const first = title.split(/\s[—–|]\s|\s-\s/)[0].trim();
  if (first && first.toLowerCase() !== 'pixformance') return first;
  return slug.replace(/-/g, ' ').replace(/^\w/, (c) => c.toUpperCase());
}

export function breadcrumbSchema(
  pathname: string,
  title: string,
  pageJsonLd?: Record<string, unknown> | Record<string, unknown>[],
): Record<string, unknown> | null {
  const own = ([] as Record<string, unknown>[]).concat(pageJsonLd ?? []);
  if (JSON.stringify(own).includes('"BreadcrumbList"')) return null;
  const base = 'https://www.pixformance.com';
  const segs = pathname.split('/').filter(Boolean);
  const items: { name: string; url: string }[] = [{ name: 'Pixformance', url: `${base}/` }];
  let i = 0;
  if (segs[0] && LOCALE_HOME[segs[0]]) {
    items[0] = { name: `Pixformance ${LOCALE_HOME[segs[0]]}`, url: `${base}/${segs[0]}/` };
    i = 1;
  }
  if (segs.length <= i) return null;
  let path = i ? `/${segs[0]}` : '';
  for (; i < segs.length; i++) {
    path += `/${segs[i]}`;
    const last = i === segs.length - 1;
    items.push({
      name: last ? pageName(title, segs[i]) : SEGMENT_NAMES[segs[i]] ?? pageName('', segs[i]),
      url: `${base}${path}/`,
    });
  }
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, n) => ({ '@type': 'ListItem', position: n + 1, name: it.name, item: it.url })),
  };
}
