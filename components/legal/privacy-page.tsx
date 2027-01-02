'use client';

import { useEffect, useState, type ReactNode } from 'react';
import Link from 'next/link';
import { ChevronDown, Eye, ShieldAlert } from 'lucide-react';

const lastUpdated = 'December 31, 2026';

const privacySections: { id: string; title: string; content: ReactNode }[] = [
  {
    id: 'introduction',
    title: 'Introduction',
    content: (
      <>
        <p>StrongHaul is an equipment rental marketplace that connects equipment owners with people looking to rent construction equipment, heavy machinery and trucks. The platform initially focuses on Ghana and is intended to support expansion into other markets.</p>
        <p>This notice describes information handled by the connected authentication frontend and backend, and identifies marketplace functions that remain unimplemented or unverified. Hosting, operational practices and legal details still require confirmation before this is a complete production privacy notice.</p>
        <p>StrongHaul should identify the legal entity that determines the purposes and means of processing personal data and confirm its controller and processor responsibilities under Ghana’s Data Protection Act, 2012 (Act 843) and other applicable law. This application does not establish the entity’s legal identity or Data Protection Commission registration status.</p>
      </>
    ),
  },
  {
    id: 'information-we-collect',
    title: 'Information We Collect',
    content: (
      <>
        <p>Owner registration and authentication forms send account information to StrongHaul’s configured authentication API, including name, email address, phone number and password for password-based registration. Google sign-in sends a Google ID token to the backend for server-side verification; the backend receives the verified account name and email, and asks new Google users for a phone number. The backend stores profile fields, legal-document acceptance versions and timestamp, and a password hash for password-based accounts. Owners can save an optional WhatsApp number and contact-display consent. Equipment listings, listing reports and listing photos are sent to the backend; photo files are uploaded to Cloudinary.</p>
        <p>Passwords are hashed with Argon2 by the backend and are not intentionally saved in frontend local storage. Authentication uses a short-lived access token held in memory and refresh-session cookies. The backend stores a hash of each refresh token with its account, creation, expiry and revocation information.</p>
        <p>The homepage may ask your browser for location permission. If allowed, the frontend reads device coordinates to estimate a nearby Ghanaian city in the browser; the StrongHaul application does not send or persist those coordinates. Your browser or device location provider may process a location request to provide the coordinates under its own settings and privacy terms; StrongHaul has not identified or verified that provider. A selected or detected city and equipment category may be placed in the Browse page URL when you search.</p>
        <p>When a web authentication session is created or refreshed, the backend stores the client IP address and browser User-Agent value with the refresh-session record. The IP address is also used for rate limiting. Hosting infrastructure and image hosts may separately process technical request data; production providers and their log-retention periods are not verified.</p>
      </>
    ),
  },
  {
    id: 'account-and-registration-information',
    title: 'Account and Registration Information',
    content: (
      <>
        <p>Only equipment owners can create accounts. Password-based registration collects full name, email address, phone number and password. Google registration creates an owner account from a Google-verified identity and requests a phone number when required. The backend stores the account profile and a password hash generated with Argon2 for password-based accounts, not the submitted password.</p>
        <p>Sign-in supports email and password or Google. For Google sign-in, the frontend sends the Google ID token to StrongHaul’s backend, which verifies it server-side. On successful web sign-in, the backend issues an access token for in-memory frontend use and sets refresh-session cookies; the refresh token is not returned in the web response body. The backend database stores the account and hashed refresh-session records. Email-verification and password-reset flows are implemented; successful email delivery depends on the backend’s configured provider and deployment settings.</p>
        <p>The frontend removes the old demo auth record from local storage when it initializes. Do not rely on the former demo password or account data as an account in the connected service.</p>
      </>
    ),
  },
  {
    id: 'equipment-owner-information',
    title: 'Equipment Owner Information',
    content: (
      <>
        <p>Owner registration stores the account profile described above, including the phone number and legal-acceptance version and timestamp. In Owner Profile, an owner may save a WhatsApp number and explicitly consent to public display of contact details. The backend stores the consent timestamp. Withdrawing consent clears that timestamp and hides the owner’s listings from public browsing.</p>
        <p>Owners can submit and edit equipment title, category, description, location, pricing and active status. Owners may upload JPG, PNG or WebP listing photos (up to 5 MB each, with a per-listing maximum enforced by the backend). Photo files are processed and stored by Cloudinary; the backend database stores the photo’s Cloudinary identifier, secure URL, listing association and status. Listing review decisions are not returned by the current listing API.</p>
      </>
    ),
  },
  {
    id: 'renter-information',
    title: 'Renter Information',
    content: (
      <>
        <p>Visitors can browse active, contact-consented equipment listings from the StrongHaul listing service without registering. Visitors are not asked to create renter accounts.</p>
        <p>StrongHaul does not collect rental requests, booking details or renter messages. A visitor who selects Call or Contact on WhatsApp leaves the website or opens their device’s calling or WhatsApp application; those services process the resulting communication under their own terms. StrongHaul does not manage rental arrangements or payments.</p>
      </>
    ),
  },
  {
    id: 'equipment-listings-and-uploaded-content',
    title: 'Equipment Listings and Uploaded Content',
    content: (
      <>
        <p>Equipment displayed in browse, listing details and the owner dashboard is retrieved from the StrongHaul listing service. Owners can submit and update listing information and toggle active status. Public listings must be active and the owner must have a phone number and current contact-display consent. The owner’s phone number is displayed to visitors; an optional WhatsApp number is displayed only when provided. Inactive or non-consented listings are visible only to their owner. Listing photos and document uploads are not supported.</p>
        <p>The current listing service does not return moderation decisions. Owners should not treat the frontend’s review-status-unavailable message as an approval or rejection.</p>
      </>
    ),
  },
  {
    id: 'rental-enquiries-and-booking-information',
    title: 'Public Contact and Listing Reports',
    content: (
      <>
        <p>Public listing details include the phone number the owner consented to display and, when provided, the owner’s WhatsApp number. These details are available to anyone viewing a public listing. Selecting a contact link starts a call or opens WhatsApp outside StrongHaul; StrongHaul does not receive the resulting conversation.</p>
        <p>The Report listing form sends the listing identifier, selected reason and optional free-text details to the backend database. Report submissions are rate-limited using the request’s client IP address. Do not include personal or sensitive information in report details. A report-review or response workflow is not implemented.</p>
      </>
    ),
  },
  {
    id: 'device-and-technical-information',
    title: 'Device and Technical Information',
    content: (
      <>
        <p>The application does not contain code-defined analytics or a device-fingerprinting feature. The homepage can request browser geolocation permission and process coordinates locally to estimate a city. If you choose a city, that city and any selected category can be included in the Browse URL; precise coordinates are not sent to the authentication backend by the app. The backend stores the client IP address and User-Agent with refresh-session records and uses the client IP address for rate limiting; rate-limit storage depends on deployment configuration.</p>
        <p>The repository includes a Netlify Next.js build adapter, but the actual production host, CDN, access logs, error monitoring, log fields and retention periods were not verified. Providers used to deliver the site may process technical request information to operate or protect the service. StrongHaul must confirm the deployed setup and update this notice accordingly.</p>
        <p>Some images are loaded directly from Pexels and Unsplash image domains. A request to those image hosts may expose technical connection information, including your IP address and request headers, to the relevant host. StrongHaul has not verified those providers’ current retention, processing locations or terms for this deployment.</p>
      </>
    ),
  },
  {
    id: 'how-we-use-personal-information',
    title: 'How We Use Personal Information',
    content: (
      <>
        <p>Account information is used by the authentication backend to create accounts, verify credentials, maintain refresh sessions and return the user profile and role for dashboard routing. Browser geolocation, if permitted, is used locally to estimate a city for the homepage search. Search filters, FAQ searches and form validation operate in browser state.</p>
        <p>Listing reports are stored by the backend for review and rate-limited using the request’s client IP address. The separate Help Center support form does not send or store submissions. Notifications and subscription features are not connected to backend services. StrongHaul does not provide an equipment enquiry, booking or rental-payment service.</p>
        <p>Before production launch, StrongHaul should document each actual purpose and lawful basis, collect only necessary information, keep it accurate, and ensure the purpose is communicated clearly in accordance with Act 843 and other applicable law.</p>
      </>
    ),
  },
  {
    id: 'how-we-share-personal-information',
    title: 'How We Share Personal Information',
    content: (
      <>
        <p>Account registration and authentication data is sent to and stored by the connected StrongHaul authentication backend. Google receives and verifies Google sign-in credentials according to Google’s services; the backend receives the ID token and verifies it server-side. When an owner consents to contact display, their phone number and optional WhatsApp number are shared with visitors to active public listings. Listing photos are uploaded to Cloudinary, which processes and stores those files. Verification, password-reset and account-security emails (including listing-hidden, account-change, suspension, restoration and deletion notices) are sent through the configured SMTP service (Resend when the production settings use smtp.resend.com). Owner in-app notification records are stored in the StrongHaul database and deleted with the owner account. Listing reports are stored by the backend.</p>
        <p>The backend database provider is selected by the private <code>DATABASE_URL</code> setting; the production database host, provider and processing location have not been verified and must be supplied by the operator. Technical information may also be processed by production hosting/CDN providers and remote image hosts. Their identities, instructions, locations and log-retention periods have not been confirmed.</p>
        <p>Information may also need to be disclosed where required by law or a valid legal process, subject to applicable requirements. Owners can withdraw contact-display consent through Owner Profile; withdrawal removes their listings from public browse and detail pages.</p>
      </>
    ),
  },
  {
    id: 'third-party-services-and-integrations',
    title: 'Third-Party Services and Integrations',
    content: (
      <>
        <p>The frontend connects to StrongHaul’s FastAPI backend. The backend uses SQLAlchemy for accounts, listings, listing photos, reports, in-app notifications, refresh sessions and verification codes; Argon2 for password hashing; and JWT access tokens. The database provider is selected by the private <code>DATABASE_URL</code> setting; the deployed database host is unknown from this code. Google Identity Services is used for Google sign-in, Cloudinary for listing-photo uploads and deletion, and the configured SMTP service for verification, password-reset and owner account-security emails (Resend when the configured host is <code>smtp.resend.com</code>). In development and tests, email codes are printed to the local console. Actual production database, mail and hosting settings must be confirmed by the operator. In-app notifications are delivered by the StrongHaul backend; no push-notification provider is connected.</p>
        <p>A Supabase package is present in frontend dependencies, but no Supabase client or data connection is used in the inspected code. No analytics service connection was found. The repository includes a Netlify Next.js build plugin, but the actual production host must be confirmed by the operator.</p>
        <p>The current interface also loads some illustrative image assets from Pexels and Unsplash. Those providers may process connection data when images load; their terms, processing locations and transfer arrangements should be reviewed before launch.</p>
      </>
    ),
  },
  {
    id: 'cookies-and-tracking-technologies',
    title: 'Cookies',
    content: (
      <>
        <p>After web sign-in, email verification or Google sign-in, the authentication backend sets first-party <code>refresh_token</code> and <code>csrf_token</code> cookies. Both are host-only, Secure, <code>SameSite=Strict</code> and scoped to <code>/api/v1/auth</code>. The refresh cookie is HttpOnly; the CSRF cookie is readable by frontend JavaScript and is returned in a request header for CSRF checks. Their Max-Age follows <code>REFRESH_TOKEN_EXPIRE_DAYS</code>, which defaults to 30 days. Refresh rotates both cookies; logout and account deletion clear them. The access token is held in memory and defaults to a 15-minute lifetime.</p>
        <p>Pexels image responses were observed setting Cloudflare’s <code>__cf_bm</code> cookie (HttpOnly, Secure, SameSite=None, Partitioned; 30 minutes of inactivity) and <code>_cfuvid</code> cookie (HttpOnly, Secure, SameSite=None; browser-session lifetime). They are controlled by Cloudflare on its domain for provider security. Google may use provider-controlled cookies if the user chooses Google sign-in; their names and lifetimes are controlled by Google and may vary by browser/FedCM behavior. The app does not set analytics or advertising cookies. It only removes the legacy <code>localStorage[&quot;stronghaul-demo-auth&quot;]</code> key; it does not write it. See the <Link href="/cookies" className="font-semibold text-accent underline underline-offset-4 hover:text-primary">Cookie Policy</Link> for additional browser-storage details.</p>
      </>
    ),
  },
  {
    id: 'data-storage-and-security',
    title: 'Data Storage and Security',
    content: (
      <>
        <p>The authentication backend stores account profile information, Argon2 password hashes, legal-acceptance versions and timestamp, listing details and Cloudinary photo metadata, reports, and refresh-session records. Raw refresh tokens are held in HttpOnly cookies and only their hashes are stored in the database. Refresh-session records include IP address and User-Agent values. Access tokens are kept in frontend memory. These controls describe code behavior, not a guarantee about production security.</p>
        <p>The database connection and provider are configured by <code>DATABASE_URL</code>; the deployed database host is unknown. Production hosting safeguards, backups, logs, access controls, incident response and processor agreements have not been verified.</p>
      </>
    ),
  },
  {
    id: 'data-retention-and-deletion',
    title: 'Data Retention and Deletion',
    content: (
      <>
        <p>Owners can request account deletion from Owner Profile after re-confirming with their password or Google account and completing a final confirmation. The backend deletes the user, listings, listing-photo metadata, in-app notifications, refresh sessions and verification codes; it also attempts to remove listing images from Cloudinary before completing deletion. Web refresh and CSRF cookies are cleared. A Cloudinary deletion failure pauses account deletion and returns an error for retry.</p>
        <p>Reports attached to the deleted owner’s listings are unlinked, have free-text details removed and timestamps reduced to the month. These anonymized reports are retained for 12 months from account deletion, then removed by a daily backend cleanup task. Refresh sessions become unusable after 30 days by default; retention of expired session rows is not confirmed. Local storage from the previous demo auth flow is cleared when the frontend auth provider initializes.</p>
        <p>Form inputs that are only validated in component state are not stored by the app and generally disappear when the page is left or reloaded. Geolocation coordinates are used transiently in browser code and are not persisted by the app. Actual infrastructure log retention is not known.</p>
        <p>For production, StrongHaul should set and document retention periods by data type, delete or de-identify information when no longer needed, and retain information longer only where required or permitted by law.</p>
      </>
    ),
  },
  {
    id: 'international-data-transfers',
    title: 'International Data Transfers',
    content: (
      <>
        <p>Account data is sent to the authentication backend configured for the frontend. The code does not identify the production backend host or the physical location of its database. Direct requests for remote images and the eventual hosting/CDN environment may be handled outside Ghana; the relevant providers and processing locations have not been confirmed.</p>
        <p>Before production launch, StrongHaul should identify all processing locations and recipients, assess cross-border transfer requirements under Act 843 and other applicable law, and implement any required safeguards, notices and agreements. StrongHaul’s initial focus on Ghana does not establish that all data remains in Ghana.</p>
      </>
    ),
  },
  {
    id: 'user-privacy-rights',
    title: 'User Privacy Rights',
    content: (
      <>
        <p>Subject to applicable law, including Ghana’s Data Protection Act, 2012 (Act 843), you may have rights to request access to personal information, ask for inaccurate information to be corrected, request deletion where legally applicable, raise concerns about processing and withdraw consent where consent is the relevant lawful basis.</p>
        <p>Owners can delete their account from Owner Profile using the reauthentication and confirmation flow described above. Other data-rights requests, including access or correction requests, do not have a dedicated verified privacy-request channel in the application; StrongHaul must publish one before launch and explain how such requests will be verified and answered.</p>
        <p>You may also raise a complaint with Ghana’s Data Protection Commission through its current official channels. StrongHaul’s registration status with the Commission has not been verified and is not represented here.</p>
      </>
    ),
  },
  {
    id: 'childrens-privacy',
    title: 'Children’s Privacy',
    content: (
      <>
        <p>StrongHaul is intended for people with legal capacity to use the marketplace, not as a service directed to children. No age-verification feature is implemented in this frontend.</p>
        <p>A person under the applicable legal age may use the service only with legally valid authorization and where permitted by law. StrongHaul should establish and review an age and authorization process with Ghanaian counsel before launch. If you believe a child’s personal information has been provided, a verified privacy contact process is required to raise that concern.</p>
      </>
    ),
  },
  {
    id: 'marketing-and-notifications',
    title: 'Marketing and Notifications',
    content: (
      <>
        <p>Owner registration may include an optional marketing-consent choice. Its selection is stored in the backend account profile, but no promotional messages are sent. The owner dashboard stores service notifications in the backend, including the owner, event type, related listing when applicable, message, creation time and read time for welcome, listing created/hidden/restored, password changed, account details changed and account restored events. The dashboard checks for unread notifications when loaded and about once per minute. Selecting a notification opens the related owner page; owners can mark notifications read individually or all at once. Notification records are removed when the owner account is deleted.</p>
        <p>Service emails are sent for listing hidden, password or account-detail changes, account suspension/restoration, and account deletion. Suspension emails include the reason and the support contact configured by StrongHaul. Deletion emails explain that anonymised listing reports are retained for 12 months. Email delivery depends on configured SMTP settings; a delivery failure does not reverse the account or listing change. No SMS or push-notification provider is connected.</p>
        <p>If StrongHaul later sends marketing communications, it should do so only with an appropriate legal basis and required consent, explain how to opt out, and honor withdrawal or objection requests.</p>
      </>
    ),
  },
  {
    id: 'changes-to-this-privacy-policy',
    title: 'Changes to This Privacy Policy',
    content: (
      <>
        <p>This policy may be updated when StrongHaul’s data practices, services or legal obligations change. The “Last updated” date identifies the version date.</p>
        <p>Material changes should be communicated through an appropriate channel when available and as required by law. Before production launch, StrongHaul should establish how notices are delivered and how consent or other legal bases are recorded where required.</p>
      </>
    ),
  },
  {
    id: 'contact-and-privacy-complaints',
    title: 'Contact and Privacy Complaints',
    content: (
      <>
        <p>TODO: add a verified privacy email address, phone number or postal address before launch. The <Link href="/help" className="font-semibold text-accent underline underline-offset-4 hover:text-primary">Help Center</Link> currently contains a frontend-only form; it does not send or save a message and should not be used for formal privacy requests or complaints.</p>
        <p>StrongHaul must publish and verify a privacy contact channel and establish a process for handling data-subject requests and complaints before public launch. Individuals may also contact Ghana’s Data Protection Commission through its current official channels. Do not send sensitive information through a form that is not connected to a secure service.</p>
      </>
    ),
  },
];

