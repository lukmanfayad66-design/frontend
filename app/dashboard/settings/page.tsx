'use client';

import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { GoogleSignIn } from '@/components/auth/google-sign-in';
import { useAuth } from '@/components/auth/auth-provider';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import {
  AuthApiError,
  getOwnerContact,
  reauthenticateAccountDeletion,
  updateOwnerContact,
  type OwnerContact,
} from '@/lib/auth-client';

export default function OwnerProfilePage() {
  const router = useRouter();
  const { accessToken, user, deleteAccount } = useAuth();
  const [contact, setContact] = useState<OwnerContact | null>(null);
  const [phone, setPhone] = useState('');
  const [whatsappNumber, setWhatsappNumber] = useState('');
  const [contactConsent, setContactConsent] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [deletionPassword, setDeletionPassword] = useState('');
  const [deletionConfirmationToken, setDeletionConfirmationToken] = useState('');
  const [deletionPhrase, setDeletionPhrase] = useState('');
  const [deletionConfirmed, setDeletionConfirmed] = useState(false);
  const [isReauthenticating, setIsReauthenticating] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deletionError, setDeletionError] = useState('');
  const [contactFieldErrors, setContactFieldErrors] = useState<Record<string, string>>({});
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);

  const loadContact = useCallback(async () => {
    if (!accessToken) {
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    setError('');
    try {
      const result = await getOwnerContact(accessToken);
      setContact(result);
      setPhone(result.phone ?? '');
      setWhatsappNumber(result.whatsapp_number ?? '');
      setContactConsent(Boolean(result.contact_consent_at));
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'Could not load owner contact settings.');
    } finally {
      setIsLoading(false);
    }
  }, [accessToken]);

  useEffect(() => {
    void loadContact();
  }, [loadContact]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!accessToken) return;
    setIsSaving(true);
    setError('');
    setNotice('');
    setContactFieldErrors({});
    try {
      const updated = await updateOwnerContact(accessToken, {
        phone: phone.trim(),
        whatsapp_number: whatsappNumber.trim() || null,
        contact_consent: contactConsent,
      });
      setContact(updated);
      setPhone(updated.phone ?? '');
      setWhatsappNumber(updated.whatsapp_number ?? '');
      setContactConsent(Boolean(updated.contact_consent_at));
      setNotice(
        updated.contact_consent_at
          ? 'Contact consent saved. Your active listings can now appear publicly.'
          : 'Consent withdrawn. Your listings are hidden from public browsing.',
      );
      toast.success('Contact settings saved.');
    } catch (saveError) {
      const message = saveError instanceof Error ? saveError.message : 'Could not save owner contact settings.';
      setError(message);
      if (saveError instanceof AuthApiError) setContactFieldErrors(saveError.fieldErrors);
      toast.error(message);
    } finally {
      setIsSaving(false);
    }
  }

  async function handlePasswordReauthentication(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!accessToken) return;
    setIsReauthenticating(true);
    setDeletionError('');
    setDeletionConfirmationToken('');
    try {
      const challenge = await reauthenticateAccountDeletion(accessToken, {
        password: deletionPassword,
      });
      setDeletionConfirmationToken(challenge.confirmation_token);
      setDeletionPassword('');
      setDeletionPhrase('');
      setDeletionConfirmed(false);
    } catch (reauthenticationError) {
      const message = reauthenticationError instanceof Error
        ? reauthenticationError.message
        : 'Could not confirm your identity.';
      setDeletionError(
        message,
      );
      toast.error(message);
    } finally {
      setIsReauthenticating(false);
    }
  }

  const handleGoogleReauthentication = useCallback(async (googleIdToken: string) => {
    if (!accessToken) return;
    setDeletionError('');
    setDeletionConfirmationToken('');
    try {
      const challenge = await reauthenticateAccountDeletion(accessToken, {
        google_id_token: googleIdToken,
      });
      setDeletionConfirmationToken(challenge.confirmation_token);
      setDeletionPhrase('');
      setDeletionConfirmed(false);
    } catch (reauthenticationError) {
      const message = reauthenticationError instanceof Error
        ? reauthenticationError.message
        : 'Could not confirm your identity.';
      setDeletionError(
        message,
      );
      toast.error(message);
      throw reauthenticationError;
    }
  }, [accessToken]);

  async function handleAccountDeletion() {
    if (!deletionConfirmationToken || deletionPhrase !== 'DELETE' || !deletionConfirmed) return;
    setIsDeleting(true);
    setDeletionError('');
    try {
      await deleteAccount(deletionConfirmationToken);
      toast.success('Your account has been deleted.');
      router.replace('/');
    } catch (deleteError) {
      const message = deleteError instanceof Error
        ? deleteError.message
        : 'Account deletion failed. Your account has not been deleted.';
      setDeletionError(
        message,
      );
      toast.error(message);
      setIsDeleting(false);
    }
  }

  if (isLoading) {
    return <div role="status" className="rounded-xl border border-border bg-card p-6 text-muted-foreground">Loading contact settings...</div>;
  }

  return (
    <section className="mx-auto max-w-3xl rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-8">
      <p className="text-sm font-semibold uppercase tracking-wider text-accent">Owner Profile</p>
      <h1 className="mt-2 text-2xl font-bold tracking-tight text-primary sm:text-3xl">Public contact details</h1>
      <p className="mt-3 text-sm leading-6 text-muted-foreground">
        Your phone number is required. Listings appear publicly only while you consent to showing your contact details.
        Visitors can call you, and can contact you on WhatsApp when you provide a WhatsApp number.
      </p>

      <div className="mt-6 rounded-lg border border-accent/30 bg-accent/5 p-4 text-sm leading-6 text-foreground">
        Only share contact details you are comfortable making public. Verify the equipment and owner before arranging
        a rental or sending money; StrongHaul does not handle rental payments or agreements.
      </div>

      {error && (
        <div role="alert" className="mt-5 rounded-lg border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
          {error}
          {!contact && (
            <Button type="button" variant="outline" onClick={() => void loadContact()} className="ml-3">Try again</Button>
          )}
        </div>
      )}
      {notice && <p role="status" className="mt-5 rounded-lg bg-success/10 p-4 text-sm text-success">{notice}</p>}

      {contact && (
        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          <div className="space-y-2">
            <label htmlFor="owner-phone" className="text-sm font-medium text-foreground">Phone number</label>
            <Input
              id="owner-phone"
              name="phone"
              type="tel"
              autoComplete="tel"
              placeholder="+233 24 123 4567 or 024 123 4567"
              value={phone}
              onChange={(event) => {
                setPhone(event.target.value);
                setContactFieldErrors((current) => ({ ...current, phone: '' }));
              }}
              aria-invalid={Boolean(contactFieldErrors.phone)}
              aria-describedby={contactFieldErrors.phone ? 'owner-phone-error' : undefined}
              required
              maxLength={32}
            />
            {contactFieldErrors.phone && <p id="owner-phone-error" role="alert" className="text-sm text-destructive">{contactFieldErrors.phone}</p>}
            <p className="text-xs text-muted-foreground">Use a Ghanaian or international number.</p>
          </div>

          <div className="space-y-2">
            <label htmlFor="owner-whatsapp" className="text-sm font-medium text-foreground">WhatsApp number (optional)</label>
            <Input
              id="owner-whatsapp"
              name="whatsapp_number"
              type="tel"
              autoComplete="tel"
              placeholder="+233 24 123 4567 or 024 123 4567"
              value={whatsappNumber}
              onChange={(event) => setWhatsappNumber(event.target.value)}
              maxLength={32}
            />
          </div>

          <label htmlFor="owner-contact-consent" className="flex cursor-pointer items-start gap-3 rounded-lg border border-border p-4">
            <input
              id="owner-contact-consent"
              name="contact_consent"
              type="checkbox"
              checked={contactConsent}
              onChange={(event) => setContactConsent(event.target.checked)}
              className="mt-1 h-4 w-4 shrink-0 accent-primary"
            />
            <span className="text-sm leading-6 text-foreground">
              I explicitly consent to showing my phone number on all my active public listings. If I provide a WhatsApp
              number, I consent to showing that too. I can withdraw consent here at any time.
            </span>
          </label>

          <Button type="submit" disabled={isSaving}>
            {isSaving ? 'Saving...' : 'Save contact settings'}
          </Button>
        </form>
      )}

      {contact?.contact_consent_at && (
        <p className="mt-4 text-xs text-muted-foreground">
          Contact display consent recorded: {new Date(contact.contact_consent_at).toLocaleString()}
        </p>
      )}

      <section className="mt-10 border-t border-destructive/30 pt-8" aria-labelledby="delete-account-heading">
        <p className="text-sm font-semibold uppercase tracking-wider text-destructive">Account</p>
        <h2 id="delete-account-heading" className="mt-2 text-xl font-bold text-primary">Delete account</h2>
        <p className="mt-3 text-sm leading-6 text-muted-foreground">
          This permanently removes your profile, listings, listing photos and active sessions. Listing reports linked
          to your listings are unlinked and anonymized, then retained for 12 months after deletion before automatic
          removal. This action cannot be undone.
        </p>

        {deletionError && (
          <p role="alert" className="mt-4 rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
            {deletionError}
          </p>
        )}

        {!deletionConfirmationToken ? (
          <div className="mt-5 space-y-5">
            {(user?.auth_provider === 'local' || user?.auth_provider === 'both') && (
              <form onSubmit={handlePasswordReauthentication} className="max-w-md space-y-3">
                <label htmlFor="delete-account-password" className="block text-sm font-medium text-foreground">
                  Confirm with your password
                </label>
                <Input
                  id="delete-account-password"
                  type="password"
                  autoComplete="current-password"
                  value={deletionPassword}
                  onChange={(event) => setDeletionPassword(event.target.value)}
                  required
                />
                <Button type="submit" variant="outline" disabled={isReauthenticating || !deletionPassword}>
                  {isReauthenticating ? 'Checking password...' : 'Continue'}
                </Button>
              </form>
            )}

            {(user?.auth_provider === 'google' || user?.auth_provider === 'both') && (
              <div className="max-w-md space-y-3">
                <p className="text-sm font-medium text-foreground">Or confirm with your Google account</p>
                <GoogleSignIn
                  buttonText="signin_with"
                  onCredential={handleGoogleReauthentication}
                />
              </div>
            )}
          </div>
        ) : (
          <div className="mt-5 max-w-md space-y-4">
            <p role="status" className="rounded-lg bg-success/10 p-3 text-sm text-success">
              Identity confirmed. For your security, complete this deletion within five minutes.
            </p>
            <div className="space-y-2">
              <label htmlFor="delete-account-confirmation" className="block text-sm font-medium text-foreground">
                Type DELETE to confirm
              </label>
              <Input
                id="delete-account-confirmation"
                autoComplete="off"
                value={deletionPhrase}
                onChange={(event) => setDeletionPhrase(event.target.value)}
              />
            </div>
            <label htmlFor="delete-account-final-confirmation" className="flex cursor-pointer items-start gap-3 text-sm leading-6 text-foreground">
              <input
                id="delete-account-final-confirmation"
                type="checkbox"
                checked={deletionConfirmed}
                onChange={(event) => setDeletionConfirmed(event.target.checked)}
                className="mt-1 h-4 w-4 shrink-0 accent-destructive"
              />
              <span>I understand this permanently deletes my account and its listings.</span>
            </label>
            <div className="flex flex-wrap gap-3">
              <Button
                type="button"
                variant="destructive"
                disabled={isDeleting || deletionPhrase !== 'DELETE' || !deletionConfirmed}
                onClick={() => setIsDeleteDialogOpen(true)}
              >
                {isDeleting ? 'Deleting account...' : 'Permanently delete account'}
              </Button>
              <Button
                type="button"
                variant="outline"
                disabled={isDeleting}
                onClick={() => {
                  setDeletionConfirmationToken('');
                  setDeletionPhrase('');
                  setDeletionConfirmed(false);
                  setDeletionError('');
                }}
              >
                Cancel
              </Button>
            </div>
          </div>
        )}
        <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Permanently delete your account?</AlertDialogTitle>
              <AlertDialogDescription>
                Your profile, listings, contact details, photos, and active sessions will be removed. This cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel disabled={isDeleting} className="w-full sm:w-auto">Go back</AlertDialogCancel>
              <AlertDialogAction
                disabled={isDeleting}
                onClick={(event) => {
                  event.preventDefault();
                  void handleAccountDeletion();
                }}
                className="w-full bg-destructive text-destructive-foreground hover:bg-destructive/90 sm:w-auto"
              >
                {isDeleting ? 'Deleting account...' : 'Delete my account'}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </section>
    </section>
  );
}
