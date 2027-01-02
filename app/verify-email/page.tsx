'use client';

import { FormEvent, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { ArrowRight, LoaderCircle, MailCheck } from 'lucide-react';
import { toast } from 'sonner';
import { AuthShell } from '@/components/auth/auth-shell';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/components/auth/auth-provider';
import { resendVerificationCode } from '@/lib/auth-client';

export default function VerifyEmailPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { verifyEmail } = useAuth();
  const [email, setEmail] = useState(searchParams.get('email') ?? '');
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isResending, setIsResending] = useState(false);

  useEffect(() => {
    const queryEmail = searchParams.get('email');
    if (queryEmail) setEmail(queryEmail);
  }, [searchParams]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    setNotice('');

    if (!email.trim() || !/^\d{6}$/.test(code)) {
      setError('Enter your email address and the six-digit verification code.');
      return;
    }

    setIsSubmitting(true);
    try {
      const user = await verifyEmail(email.trim(), code);
      toast.success('Email verified. You are signed in.');
      router.replace(user.role === 'owner' ? '/dashboard' : '/browse');
    } catch (submitError) {
      const message = submitError instanceof Error ? submitError.message : 'Verification failed. Please try again.';
      setError(message);
      toast.error(message);
      setIsSubmitting(false);
    }
  }

  async function handleResend() {
    setError('');
    setNotice('');
    setIsResending(true);
    try {
      const result = await resendVerificationCode(email.trim());
      setNotice(result.message);
      toast.success(result.message);
    } catch (resendError) {
      const message = resendError instanceof Error ? resendError.message : 'Could not resend the verification code.';
      setError(message);
      toast.error(message);
    } finally {
      setIsResending(false);
    }
  }

  return (
    <AuthShell
      eyebrow="Verify your email"
      title="Enter your verification code"
      description="Use the six-digit code sent to your email address to activate your StrongHaul account."
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-accent/10 text-accent">
          <MailCheck className="h-7 w-7" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="verify-email">Email address</Label>
          <Input
            id="verify-email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="verify-code">Six-digit code</Label>
          <Input
            id="verify-code"
            name="code"
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            pattern="[0-9]{6}"
            maxLength={6}
            value={code}
            onChange={(event) => setCode(event.target.value.replace(/\D/g, '').slice(0, 6))}
            placeholder="000000"
            required
          />
        </div>

        {error && <p role="alert" className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">{error}</p>}
        {notice && <p role="status" className="rounded-lg bg-success/10 px-3 py-2 text-sm text-success">{notice}</p>}

        <Button type="submit" disabled={isSubmitting} className="h-12 w-full bg-accent text-base font-semibold text-accent-foreground hover:bg-accent/90">
          {isSubmitting ? <><LoaderCircle className="mr-2 h-4 w-4 animate-spin" /> Verifying...</> : <>Verify email <ArrowRight className="ml-2 h-4 w-4" /></>}
        </Button>
        <Button type="button" variant="outline" className="w-full" disabled={isResending || !email.trim()} onClick={handleResend}>
          {isResending ? <><LoaderCircle className="mr-2 h-4 w-4 animate-spin" /> Sending...</> : 'Resend verification code'}
        </Button>
        <p className="text-center text-sm text-muted-foreground">
          Already verified? <Link href="/login" className="font-semibold text-accent hover:underline">Sign in</Link>
        </p>
      </form>
    </AuthShell>
  );
}
