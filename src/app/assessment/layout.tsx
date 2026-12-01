import type { Metadata } from 'next';
import {
  buildMetadata,
  buildWebPageSchema,
  buildBreadcrumbSchema,
  buildFaqSchema,
} from '@/lib/seo';

export const metadata: Metadata = buildMetadata({
  title: 'Career Assessment: Find Careers Matched to Your Strengths',
  description:
    'Take the CareerFind multi-dimensional career assessment evaluating technical aptitude, analytical rigor, work pressure tolerance, salary goals, and work-life balance to discover tailored career matches.',
  path: '/assessment',
  keywords: [
    'career assessment',
    'career aptitude test',
    'career matching quiz',
    'best career for me',
    'career suitability analysis',
  ],
});

export default function AssessmentLayout({ children }: { children: React.ReactNode }) {
  const pageSchema = buildWebPageSchema({
    title: 'Career Assessment: Find Careers Matched to Your Strengths',
    description:
      'Multi-dimensional career discovery assessment matching users to careers across engineering, business, healthcare, law, aviation, and finance.',
    path: '/assessment',
  });
  const breadcrumbSchema = buildBreadcrumbSchema([
    { name: 'Home', path: '/' },
    { name: 'Career Assessment', path: '/assessment' },
  ]);
  const faqSchema = buildFaqSchema([
    {
      question: 'What does the CareerFind Career Assessment evaluate?',
      answer:
        'It evaluates technical orientation, analytical and math aptitude, creative design affinity, leadership and people orientation, work pressure tolerance, preferred work mode, and compensation priorities to generate ranked career matches and skill gap analyses.',
    },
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
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      {children}
    </>
  );
}
