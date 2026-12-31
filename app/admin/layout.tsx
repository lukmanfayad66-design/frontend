'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { getAdminSession } from '@/lib/auth-client';
import { useAuth } from '@/components/auth/auth-provider';

export default function AdminLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { accessToken, status, user } = useAuth();
  const [authorized, setAuthorized] = useState(false);

  useEffect(() => {
    let active = true;
    setAuthorized(false);

    if (status === 'loading') return () => { active = false; };
    if (!user || !accessToken) {
      router.replace('/login');
      return () => { active = false; };
    }
    if (user.role !== 'admin') {
      router.replace('/browse');
      return () => { active = false; };
    }
    if (pathname !== '/admin') {
      router.replace('/admin');
      return () => { active = false; };
    }

    getAdminSession(accessToken)
      .then(() => {
        if (active) setAuthorized(true);
      })
      .catch(() => {
        if (active) router.replace('/login');
      });

    return () => { active = false; };
  }, [accessToken, pathname, router, status, user]);

  return authorized ? children : null;
}
