import React from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import CareerDetailClient from './CareerDetailClient';
import {
  buildMetadata,
  buildBreadcrumbSchema,
  buildCareerOccupationSchema,
  buildFaqSchema,
  buildVideoObjectSchema,
  buildWebPageSchema,
} from '@/lib/seo';

export const revalidate = 0;

interface CareerPageProps {
  params: { slug: string };
}

export async function generateMetadata({ params }: CareerPageProps): Promise<Metadata> {
  const career = await prisma.career.findUnique({
    where: { slug: params.slug },
    select: {
      slug: true,
      title: true,
      category: true,
      industry: true,
      shortDescription: true,
      entrySalaryMin: true,
      seniorSalaryMax: true,
      typicalWorkEnvironment: true,
      futureDemandOutlook: true,
    },
  });

  if (!career) {
    return buildMetadata({
      title: 'Career Not Found',
      description: 'The requested career dossier could not be found on CareerFind.',
      path: `/careers/${params.slug}`,
      noIndex: true,
    });
  }

  const title = `${career.title} Career Guide: Salary, Day in the Life & Skills`;
  const description = `${career.shortDescription} Typical compensation ranges from $${career.entrySalaryMin}k to $${career.seniorSalaryMax}k (${career.typicalWorkEnvironment}). Outlook: ${career.futureDemandOutlook}.`;

  return buildMetadata({
    title,
    description,
    path: `/careers/${career.slug}`,
    ogType: 'article',
    keywords: [
      career.title,
      `${career.title} salary`,
      `${career.title} day in the life`,
      `${career.title} skills`,
      `${career.title} career path`,
      career.industry,
      career.category,
    ],
  });
}

export default async function CareerDetailPage({ params }: CareerPageProps) {
  const { slug } = params;

  const career = await prisma.career.findUnique({
    where: { slug },
  });

  if (!career) {
    notFound();
  }

  // Fetch related videos (exact slug first, then category fallback, ensuring every profile has videos)
  let relatedVideos = await prisma.video.findMany({
    where: { professionSlug: slug },
  });

  if (relatedVideos.length === 0) {
    const categoryPrefix = career.category.split('&')[0].trim();
    relatedVideos = await prisma.video.findMany({
      where: {
        OR: [
          { category: career.category },
          { category: { contains: categoryPrefix } },
        ],
      },
      take: 2,
    });
  }

  if (relatedVideos.length === 0) {
    relatedVideos = await prisma.video.findMany({
      where: { isCurated: true },
      take: 2,
    });
  }

  // Fetch verified mentors in this industry or category, ensuring every profile has mentors
  const categoryWord = career.category.split('&')[0].trim();
  const industryWord = career.industry.split(/[,/&]/)[0].trim();

  let relatedMentors = await prisma.mentorProfile.findMany({
    where: {
      isVerified: true,
      OR: [
        { industry: { contains: industryWord } },
        { industry: { contains: categoryWord } },
        { title: { contains: career.title.split(/[\s/]/)[0] } },
      ],
    },
    take: 3,
    include: {
      user: { select: { id: true, name: true, avatarUrl: true, headline: true, location: true } },
      availabilitySlots: { where: { isBooked: false } },
    },
  });

  if (relatedMentors.length === 0) {
    relatedMentors = await prisma.mentorProfile.findMany({
      where: { isVerified: true },
      take: 3,
      include: {
        user: { select: { id: true, name: true, avatarUrl: true, headline: true, location: true } },
        availabilitySlots: { where: { isBooked: false } },
      },
    });
  }

  const pagePath = `/careers/${career.slug}`;
  const occupationSchema = buildCareerOccupationSchema(career);
  const webPageSchema = buildWebPageSchema({
    title: `${career.title} Career Guide: Salary, Day in the Life & Skills`,
    description: career.overview || career.shortDescription,
    path: pagePath,
  });
  const breadcrumbSchema = buildBreadcrumbSchema([
    { name: 'Home', path: '/' },
    { name: 'Explore Careers', path: '/careers' },
    { name: career.title, path: pagePath },
  ]);
  const faqSchema = buildFaqSchema([
    {
      question: `What does a ${career.title} do on a typical day?`,
      answer: career.overview || career.shortDescription,
    },
    {
      question: `What is the salary range for a ${career.title}?`,
      answer: `Entry-level ${career.title} compensation typically ranges from $${career.entrySalaryMin}k to $${career.entrySalaryMax}k, mid-level from $${career.midSalaryMin}k to $${career.midSalaryMax}k, and senior roles from $${career.seniorSalaryMin}k to $${career.seniorSalaryMax}k+.`,
    },
    {
      question: `What education is required to become a ${career.title}?`,
      answer: career.requiredEducation,
    },
    {
      question: `What is the future job demand and work-life balance for a ${career.title}?`,
      answer: `${career.futureDemandOutlook}. Typical work environment is ${career.typicalWorkEnvironment}, with a CareerFind work-life balance score of ${career.workLifeBalance}/10 and remote opportunity score of ${career.remoteOpportunities}/10.`,
    },
  ]);
  const videoSchemas = relatedVideos.slice(0, 2).map((v) => buildVideoObjectSchema(v, pagePath));

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(webPageSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(occupationSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      {videoSchemas.map((vs, idx) => (
        <script
          key={idx}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(vs) }}
        />
      ))}
      <CareerDetailClient
        career={career}
        relatedVideos={relatedVideos}
        relatedMentors={relatedMentors}
      />
    </>
  );
}
