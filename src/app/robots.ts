import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/seo';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: [
          '/',
          '/careers',
          '/careers/',
          '/assessment',
          '/videos',
          '/student/compare',
          '/about',
          '/llms.txt',
        ],
        disallow: [
          '/api/',
          '/admin/',
          '/student/dashboard',
          '/student/saved',
          '/mentor/',
          '/auth/',
        ],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
