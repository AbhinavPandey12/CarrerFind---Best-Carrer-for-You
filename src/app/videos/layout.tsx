import type { Metadata } from 'next';
import {
  buildMetadata,
  buildWebPageSchema,
  buildBreadcrumbSchema,
} from '@/lib/seo';

export const metadata: Metadata = buildMetadata({
  title: 'Day in the Life Career Documentaries & Real Workday Videos',
  description:
    'Watch curated Day in the Life documentaries from practicing AI engineers, surgeons, airline pilots, investment bankers, lawyers, and product managers.',
  path: '/videos',
  keywords: [
    'day in the life videos',
    'day in the life software engineer',
    'career documentaries',
    'what professionals actually do',
  ],
});

export default function VideosLayout({ children }: { children: React.ReactNode }) {
  const pageSchema = buildWebPageSchema({
    title: 'Day in the Life Career Documentaries & Real Workday Videos',
    description:
      'Curated Day in the Life video library illustrating real workdays across technology, medicine, aviation, law, and finance.',
    path: '/videos',
    type: 'CollectionPage',
  });
  const breadcrumbSchema = buildBreadcrumbSchema([
    { name: 'Home', path: '/' },
    { name: 'Day in the Life Videos', path: '/videos' },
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
