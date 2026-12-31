'use client';

import { FormEvent, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRight, LoaderCircle } from 'lucide-react';
import { AuthShell } from '@/components/auth/auth-shell';
import { GoogleSignIn } from '@/components/auth/google-sign-in';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { LEGAL_DOCUMENT_VERSION, registerAccount } from '@/lib/auth-client';

export default function RegisterPage() {
  const router = useRouter();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');

    if (!fullName.trim() || !email.trim() || !phone.trim() || !password || !confirmPassword) {
      setError('Please complete all required fields.');
      return;
    }

    if (!termsAccepted) {
      setError('You must agree to the Terms and Privacy Policy to create an account.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    if (password.length < 12) {
      setError('Use at least 12 characters for your password.');
      return;
    }

    setIsSubmitting(true);
    try {
      await registerAccount({
        name: fullName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        password,
        role: 'owner',
        marketing_consent: false,
        terms_accepted: true,
        terms_version: LEGAL_DOCUMENT_VERSION,
        privacy_version: LEGAL_DOCUMENT_VERSION,
      });
      router.push(`/verify-email?email=${encodeURIComponent(email.trim())}`);
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : 'Registration failed. Please try again.');
      setIsSubmitting(false);
    }
  }

  return (
    <AuthShell
      eyebrow="Create account"
      title="Join Stronghaul"
      description="Create an equipment owner account to list and manage your equipment."
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="space-y-2">
          <Label htmlFor="register-name">Full name</Label>
          <Input id="register-name" value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Kwame Asare" required />
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="register-email">Email address</Label>
            <Input id="register-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@email.com" required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="register-phone">Phone number</Label>
            <Input id="register-phone" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+233 20 123 4567" required />
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="register-password">Password</Label>
            <Input id="register-password" type="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="At least 12 characters" minLength={12} required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="register-confirm-password">Confirm password</Label>
            <Input id="register-confirm-password" type="password" autoComplete="new-password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} placeholder="Repeat your password" minLength={12} required />
          </div>
        </div>

        {error && <p className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">{error}</p>}

        <label htmlFor="register-legal-acceptance" className="flex cursor-pointer items-start gap-3 text-sm leading-6 text-foreground">
          <input
            id="register-legal-acceptance"
            type="checkbox"
            checked={termsAccepted}
            onChange={(event) => setTermsAccepted(event.target.checked)}
            required
            className="mt-1 h-4 w-4 shrink-0 accent-primary"
          />
          <span>
            I agree to the{' '}
            <Link href="/terms" className="font-semibold text-accent underline underline-offset-4 hover:text-primary">Terms</Link>
            {' '}and{' '}
            <Link href="/privacy" className="font-semibold text-accent underline underline-offset-4 hover:text-primary">Privacy Policy</Link>.
          </span>
        </label>
        <Button type="submit" disabled={isSubmitting} className="h-12 w-full bg-accent text-base font-semibold text-accent-foreground hover:bg-accent/90">
          {isSubmitting ? <><LoaderCircle className="mr-2 h-4 w-4 animate-spin" /> Creating account...</> : <>Create account <ArrowRight className="ml-2 h-4 w-4" /></>}
        </Button>
      </form>
      <GoogleSignIn
        termsAccepted={termsAccepted}
        onAuthenticated={(signedInUser) => {
          router.replace(signedInUser.role === 'owner' ? '/dashboard' : '/browse');
        }}
      />
      <p className="text-center text-sm text-muted-foreground">
        Already have an account?{' '}
        <Link href="/login" className="font-semibold text-accent hover:underline">Sign in</Link>
      </p>
    </AuthShell>
  );
}
