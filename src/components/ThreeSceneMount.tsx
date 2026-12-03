'use client';

import dynamic from 'next/dynamic';

export const AmbientThreeBackdrop = dynamic(
  () => import('@/components/ThreeAmbientCanvas'),
  { ssr: false }
);

export const HeroThreeConstellation = dynamic(
  () => import('@/components/ThreeHeroConstellation'),
  { ssr: false }
);
