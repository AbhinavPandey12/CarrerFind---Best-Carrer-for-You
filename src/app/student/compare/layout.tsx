import type { Metadata } from 'next';
import {
  buildMetadata,
  buildWebPageSchema,
  buildBreadcrumbSchema,
} from '@/lib/seo';

export const metadata: Metadata = buildMetadata({
  title: 'Compare Careers Side by Side: Salary, Difficulty & Balance',
  description:
    'Compare 2 to 4 careers side by side across entry and senior salaries, learning difficulty, math requirements, work pressure, remote flexibility, and future job demand.',
  path: '/student/compare',
  keywords: [
    'compare careers',
    'career comparison tool',
    'salary comparison by profession',
    'work life balance comparison',
  ],
});

export default function CompareLayout({ children }: { children: React.ReactNode }) {
  const pageSchema = buildWebPageSchema({
    title: 'Compare Careers Side by Side: Salary, Difficulty & Balance',
    description:
      'Multi-parameter career comparison matrix evaluating compensation, technical complexity, work pressure, and work-life balance.',
    path: '/student/compare',
  });
  const breadcrumbSchema = buildBreadcrumbSchema([
    { name: 'Home', path: '/' },
    { name: 'Compare Careers', path: '/student/compare' },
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
