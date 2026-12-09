import Image from 'next/image';
import Link from 'next/link';
import { BUSINESS_INFO } from '@/components/constants/business-info';
import { SITE_META } from '@/components/constants/site-meta';
import { FOOTER_COLUMNS, LEGAL_LINKS } from './nav-links';
/**
 * Site footer.
 *
 * Server component — ships zero JS. Rendered by `<SiteShell />` on every
 * public route.
 *
 * Layout: everything sits inside ONE `.footer-inner` container (the same
 * `--max-width` + `--space-6` gutter the page sections use), so the brand
 * block, the link columns and the bottom bar share a left edge at every
 * width. An earlier version rendered the legal row outside that container,
 * which pushed it further left than the content above it.
 *
 *   .footer-main    brand block (wordmark, tagline, one-line description,
 *                   contact ledger) + labelled link columns. Stacked on
 *                   mobile, a two-column grid of link groups on small
 *                   tablets, brand + three columns from 960px.
 *   .footer-bar     © year + legal name, and the Terms / Privacy / Refund
 *                   links.
 *
 * Contracts:
 *   - Every header link (`NAV_LINKS`, via `FOOTER_COLUMNS`) and every policy
 *     page is linked from here, so nothing is orphaned and Razorpay's
 *     reviewer finds About, Contact, Terms, Privacy and Refunds from any page.
 *   - Contact email, legal name and operating address come from
 *     `BUSINESS_INFO` (the same values /contact shows), never hard-coded.
 *   - The Instagram link opens in a new browsing context with
 *     `rel="noopener noreferrer"`, and says so to assistive tech.
 *   - The year is `new Date().getFullYear()` at render time.
 *
 * Accessibility: the `<footer>` is the page's contentinfo landmark; each link
 * group is a `<nav>` named by its visible heading via `aria-labelledby`; the
 * contact ledger is an `<address>` (contact information for the site owner).
 */
export function Footer() {
  const year = new Date().getFullYear();
  const b = BUSINESS_INFO;
  return (
    <footer className="footer" aria-label="Site footer">
      <div className="footer-inner">
        <div className="footer-main">
          <div className="footer-brand">
            <Link href="/" className="footer-logo" aria-label="Unviewable home">
              <Image src="/logo.png" alt="" width={32} height={32} />
              <span className="footer-wordmark">UNVIEWABLE</span>
            </Link>
            <p className="footer-tagline">SEEN BY YOU. NO ONE ELSE.</p>
            <p className="footer-description">
              Score your resume against any job description, find matched
              openings, track applications and draft outreach. Built for
              students and freshers in India.
            </p>
            <address className="footer-contact">
              <dl className="footer-ledger">
                <div className="footer-ledger-row">
                  <dt>Email</dt>
                  <dd>
                    <a className="footer-link" href={`mailto:${SITE_META.contactEmail}`}>
                      {SITE_META.contactEmail}
                    </a>
                  </dd>
                </div>
                <div className="footer-ledger-row">
                  <dt>Instagram</dt>
                  <dd>
                    <a
                      className="footer-link"
                      href={SITE_META.instagramUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      @unviewable.online
                      <span className="sr-only"> on Instagram (opens in a new tab)</span>
                    </a>
                  </dd>
                </div>
                <div className="footer-ledger-row">
                  <dt>Operated by</dt>
                  <dd>{b.legalName}</dd>
                </div>
                <div className="footer-ledger-row">
                  <dt>Address</dt>
                  <dd>{b.operatingAddress}</dd>
                </div>
              </dl>
            </address>
          </div>
          <div className="footer-columns">
            {FOOTER_COLUMNS.map(({ heading, links }) => {
              const headingId = `footer-col-${heading.toLowerCase().replace(/\s+/g, '-')}`;
              return (
                <nav key={heading} className="footer-column" aria-labelledby={headingId}>
                  <h2 id={headingId} className="footer-column-heading">
                    {heading}
                  </h2>
                  <ul>
                    {links.map(({ label, href }) => (
                      <li key={href}>
                        <Link className="footer-link" href={href}>
                          {label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </nav>
              );
            })}
          </div>
        </div>
        <div className="footer-bar">
          <p className="footer-copy">
            © {year} {b.legalName}
          </p>
          <nav className="footer-legal" aria-label="Legal">
            <ul>
              {LEGAL_LINKS.map(({ label, href }) => (
                <li key={href}>
                  <Link className="footer-link" href={href}>
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </div>
    </footer>
  );
}
