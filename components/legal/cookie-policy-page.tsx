'use client';

import { useEffect, useState, type ReactNode } from 'react';
import Link from 'next/link';
import { ChevronDown, Cookie, ShieldCheck } from 'lucide-react';

const lastUpdated = 'December 30, 2026';

const cookieSections: { id: string; title: string; content: ReactNode }[] = [
  {
    id: 'introduction',
    title: 'Introduction',
    content: (
      <>
        <p>Cookies are small data files that a website or a service it uses may store in a browser. Similar technologies can store or access information through browser or device storage.</p>
        <p>This policy lists cookies and browser storage found in the StrongHaul frontend and backend code, plus cookies observed in responses from remote image providers. Third-party behavior can vary by browser, provider configuration and deployment.</p>
      </>
    ),
  },
  {
    id: 'cookies-currently-used',
    title: 'Cookies Currently Used',
    content: (
      <>
        <p>The authentication API sets these first-party cookies after web sign-in, email verification or Google sign-in. The frontend proxies API requests through the same site origin. Both cookies are host-only (no <code>Domain</code> attribute), Secure, <code>SameSite=Strict</code>, and scoped to <code>/api/v1/auth</code>.</p>
        <dl className="space-y-4">
          <div>
            <dt className="font-semibold text-foreground"><code>refresh_token</code> — essential session authentication</dt>
            <dd className="mt-1">HttpOnly; JavaScript cannot read it. The browser sends it to authentication endpoints for session refresh and logout. Its Max-Age follows <code>REFRESH_TOKEN_EXPIRE_DAYS</code> (30 days by default); refresh rotates it and logout clears it.</dd>
          </div>
          <div>
            <dt className="font-semibold text-foreground"><code>csrf_token</code> — essential CSRF protection</dt>
            <dd className="mt-1">Readable by frontend JavaScript so it can be sent in the <code>X-CSRF-Token</code> header. It has the same configured Max-Age as the refresh cookie (30 days by default), is rotated on refresh, and is cleared on logout.</dd>
          </div>
          <div>
            <dt className="font-semibold text-foreground"><code>__cf_bm</code> — third-party Cloudflare bot management on Pexels images</dt>
            <dd className="mt-1">Observed on the <code>pexels.com</code> domain with HttpOnly, Secure, SameSite=None and Partitioned attributes. Cloudflare says it expires after 30 minutes of inactivity and is necessary for its bot-management service. Essential for that provider security function; set and controlled by Cloudflare, not StrongHaul.</dd>
          </div>
          <div>
            <dt className="font-semibold text-foreground"><code>_cfuvid</code> — third-party Cloudflare rate limiting on Pexels images</dt>
            <dd className="mt-1">Observed on the <code>pexels.com</code> domain with HttpOnly, Secure and SameSite=None attributes. The response had no Expires or Max-Age, so it is a browser-session cookie. Cloudflare says it distinguishes visitors for configured rate-limiting rules. Essential for that provider security function; set and controlled by Cloudflare, not StrongHaul.</dd>
          </div>
          <div>
            <dt className="font-semibold text-foreground">Google-managed account cookies — no StrongHaul cookie name observed</dt>
            <dd className="mt-1">Purpose: authenticate a Google account when the user chooses Google sign-in. The current local frontend has no Google client ID configured, so no Google cookie was observed. When enabled, the button opts into FedCM, which Google documents as avoiding third-party cookies; any cookie used in a provider/browser fallback stays under Google’s control on Google’s domain. Its name and lifetime are not set or knowable from StrongHaul code. Essential only to the user-requested Google sign-in flow; not a StrongHaul analytics or advertising cookie. See <a href="https://developers.google.com/identity/gsi/web/guides/fedcm-migration" className="font-semibold text-accent underline underline-offset-4 hover:text-primary">Google’s FedCM guidance</a>.</dd>
          </div>
        </dl>
        <p>Cloudflare documents both cookies as strictly necessary for the corresponding Cloudflare security services. The lifetime and classification are provider-specific and do not mean StrongHaul uses them for analytics or advertising.</p>
      </>
    ),
  },
  {
    id: 'browser-storage',
    title: 'Browser Storage',
    content: (
      <>
        <dl className="space-y-4">
          <div>
            <dt className="font-semibold text-foreground"><code>localStorage[&quot;stronghaul-demo-auth&quot;]</code> — legacy demo-session cleanup</dt>
            <dd className="mt-1">The auth provider only removes this old key during initialization; current code does not read or write it. No new item is stored, so it has no StrongHaul-set lifetime and is not an active authentication mechanism.</dd>
          </div>
          <div>
            <dt className="font-semibold text-foreground">Access JWT — in-memory authentication</dt>
            <dd className="mt-1">Held in React state while the page is open, not in cookies, localStorage or sessionStorage. Its configured lifetime defaults to 15 minutes; it is lost when the page is reloaded or closed. Essential to authenticated API requests.</dd>
          </div>
          <div>
            <dt className="font-semibold text-foreground">Google ID token — in-memory sign-in flow</dt>
            <dd className="mt-1">Held in component state only when a new Google account must provide a phone number. It is used to retry that sign-in and is not written to persistent browser storage; it is discarded when the flow completes or the page is left.</dd>
          </div>
        </dl>
        <p>No app use of <code>sessionStorage</code>, IndexedDB, the Cache API or a service-worker cache was found. The browser’s ordinary HTTP resource cache is browser-managed, not an application storage item.</p>
      </>
    ),
  },
  {
    id: 'analytics-cookies',
    title: 'Analytics Cookies',
    content: (
      <>
        <p>StrongHaul does not currently have an implemented analytics-cookie system. No analytics tags, analytics-cookie code or analytics packages were found in the frontend inspection. The authentication cookies support session security, and the Pexels-hosted Cloudflare cookies support that provider’s bot-management and rate-limiting features; none are StrongHaul analytics.</p>
        <p>StrongHaul plans a custom analytics system inside the platform for administrator use, but it is not implemented. Administrator-only access does not by itself mean that analytics information is not personal data or remove applicable legal obligations. Before implementation, StrongHaul should assess the data collected, access, purposes, lawful basis, minimisation and whether any cookie or consent control is required.</p>
      </>
    ),
  },
  {
    id: 'third-party-services',
    title: 'Third-Party Services',
    content: (
      <>
        <p>StrongHaul loads illustrative images from Pexels and Unsplash and listing photos from Cloudinary. In a response check, Pexels set the Cloudflare cookies listed above; the checked Unsplash image and Cloudinary host response set no cookies. Cloudinary listing-image responses were not available in the local run, so their behavior should be rechecked in the deployed environment. These providers receive ordinary connection data when their content is requested.</p>
        <p>StrongHaul cannot read or delete cookies set on a third-party provider’s domain. See <a href="https://developers.cloudflare.com/fundamentals/reference/policies-compliances/cloudflare-cookies/" className="font-semibold text-accent underline underline-offset-4 hover:text-primary">Cloudflare’s cookie documentation</a> for its security-cookie details.</p>
      </>
    ),
  },
  {
    id: 'managing-cookies',
    title: 'Managing Cookies',
    content: (
      <>
        <p>The cookies identified in this inventory are essential session-security or third-party security cookies. No non-essential analytics, advertising or preference cookies were found, so StrongHaul does not show a cookie consent banner or store a consent choice. There is no cookie preference to change. You can still clear or block cookies through your browser settings; doing so may prevent sign-in, session refresh or third-party image delivery.</p>
        <p>StrongHaul cannot read or delete cookies set on a third-party provider’s domain. The deployed site should be rechecked if providers, scripts, image hosts or cookie behavior change; any non-essential cookie must be blocked until consent is obtained.</p>
      </>
    ),
  },
  {
    id: 'future-changes',
    title: 'Future Changes',
    content: (
      <>
        <p>Cookie practices may change as authentication, backend services or hosting configuration evolve, or if the planned custom analytics system is implemented. StrongHaul will review the actual technologies and purposes, determine whether they involve personal data or non-essential cookies, and update this policy to describe implemented changes.</p>
        <p>If future technologies require consent or other user controls under applicable law, StrongHaul should implement appropriate controls before enabling them. Planned functionality is not described as an existing feature in this policy.</p>
      </>
    ),
  },
  {
    id: 'contact',
    title: 'Contact',
    content: (
      <>
        <p>No verified cookie-policy contact address is configured in the application. The <Link href="/help" className="font-semibold text-accent underline underline-offset-4 hover:text-primary">Help Center</Link> is available for general information, but its support form is a frontend demonstration and does not send or store messages.</p>
        <p>Do not use the demonstration form for formal privacy requests or sensitive information. StrongHaul should publish a verified contact channel and confirm the applicable legal requirements before public launch.</p>
      </>
    ),
  },
];

