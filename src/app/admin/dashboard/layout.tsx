import type { Metadata } from 'next';
import { buildMetadata } from '@/lib/seo';

export const metadata: Metadata = buildMetadata({
  title: 'Admin Control Center',
  description: 'CareerFind administrative analytics, user retention, and platform monitoring.',
  path: '/admin/dashboard',
  noIndex: true,
});

export default function AdminDashboardLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
