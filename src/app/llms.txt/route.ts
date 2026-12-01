import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { SITE_NAME, SITE_URL, DEFAULT_DESCRIPTION } from '@/lib/seo';

export const revalidate = 3600;

export async function GET() {
  let careersSection = '';
  try {
    const careers = await prisma.career.findMany({
      select: {
        slug: true,
        title: true,
        category: true,
        industry: true,
        shortDescription: true,
        entrySalaryMin: true,
        seniorSalaryMax: true,
        futureDemandOutlook: true,
      },
      orderBy: [{ featured: 'desc' }, { title: 'asc' }],
    });

    careersSection = careers
      .map(
        (c) =>
          `- [${c.title}](${SITE_URL}/careers/${c.slug}) (${c.category} | ${c.industry}): ${c.shortDescription} Typical compensation: $${c.entrySalaryMin}k–$${c.seniorSalaryMax}k. Outlook: ${c.futureDemandOutlook}.`,
      )
      .join('\n');
  } catch {
    careersSection = `- Browse all career guides at ${SITE_URL}/careers`;
  }

  const content = `# ${SITE_NAME}

> ${DEFAULT_DESCRIPTION}

## Platform Overview
${SITE_NAME} bridges the gap between academic study and real-world professions through:
1. Multi-dimensional Career Assessment (${SITE_URL}/assessment) evaluating technical aptitude, analytical rigor, work-life priorities, and temperament.
2. Comprehensive Career Dossiers (${SITE_URL}/careers) covering daily responsibilities, hour-by-hour timelines, entry-to-senior salary bands, technical/soft skills, tools, and progression roadmaps.
3. Curated Day-in-the-Life Documentaries (${SITE_URL}/videos) showing authentic workdays across engineering, medicine, aviation, law, finance, and emerging roles.
4. Side-by-Side Career Comparison (${SITE_URL}/student/compare) comparing up to 4 careers simultaneously.
5. Verified 1-on-1 Job Shadowing (${SITE_URL}/shadowing) connecting authenticated students and professionals with verified industry mentors.
6. Trust, Verification & Safety Standards (${SITE_URL}/about).

## Key Resources
- [Home](${SITE_URL}/)
- [Explore All Careers](${SITE_URL}/careers)
- [Career Assessment](${SITE_URL}/assessment)
- [Day in the Life Videos](${SITE_URL}/videos)
- [Career Comparison Tool](${SITE_URL}/student/compare)
- [Job Shadowing Marketplace](${SITE_URL}/shadowing)
- [About & Safety Standards](${SITE_URL}/about)
- [XML Sitemap](${SITE_URL}/sitemap.xml)

## Career Encyclopedia Index
${careersSection}
`;

  return new NextResponse(content, {
    status: 200,
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
    },
  });
}
