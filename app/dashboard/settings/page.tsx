'use client';

import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAuth } from '@/components/auth/auth-provider';
import {
  getOwnerContact,
  updateOwnerContact,
  type OwnerContact,
} from '@/lib/auth-client';

export default function OwnerProfilePage() {
  const { accessToken } = useAuth();
  const [contact, setContact] = useState<OwnerContact | null>(null);
  const [phone, setPhone] = useState('');
  const [whatsappNumber, setWhatsappNumber] = useState('');
  const [contactConsent, setContactConsent] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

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
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : 'Could not save owner contact settings.');
    } finally {
      setIsSaving(false);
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
              onChange={(event) => setPhone(event.target.value)}
              required
              maxLength={32}
            />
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
    </section>
  );
}
