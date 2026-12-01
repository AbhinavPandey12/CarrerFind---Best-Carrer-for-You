import type { Metadata } from 'next';
import { buildMetadata } from '@/lib/seo';

export const metadata: Metadata = buildMetadata({
  title: 'Saved Careers & Watchlist',
  description: 'Your saved career paths and bookmarked Day in the Life videos on CareerFind.',
  path: '/student/saved',
  noIndex: true,
});

export default function StudentSavedLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
