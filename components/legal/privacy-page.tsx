'use client';

import { useEffect, useState, type ReactNode } from 'react';
import Link from 'next/link';
import { ChevronDown, Eye, ShieldAlert } from 'lucide-react';

const lastUpdated = 'November 8, 2026';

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
        <p>Owner registration and authentication forms send account information to StrongHaul’s configured authentication API, including name, email address, phone number when required, and password for password-based registration. Google sign-in sends a Google ID token to the backend for server-side verification; the backend receives the verified account name and email, and asks new Google users for a phone number when one is required. The backend stores profile fields and a password hash for password-based accounts. Owners can also save an optional WhatsApp number and contact-display consent through Owner Profile. Equipment listings and listing reports are sent to the backend.</p>
        <p>Passwords are hashed with Argon2 by the backend and are not intentionally saved in frontend local storage. Authentication uses a short-lived access token held in memory and refresh-session cookies. The backend stores a hash of each refresh token with its account, creation, expiry and revocation information.</p>
        <p>The homepage may ask your browser for location permission. If allowed, the frontend reads device coordinates to estimate a nearby Ghanaian city in the browser; the StrongHaul application does not send or persist those coordinates. Your browser or device location provider may process a location request to provide the coordinates under its own settings and privacy terms; StrongHaul has not identified or verified that provider. A selected or detected city and equipment category may be placed in the Browse page URL when you search.</p>
        <p>When the site or remote image files load, hosting infrastructure and image hosts may process technical request information such as IP address, request time, URL and browser headers. The exact collection and retention depend on the deployed infrastructure and providers and must be confirmed before launch.</p>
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
        <p>Owner registration stores the account profile described above, including the phone number. In Owner Profile, an owner may save a WhatsApp number and explicitly consent to public display of contact details. The backend stores the consent timestamp. Withdrawing consent clears that timestamp and hides all of the owner’s listings from public browsing.</p>
        <p>Owners can submit and edit equipment title, category, description, location and hourly or daily price. The listing service stores these details and active status. Listing review decisions are not currently returned by the backend, and this frontend does not display a fabricated review status. Equipment photographs are not collected.</p>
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
        <p>The Report listing form sends the listing identifier, selected reason and any optional details to the backend, where the report is stored for review. Report submissions are rate-limited using the request’s client IP address. Do not include personal or sensitive information in report details.</p>
      </>
    ),
  },
  {
    id: 'device-and-technical-information',
    title: 'Device and Technical Information',
    content: (
      <>
        <p>The application does not contain code-defined analytics or a device-fingerprinting feature. The homepage can request browser geolocation permission and process coordinates locally to estimate a city. If you choose a city, that city and any selected category can be included in the Browse URL; precise coordinates are not sent to the authentication backend by the app. The backend’s rate limiter uses the request’s client IP address to apply request limits; its storage depends on deployment configuration.</p>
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
        <p>Account registration and authentication data is sent to and stored by the connected StrongHaul authentication backend. When an owner consents to contact display, their phone number and optional WhatsApp number are shared with every visitor to their active public listings. If a visitor submits a listing report, the report content is sent to and stored by the backend. The app code does not show a personal-information sale or a configured third-party analytics, notification or advertising provider.</p>
        <p>Technical information may be processed by the production hosting or CDN provider once deployed, and by remote image hosts when a browser requests their images. Actual providers, instructions, contracts, locations and log retention have not been verified.</p>
        <p>Information may also need to be disclosed where required by law or a valid legal process, subject to applicable requirements. Owners can withdraw contact-display consent through Owner Profile; withdrawal removes their listings from public browse and detail pages.</p>
      </>
    ),
  },
  {
    id: 'third-party-services-and-integrations',
    title: 'Third-Party Services and Integrations',
    content: (
      <>
        <p>The frontend connects to StrongHaul’s FastAPI authentication backend. That backend uses SQLAlchemy models for accounts and refresh sessions, Argon2 password hashing and JWT access tokens. The backend settings default to SQLite for local development and require PostgreSQL, secure cookies and shared rate-limit storage for production; the actual deployment configuration has not been verified. A Supabase package is present in frontend dependencies, but no Supabase client or data connection is used in the inspected code.</p>
        <p>No analytics, advertising, notification or email delivery integration was found. The repository is configured with a Netlify Next.js build plugin; whether the live service is hosted by Netlify and which associated services process production requests must be verified by the operator.</p>
        <p>The current interface loads some image assets directly from Pexels and Unsplash. Third-party providers may process connection data when those assets load. StrongHaul should review provider terms, privacy notices, transfer arrangements and whether locally hosting assets is preferable before launch.</p>
      </>
    ),
  },
  {
    id: 'cookies-and-tracking-technologies',
    title: 'Cookies and Tracking Technologies',
    content: (
      <>
        <p>The authentication backend sets <code>refresh_token</code> and <code>csrf_token</code> cookies for web sessions. Both are Secure, SameSite=Strict and scoped to <code>/api/v1/auth</code>; the refresh cookie is HttpOnly and the CSRF cookie is readable by the frontend. Their Max-Age defaults to 30 days. The frontend keeps the short-lived access token in memory. See the <Link href="/cookies" className="font-semibold text-accent underline underline-offset-4 hover:text-primary">Cookie Policy</Link> for the complete cookie and browser-storage inventory.</p>
        <p>Remote image responses may set provider-controlled security cookies. Pexels image responses were observed setting Cloudflare bot-management and rate-limiting cookies; StrongHaul does not set or control them. No analytics cookies or advertising trackers were identified in the current frontend. The legacy demo auth key is removed from local storage when the auth provider initializes; the app does not write it. See the <Link href="/cookies" className="font-semibold text-accent underline underline-offset-4 hover:text-primary">Cookie Policy</Link> for the complete inventory.</p>
      </>
    ),
  },
  {
    id: 'data-storage-and-security',
    title: 'Data Storage and Security',
    content: (
      <>
        <p>The authentication backend stores account profile information, Argon2 password hashes and refresh-session records. Raw refresh tokens are held in HttpOnly cookies and only their hashes are stored in the database. Access tokens are kept in frontend memory. These controls describe the code, not an assurance that the production deployment is secure.</p>
        <p>The backend uses SQLite by default for local development. Its production settings require a shared database and shared rate-limit storage, but production settings, hosting safeguards, backups, logs, access controls, incident response and processor agreements have not been verified. No security measure can be described as a guarantee.</p>
      </>
    ),
  },
  {
    id: 'data-retention-and-deletion',
    title: 'Data Retention and Deletion',
    content: (
      <>
        <p>Account and refresh-session records are stored in the configured backend database. Refresh sessions have an expiry (30 days by default) and a revocation timestamp. No account-deletion endpoint or cleanup job for expired session rows was found, so account deletion handling and database retention periods need to be established. Local storage from the previous demo auth flow is cleared when the frontend auth provider initializes.</p>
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
        <p>The authentication backend stores account information, but no account profile update/deletion endpoint or verified privacy-request channel is implemented. StrongHaul must publish a verified method for submitting access, correction, deletion and objection requests before launch and explain how requests will be verified and answered.</p>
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
        <p>Owner registration may include an optional marketing-consent choice. Its selection is stored in the backend account profile, but no promotional messages are sent and no email, SMS, push-notification or notification-delivery provider is configured.</p>
        <p>If StrongHaul later sends marketing communications, it should do so only with an appropriate legal basis and required consent, explain how to opt out, and honor withdrawal or objection requests. Transactional or service notifications should be separately described and implemented before being promised.</p>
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
        <p>No verified privacy email address, phone number or postal address is configured in this application. The <Link href="/help" className="font-semibold text-accent underline underline-offset-4 hover:text-primary">Help Center</Link> currently contains a frontend-only form; it does not send or save a message and should not be used for formal privacy requests or complaints.</p>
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
            <p className="text-sm font-semibold uppercase tracking-wider">StrongHaul Privacy</p>
          </div>
          <h1 className="mt-4 text-4xl font-bold tracking-tight text-primary sm:text-5xl">Privacy Policy</h1>
          <p className="mt-4 text-sm text-muted-foreground">Last updated: {lastUpdated}</p>
          <p className="mt-5 max-w-3xl border-l-2 border-warning bg-warning/10 px-4 py-3 text-sm leading-6 text-foreground">
            Owner registration, listing management, public contact consent and listing reports are connected to the backend. Help Center support and subscription workflows remain prototypes. This policy requires review by a qualified Ghanaian privacy lawyer and confirmation against live hosting and backend practices before public launch.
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