'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';

export default function ErrorPage({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-xl flex-col items-center justify-center px-4 text-center">
      <h1 className="text-3xl font-bold tracking-tight text-primary">Something went wrong</h1>
      <p className="mt-4 text-base text-muted-foreground">
        We couldn&apos;t load this page. Please try again or return to a safe page.
      </p>
      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <Button type="button" onClick={reset}>Try again</Button>
        <Button asChild variant="outline"><Link href="/">Back to homepage</Link></Button>
      </div>
    </div>
  );
}
