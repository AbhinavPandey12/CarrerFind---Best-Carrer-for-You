import type { Metadata } from 'next';
import {
  buildMetadata,
  buildWebPageSchema,
  buildBreadcrumbSchema,
} from '@/lib/seo';

export const metadata: Metadata = buildMetadata({
  title: 'Job Shadowing Marketplace: Shadow Verified Industry Mentors',
  description:
    'Connect 1-on-1 with verified industry professionals for virtual or in-person job shadowing across AI, enterprise software, medicine, aviation, law, and finance.',
  path: '/shadowing',
  keywords: [
    'job shadowing',
    'virtual job shadowing',
    'industry mentor shadowing',
    'career mentorship sessions',
  ],
});

export default function ShadowingLayout({ children }: { children: React.ReactNode }) {
  const pageSchema = buildWebPageSchema({
    title: 'Job Shadowing Marketplace: Shadow Verified Industry Mentors',
    description:
      'Verified 1-on-1 virtual and in-person job shadowing sessions with practicing industry leaders.',
    path: '/shadowing',
  });
  const breadcrumbSchema = buildBreadcrumbSchema([
    { name: 'Home', path: '/' },
    { name: 'Job Shadowing', path: '/shadowing' },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(pageSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      {children}
    </>
  );
}
