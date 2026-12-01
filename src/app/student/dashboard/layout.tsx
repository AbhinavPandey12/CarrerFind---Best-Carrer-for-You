import type { Metadata } from 'next';
import { buildMetadata } from '@/lib/seo';

export const metadata: Metadata = buildMetadata({
  title: 'Student Dashboard',
  description: 'Personal CareerFind student dashboard for assessments, saved careers, and shadowing bookings.',
  path: '/student/dashboard',
  noIndex: true,
});

export default function StudentDashboardLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
