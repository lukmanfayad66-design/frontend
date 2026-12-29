'use client';

import { useEffect, type ReactNode } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { LoaderCircle } from 'lucide-react';
import { useAuth } from '@/components/auth/auth-provider';

export function AuthGate({
  children,
  allowedAccountType,
}: {
  children: ReactNode;
  allowedAccountType: 'owner';
}) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, status } = useAuth();

  useEffect(() => {
    if (status === 'loading') return;

    if (!user) {
      router.replace(`/login?redirect=${encodeURIComponent(pathname)}`);
      return;
    }

    if (user.role !== allowedAccountType) {
      router.replace('/browse');
    }
  }, [allowedAccountType, pathname, router, status, user]);

  if (status === 'loading' || !user || user.role !== allowedAccountType) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background text-muted-foreground">
        <LoaderCircle className="h-5 w-5 animate-spin" aria-label="Checking your account" />
      </div>
    );
  }

  return <>{children}</>;
}