export function CookiePolicyPage() {
  const [activeSection, setActiveSection] = useState(cookieSections[0].id);
  const [mobileTocOpen, setMobileTocOpen] = useState(false);

  useEffect(() => {
    function updateActiveSection() {
      let currentSection = cookieSections[0].id;

      for (const section of cookieSections) {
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
            <Cookie className="h-5 w-5" />
            <p className="text-sm font-semibold uppercase tracking-wider">StrongHaul Legal</p>
          </div>
          <h1 className="mt-4 text-4xl font-bold tracking-tight text-primary sm:text-5xl">Cookie Policy</h1>
          <p className="mt-4 text-sm text-muted-foreground">Last updated: {lastUpdated}</p>
          <p className="mt-5 max-w-3xl border-l-2 border-warning bg-warning/10 px-4 py-3 text-sm leading-6 text-foreground">
            This inventory reflects the inspected frontend/backend code and checked local/provider responses. Production configuration and future provider changes may alter behavior.
          </p>
          <p className="mt-4 flex max-w-3xl items-start gap-3 border border-border bg-background p-4 text-sm leading-6 text-muted-foreground">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-accent" />
            The identified cookies support authentication or third-party security. No non-essential cookies were found, so no consent banner is shown.
          </p>
        </div>
      </header>

      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-8 sm:px-6 lg:grid-cols-[260px_minmax(0,1fr)] lg:gap-12 lg:px-8 lg:py-12">
        <aside className="h-fit lg:sticky lg:top-24">
          <button
            type="button"
            aria-expanded={mobileTocOpen}
            aria-controls="cookies-toc"
            onClick={() => setMobileTocOpen((open) => !open)}
            className="flex min-h-11 w-full items-center justify-between border border-border bg-card px-4 text-left text-sm font-semibold text-primary lg:hidden"
          >
            On this page
            <ChevronDown className={`h-4 w-4 transition-transform ${mobileTocOpen ? 'rotate-180' : ''}`} />
          </button>
          <nav
            id="cookies-toc"
            aria-label="Cookie Policy sections"
            className={`${mobileTocOpen ? 'block' : 'hidden'} mt-2 max-h-[65vh] overflow-y-auto border border-border bg-card p-2 lg:mt-0 lg:block lg:max-h-[calc(100vh-8rem)] lg:border-0 lg:bg-transparent lg:p-0`}
          >
            <p className="mb-3 hidden px-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground lg:block">On this page</p>
            <ol className="space-y-0.5">
              {cookieSections.map((section, index) => {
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
          {cookieSections.map((section, index) => (
            <section key={section.id} id={section.id} className="scroll-mt-24 py-8 first:pt-8 last:pb-10">
              <p className="text-xs font-semibold uppercase tracking-wider text-accent">Section {index + 1}</p>
              <h2 className="mt-2 text-xl font-bold tracking-tight text-primary sm:text-2xl">{section.title}</h2>
              <div className="mt-4 space-y-4 text-sm leading-7 text-muted-foreground">
                {section.content}
              </div>
            </section>
          ))}
        </article>
      </div>
    </div>
  );
}