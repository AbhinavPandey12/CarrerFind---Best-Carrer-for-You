import type { Metadata } from 'next';
import { buildMetadata } from '@/lib/seo';

export const metadata: Metadata = buildMetadata({
  title: 'Manage Availability Slots',
  description: 'Publish and manage job shadowing availability slots on CareerFind.',
  path: '/mentor/availability',
  noIndex: true,
});

export default function MentorAvailabilityLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