export function PrivacyPage() {
  const [activeSection, setActiveSection] = useState(privacySections[0].id);
  const [mobileTocOpen, setMobileTocOpen] = useState(false);

  useEffect(() => {
    function updateActiveSection() {
      let currentSection = privacySections[0].id;

      for (const section of privacySections) {
        const element = document.getElementById(section.id);
        if (element && element.getBoundingClientRect().top <= 160) {
          currentSection = section.id;
        } else {
          break;
        }
      }

      setActiveSection(currentSection);
    }

    updateActiveSection();
    window.addEventListener('scroll', updateActiveSection, { passive: true });
    window.addEventListener('hashchange', updateActiveSection);

    return () => {
      window.removeEventListener('scroll', updateActiveSection);
      window.removeEventListener('hashchange', updateActiveSection);
    };
  }, []);

  function handleTocClick(sectionId: string) {
    setActiveSection(sectionId);
    setMobileTocOpen(false);
  }

  return (
    <div className="bg-background text-foreground">
      <header className="border-b border-border bg-card">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
          <div className="flex items-center gap-3 text-accent">
            <Eye className="h-5 w-5" />
            <p className="text-sm font-semibold uppercase tracking-wider">StrongHaul Privacy — DRAFT</p>
          </div>
          <h1 className="mt-4 text-4xl font-bold tracking-tight text-primary sm:text-5xl">Privacy Policy</h1>
          <p className="mt-4 text-sm text-muted-foreground">Last updated: {lastUpdated}</p>
          <p className="mt-5 max-w-3xl border-l-2 border-warning bg-warning/10 px-4 py-3 text-sm leading-6 text-foreground">
            DRAFT — Owner registration, listing management, photos, account deletion, public contact consent, listing reports and owner notifications are connected to the backend. Help Center support and subscription workflows remain prototypes. This policy requires review by qualified Ghanaian privacy counsel and confirmation against live provider settings before public launch.
          </p>
          <div className="mt-4 flex max-w-3xl items-start gap-3 border border-destructive/25 bg-destructive/5 p-4 text-sm leading-6 text-foreground">
            <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-destructive" />
            <p><strong>Deployment warning:</strong> the backend hashes passwords with Argon2, but production security depends on HTTPS, secure cookie configuration, database controls and the deployed environment. Those production controls have not been independently verified.</p>
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-8 sm:px-6 lg:grid-cols-[260px_minmax(0,1fr)] lg:gap-12 lg:px-8 lg:py-12">
        <aside className="h-fit lg:sticky lg:top-24">
          <button
            type="button"
            aria-expanded={mobileTocOpen}
            aria-controls="privacy-toc"
            onClick={() => setMobileTocOpen((open) => !open)}
            className="flex min-h-11 w-full items-center justify-between border border-border bg-card px-4 text-left text-sm font-semibold text-primary lg:hidden"
          >
            On this page
            <ChevronDown className={`h-4 w-4 transition-transform ${mobileTocOpen ? 'rotate-180' : ''}`} />
          </button>
          <nav
            id="privacy-toc"
            aria-label="Privacy Policy sections"
            className={`${mobileTocOpen ? 'block' : 'hidden'} mt-2 max-h-[65vh] overflow-y-auto border border-border bg-card p-2 lg:mt-0 lg:block lg:max-h-[calc(100vh-8rem)] lg:border-0 lg:bg-transparent lg:p-0`}
          >
            <p className="mb-3 hidden px-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground lg:block">On this page</p>
            <ol className="space-y-0.5">
              {privacySections.map((section, index) => {
                const active = activeSection === section.id;
                return (
                  <li key={section.id}>
                    <a
                      href={`#${section.id}`}
                      onClick={() => handleTocClick(section.id)}
                      aria-current={active ? 'location' : undefined}
                      className={`flex min-h-9 items-start gap-2 border-l-2 px-3 py-2 text-xs leading-5 transition-colors ${active ? 'border-accent bg-accent/5 font-semibold text-primary' : 'border-transparent text-muted-foreground hover:border-border hover:text-primary'}`}
                    >
                      <span className="shrink-0 tabular-nums text-muted-foreground">{index + 1}.</span>
                      <span>{section.title}</span>
                    </a>
                  </li>
                );
              })}
            </ol>
          </nav>
        </aside>

        <article className="min-w-0 divide-y divide-border border-y border-border bg-card px-5 sm:px-8">
          {privacySections.map((section, index) => (
            <section key={section.id} id={section.id} className="scroll-mt-24 py-8 first:pt-8 last:pb-10">
              <p className="text-xs font-semibold uppercase tracking-wider text-accent">Section {index + 1}</p>
              <h2 className="mt-2 text-xl font-bold tracking-tight text-primary sm:text-2xl">{section.title}</h2>
              <div className="privacy-copy mt-4 space-y-4 text-sm leading-7 text-muted-foreground [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-6 [&_li]:pl-1 [&_li::marker]:text-accent">
                {section.content}
              </div>
            </section>
          ))}
        </article>
      </div>
    </div>
  );
}