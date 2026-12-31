'use client';

import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/components/auth/auth-provider';

export default function AdminPage() {
  const router = useRouter();
  const { signOut } = useAuth();

  async function handleLogout() {
    try {
      await signOut();
      router.replace('/login');
    } catch {
      router.replace('/login');
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center gap-6 bg-background px-4">
      <h1 className="text-2xl font-bold text-primary">Admin</h1>
      <Button type="button" variant="outline" onClick={() => void handleLogout()}>
        Log out
      </Button>
    </main>
  );
}
