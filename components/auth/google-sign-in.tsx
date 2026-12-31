'use client';

import Script from 'next/script';
import { FormEvent, useEffect, useRef, useState } from 'react';
import { useAuth } from '@/components/auth/auth-provider';
import { AuthApiError, type AuthUser } from '@/lib/auth-client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

type GoogleCredentialResponse = {
  credential?: string;
};

type GoogleButtonOptions = {
  theme: 'outline';
  size: 'large';
  text: 'continue_with' | 'signin_with';
  shape: 'rectangular';
  logo_alignment: 'left';
  width: number;
};

type GoogleIdentity = {
  accounts: {
    id: {
      initialize: (options: {
        client_id: string;
        callback: (response: GoogleCredentialResponse) => void;
        ux_mode: 'popup';
        use_fedcm_for_button: true;
      }) => void;
      renderButton: (parent: HTMLElement, options: GoogleButtonOptions) => void;
    };
  };
};

declare global {
  interface Window {
    google?: GoogleIdentity;
  }
}

type GoogleSignInProps = {
  onStart?: () => void;
  onAuthenticated?: (user: AuthUser) => void;
  onCredential?: (idToken: string) => Promise<void>;
  termsAccepted?: boolean;
  buttonText?: GoogleButtonOptions['text'];
};

const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID?.trim() ?? '';

export function GoogleSignIn({
  onStart,
  onAuthenticated,
  onCredential,
  termsAccepted = false,
  buttonText = 'continue_with',
}: GoogleSignInProps) {
  const { signInWithGoogle } = useAuth();
  const buttonContainer = useRef<HTMLDivElement>(null);
  const credentialHandler = useRef<((idToken: string, phone?: string) => Promise<void>) | null>(null);
  const submissionActive = useRef(false);
  const [scriptReady, setScriptReady] = useState(false);
  const [buttonWidth, setButtonWidth] = useState(0);
  const [pendingCredential, setPendingCredential] = useState('');
  const [phone, setPhone] = useState('');
  const [requiresPhone, setRequiresPhone] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  async function submitCredential(idToken: string, phoneNumber?: string) {
    if (submissionActive.current) return;
    submissionActive.current = true;
    setError('');
    setIsSubmitting(true);
    onStart?.();

    try {
      if (onCredential) {
        await onCredential(idToken);
        setPendingCredential('');
        setRequiresPhone(false);
        return;
      }
      if (!termsAccepted) {
        setError('Please agree to the Terms and Privacy Policy before continuing with Google.');
        return;
      }
      const user = await signInWithGoogle(idToken, termsAccepted, phoneNumber);
      setPendingCredential('');
      setRequiresPhone(false);
      onAuthenticated?.(user);
    } catch (signInError) {
      if (
        signInError instanceof AuthApiError &&
        signInError.code === 'PHONE_REQUIRED' &&
        !phoneNumber
      ) {
        setPendingCredential(idToken);
        setRequiresPhone(true);
        return;
      }
      setError(signInError instanceof Error ? signInError.message : 'Google sign-in failed. Please try again.');
    } finally {
      submissionActive.current = false;
      setIsSubmitting(false);
    }
  }

  credentialHandler.current = submitCredential;

  useEffect(() => {
    const container = buttonContainer.current;
    if (!container) return;

    const updateWidth = () => {
      setButtonWidth(Math.min(400, Math.floor(container.getBoundingClientRect().width)));
    };
    const observer = new ResizeObserver(updateWidth);
    observer.observe(container);
    updateWidth();
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const container = buttonContainer.current;
    const identity = window.google?.accounts.id;
    if (!clientId || (!onCredential && !termsAccepted) || !scriptReady || !container || !identity || buttonWidth < 120) return;

    identity.initialize({
      client_id: clientId,
      ux_mode: 'popup',
      use_fedcm_for_button: true,
      callback: (response) => {
        if (!response.credential) {
          setError('Google did not return a sign-in credential. Please try again.');
          return;
        }
        void credentialHandler.current?.(response.credential);
      },
    });
    identity.renderButton(container, {
      theme: 'outline',
      size: 'large',
      text: buttonText,
      shape: 'rectangular',
      logo_alignment: 'left',
      width: buttonWidth,
    });

    return () => container.replaceChildren();
  }, [buttonText, buttonWidth, onCredential, scriptReady, termsAccepted]);

  async function handlePhoneSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!pendingCredential) return;
    await submitCredential(pendingCredential, phone.trim());
  }

  return (
    <div className="space-y-4">
      {clientId && (termsAccepted || onCredential) ? (
        <>
          <div className="relative flex items-center py-1">
            <span className="flex-1 border-t border-border" />
            <span className="px-3 text-xs text-muted-foreground">or continue with</span>
            <span className="flex-1 border-t border-border" />
          </div>
          <div ref={buttonContainer} className="flex min-h-10 w-full justify-center" />
          <Script
            src="https://accounts.google.com/gsi/client"
            strategy="afterInteractive"
            onReady={() => setScriptReady(true)}
            onError={() => setError('Google sign-in could not be loaded. Please try again later.')}
          />
        </>
      ) : (
        <p role="status" className="text-center text-sm text-muted-foreground">
          {clientId
            ? 'Agree to the Terms and Privacy Policy before continuing with Google.'
            : 'Google sign-in is not configured. Set NEXT_PUBLIC_GOOGLE_CLIENT_ID in the frontend environment.'}
        </p>
      )}

      {requiresPhone && (
        <form onSubmit={handlePhoneSubmit} className="space-y-3 rounded-lg border border-border p-4">
          <div className="space-y-2">
            <Label htmlFor="google-phone">Phone number</Label>
            <Input
              id="google-phone"
              name="phone"
              type="tel"
              autoComplete="tel"
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              placeholder="+233 20 123 4567"
              minLength={7}
              maxLength={32}
              required
            />
            <p className="text-xs text-muted-foreground">
              Add a phone number so customers can contact you about your listings.
            </p>
          </div>
          <div className="flex gap-3">
            <Button type="submit" disabled={isSubmitting} className="flex-1">
              {isSubmitting ? 'Creating account...' : 'Continue'}
            </Button>
            <Button
              type="button"
              variant="outline"
              disabled={isSubmitting}
              onClick={() => {
                setPendingCredential('');
                setRequiresPhone(false);
                setPhone('');
                setError('');
              }}
            >
              Cancel
            </Button>
          </div>
        </form>
      )}

      {error && <p role="alert" className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">{error}</p>}
    </div>
  );
}
