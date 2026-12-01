import type { Metadata } from 'next';
import {
  buildMetadata,
  buildWebPageSchema,
  buildBreadcrumbSchema,
} from '@/lib/seo';

export const metadata: Metadata = buildMetadata({
  title: 'Explore 100+ Careers: Salaries, Skills & Day in the Life',
  description:
    'Browse 100+ verified career dossiers across AI, software engineering, medicine, aviation, law, finance, clean energy, and management with entry-to-senior salary bands and work-life balance scores.',
  path: '/careers',
  keywords: [
    'explore careers',
    'career encyclopedia',
    'career salaries',
    'AI engineer career',
    'career skills roadmap',
    'work-life balance careers',
  ],
});

export default function CareersLayout({ children }: { children: React.ReactNode }) {
  const pageSchema = buildWebPageSchema({
    title: 'Explore 100+ Careers: Salaries, Skills & Day in the Life',
    description:
      'Comprehensive career directory covering salary trajectories, technical depth, work-life balance, and Day in the Life timelines.',
    path: '/careers',
    type: 'CollectionPage',
  });
  const breadcrumbSchema = buildBreadcrumbSchema([
    { name: 'Home', path: '/' },
    { name: 'Explore Careers', path: '/careers' },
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
