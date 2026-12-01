import type { Metadata } from 'next';

export const SITE_NAME = 'CareerFind';
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  process.env.SITE_URL ||
  'https://careerfind.app'
).replace(/\/+$/, '');

export const DEFAULT_DESCRIPTION =
  'Discover careers that match your strengths, explore Day in the Life video documentaries, compare salaries and work-life balance, and book 1-on-1 job shadowing with verified professionals.';

export function absoluteUrl(path = '/'): string {
  const normalized = path.startsWith('/') ? path : `/${path}`;
  return `${SITE_URL}${normalized}`;
}

export function buildMetadata({
  title,
  description = DEFAULT_DESCRIPTION,
  path = '/',
  keywords,
  noIndex = false,
  ogType = 'website',
  imageUrl,
}: {
  title: string;
  description?: string;
  path?: string;
  keywords?: string[];
  noIndex?: boolean;
  ogType?: 'website' | 'article';
  imageUrl?: string;
}): Metadata {
  const canonical = absoluteUrl(path);
  const ogImage = imageUrl || absoluteUrl('/opengraph-image');

  return {
    title,
    description,
    keywords,
    alternates: {
      canonical,
    },
    robots: noIndex
      ? {
          index: false,
          follow: false,
          nocache: true,
          googleBot: {
            index: false,
            follow: false,
          },
        }
      : {
          index: true,
          follow: true,
          googleBot: {
            index: true,
            follow: true,
            'max-image-preview': 'large',
            'max-snippet': -1,
            'max-video-preview': -1,
          },
        },
    openGraph: {
      type: ogType,
      url: canonical,
      siteName: SITE_NAME,
      title,
      description,
      locale: 'en_US',
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: title,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [ogImage],
    },
  };
}

export function buildOrganizationSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': `${SITE_URL}/#organization`,
    name: SITE_NAME,
    url: SITE_URL,
    logo: `${SITE_URL}/icon.svg`,
    description: DEFAULT_DESCRIPTION,
    knowsAbout: [
      'Career Discovery',
      'Job Shadowing',
      'Career Assessment',
      'Salary & Compensation Benchmarks',
      'Day in the Life Career Documentaries',
    ],
  };
}

export function buildWebSiteSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${SITE_URL}/#website`,
    name: SITE_NAME,
    url: SITE_URL,
    description: DEFAULT_DESCRIPTION,
    publisher: {
      '@id': `${SITE_URL}/#organization`,
    },
    potentialAction: {
      '@type': 'SearchAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: `${SITE_URL}/careers?search={search_term_string}`,
      },
      'query-input': 'required name=search_term_string',
    },
  };
}

export function buildBreadcrumbSchema(items: Array<{ name: string; path: string }>) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

export function buildFaqSchema(faqs: Array<{ question: string; answer: string }>) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  };
}

export function buildWebPageSchema({
  title,
  description,
  path,
  type = 'WebPage',
}: {
  title: string;
  description: string;
  path: string;
  type?: 'WebPage' | 'AboutPage' | 'CollectionPage';
}) {
  return {
    '@context': 'https://schema.org',
    '@type': type,
    '@id': `${absoluteUrl(path)}#webpage`,
    url: absoluteUrl(path),
    name: title,
    description,
    isPartOf: {
      '@id': `${SITE_URL}/#website`,
    },
  };
}

function safeJsonArray(raw: unknown): string[] {
  if (!raw) return [];
  if (Array.isArray(raw)) return raw.map(String);
  if (typeof raw === 'string') {
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed.map(String) : [];
    } catch {
      return [];
    }
  }
  return [];
}

export function buildCareerOccupationSchema(career: any) {
  const techSkills = safeJsonArray(career.essentialTechSkills);
  const softSkills = safeJsonArray(career.essentialSoftSkills);
  const responsibilities = safeJsonArray(career.dailyResponsibilities);
  const allSkills = Array.from(new Set([...techSkills, ...softSkills])).slice(0, 15);
  const url = absoluteUrl(`/careers/${career.slug}`);

  return {
    '@context': 'https://schema.org',
    '@type': 'Occupation',
    '@id': `${url}#occupation`,
    name: career.title,
    description: career.overview || career.shortDescription,
    occupationalCategory: career.category,
    mainEntityOfPage: url,
    educationRequirements: career.requiredEducation,
    skills: allSkills.join(', '),
    responsibilities: responsibilities.join('; '),
    estimatedSalary: [
      {
        '@type': 'MonetaryAmountDistribution',
        name: 'Entry-Level Compensation Range',
        currency: 'USD',
        duration: 'P1Y',
        minValue: (career.entrySalaryMin || 0) * 1000,
        maxValue: (career.entrySalaryMax || 0) * 1000,
      },
      {
        '@type': 'MonetaryAmountDistribution',
        name: 'Senior Compensation Range',
        currency: 'USD',
        duration: 'P1Y',
        minValue: (career.seniorSalaryMin || 0) * 1000,
        maxValue: (career.seniorSalaryMax || 0) * 1000,
      },
    ],
  };
}

export function buildVideoObjectSchema(video: any, pagePath: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'VideoObject',
    name: video.title,
    description: video.description,
    thumbnailUrl: `https://img.youtube.com/vi/${video.youtubeId}/hqdefault.jpg`,
    uploadDate: video.createdAt ? new Date(video.createdAt).toISOString() : '2026-01-01T00:00:00.000Z',
    embedUrl: `https://www.youtube.com/embed/${video.youtubeId}`,
    contentUrl: video.youtubeUrl || `https://www.youtube.com/watch?v=${video.youtubeId}`,
    author: {
      '@type': 'Person',
      name: video.creator || video.channelName || SITE_NAME,
    },
    isPartOf: {
      '@id': `${absoluteUrl(pagePath)}#webpage`,
    },
  };
}
