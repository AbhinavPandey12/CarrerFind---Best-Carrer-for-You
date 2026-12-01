import { redirect } from 'next/navigation';

interface RegisterPageProps {
  searchParams?: { role?: string; redirect?: string };
}

export default function RegisterRedirectPage({ searchParams }: RegisterPageProps) {
  const params = new URLSearchParams({ mode: 'signup' });
  if (searchParams?.role === 'MENTOR' || searchParams?.role === 'STUDENT') {
    params.set('role', searchParams.role);
  }
  if (searchParams?.redirect && searchParams.redirect.startsWith('/') && !searchParams.redirect.startsWith('//')) {
    params.set('redirect', searchParams.redirect);
  }
  redirect(`/auth/login?${params.toString()}`);
}
