import type { Metadata } from 'next';
import { buildMetadata } from '@/lib/seo';

export const metadata: Metadata = buildMetadata({
  title: 'Mentor Portal',
  description: 'Manage job shadowing requests and upcoming sessions on CareerFind.',
  path: '/mentor/dashboard',
  noIndex: true,
});

export default function MentorDashboardLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
