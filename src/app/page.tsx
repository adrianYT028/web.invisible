/**
 * Home — the marketing surface at `/`.
 *
 * This file is a server component (note the absence of `'use client'`) and
 * is purely structural: it composes the redesigned section components in
 * order under <SiteShell>. None of the legacy ambient layer (the canvas
 * particle field, the texture/scan overlays, the hero glow band, the
 * IntersectionObserver-driven reveal hooks, and the decorative section
 * separator sentinels) and none of the legacy chrome (inline `<header>` /
 * `<footer>`) live here anymore.
 *
 * Why this is a server component:
 *   - The hero <h1> is the LCP candidate and must paint server-side
 *     without waiting on JS (Req 1.1).
 *   - All five public sections (hero, trust strip, features, how-it-works,
 *     guide cards) render deterministic markup. The only client islands
 *     mounted from this tree are <HeroSpotlight> (inside HeroSection,
 *     gated on the `spotlight` prop), <HeroAntigravity> (inside
 *     HeroSection, gated on the `antigravity` prop — the cursor-repelled
 *     mass layer that complements the spotlight glow), <Header> +
 *     <ThemeToggle> + <MobileMenu> (inside SiteShell), and <HomeClient>
 *     (the auth-gated review-form lazy island below). Anonymous visitors
 *     never download the review-form chunk because <HomeClient> short-
 *     circuits to `null` until `supabase.auth.getUser()` resolves with a
 *     signed-in user (Req 13.7). The `antigravity` prop is set only on
 *     this route — every other surface that renders <HeroSection>
 *     (downloads, feedback) omits the prop, so the antigravity DOM and
 *     its physics client bundle never reach those routes.
 *
 * Hero copy (preserved positioning, restyled chrome — Req 1.1, 6.1, 6.2):
 *   - eyebrow         → "Stealth-mode AI overlay"
 *   - headline        → "The intelligence / they can't see." (the manual
 *                       <br/> mirrors the legacy two-line break the design
 *                       calls for; the headline ships server-rendered so
 *                       it remains the LCP candidate).
 *   - sub             → one-sentence positioning copy ≤160 chars.
 *   - primary CTA     → Windows download URL from `SITE_META.downloadUrl`,
 *                       `download={true}` to preserve the legacy native
 *                       anchor download semantics, `trailing` carries the
 *                       version pill so the CTA reads "Download for
 *                       Windows v2.0.0" (Req 6.7).
 *   - secondary CTA   → `state: 'coming-soon'` so the Mac action is the
 *                       inert disabled variant — it never navigates,
 *                       never downloads, and reports `aria-disabled=true`
 *                       to assistive tech (Req 6.2). The trailing
 *                       "Coming Soon" pill mirrors the legacy badge.
 *
 * What was deleted from the legacy `page.tsx`:
 *   - The two ambient-layer custom hooks that drove the canvas particle
 *     field and the IntersectionObserver-driven reveal animations
 *     (Req 2.1, 15.2, 15.7).
 *   - The `<canvas id="particles">`, the texture overlay, the scan
 *     overlay, the hero glow band, and every decorative section
 *     separator sentinel.
 *   - Every legacy entrance-reveal className that the deleted hooks
 *     applied (Req 15.2).
 *   - The inline `onMouseMove` handler on every `.feature-card` that set
 *     the cursor-tracking glass-panel gradient (Req 7.4).
 *   - The inline `<header className="site-header">` and
 *     `<footer className="site-footer">` (now in <SiteShell>).
 *   - The auth-conditional `<section className="reviews">` and
 *     `<section className="video-section" id="account">` blocks (the
 *     review form moved into <HomeClient> per task 6.1; the dedicated
 *     `/account` route owns the account surface per the design's routing
 *     map).
 *
 * What was preserved (the redesign is purely presentational):
 *   - All feature copy (Stealth Execution, Audio Loopback, Vision
 *     Context — now inside <FeatureGrid>).
 *   - All step copy and the compatibility callout (now inside
 *     <HowItWorks>).
 *   - The CTA download URL (`SITE_META.downloadUrl`) and the version
 *     label (`v{SITE_META.softwareVersion}`).
 *   - The review form fields, validation rules, error strings, and the
 *     `/api/reviews` POST body shape — now inside <ReviewForm>, mounted
 *     by <HomeClient> only for authenticated visitors.
 *
 * No `metadata` export here — the legacy `page.tsx` never declared one,
 * and the page title + description still come from the defaults set in
 * `app/layout.tsx`.
 */

import { SiteShell } from '@/components/chrome/SiteShell';
import { HeroSection } from '@/components/hero/HeroSection';
import { ServiceCube } from '@/components/hero/ServiceCube';
import { SITE_META } from '@/components/constants/site-meta';
import { TrustStrip } from '@/components/sections/TrustStrip';
import { FeatureGrid } from '@/components/sections/FeatureGrid';
import { ServicesOverview } from '@/components/sections/ServicesOverview';
import { HowItWorks } from '@/components/sections/HowItWorks';
import { GuideCards } from '@/components/sections/GuideCards';
import { Reveal } from '@/components/motion/Reveal';

import { HomeClient } from './HomeClient';

// The TrustStrip reads the real review aggregate from the database. Revalidating
// hourly keeps `/` statically served (fast, cheap) while a new review shows up
// within the hour, instead of querying Supabase on every homepage hit.
export const revalidate = 3600;

export default function HomePage() {
  return (
    <SiteShell>
      <HeroSection
        eyebrow="Resume · Jobs · Interview"
        headline={
          <>
            Everything you need
            <br />
            to <em>get hired</em>.
          </>
        }
        sub="Check your resume against real jobs, find openings that match you, track every application, and practise the interview. Start free."
        demo={<ServiceCube />}
        primary={{
          // The free, no-login check is the first step for a new visitor: it
          // shows the product working before asking for anything, so it stays
          // the one filled button; the desktop app download sits beside it.
          label: 'Check my resume free',
          href: '/ats-checker',
          variant: 'primary',
        }}
        secondary={{
          // The desktop app is a paid, sign-in-gated product, so it defers to
          // the free resume check above. It links to /download, the only
          // sanctioned entry point (docs/RELEASES.md): that route sends
          // signed-out visitors to /login and unpaid ones to checkout, which
          // is what the note below says. Never link an installer URL here.
          label: 'Download for Windows',
          href: '/download',
          variant: 'secondary',
        }}
        secondaryNote={
          // Sits directly under the download button. "See pricing" lives
          // here as a text link: three full buttons do not fit the split
          // hero's copy column at 1024px and up, and the license is what the
          // pricing page explains. No price text near the download action.
          <>
            Windows 10 (2004 or later), 64-bit · v{SITE_META.softwareVersion}.
            {' '}Sign-in and a one-time license required.{' '}
            <a href="/pricing" className="hero-cta-note-link">
              See pricing
            </a>
          </>
        }
        spotlight
        antigravity={{
          // Constellation-style ambient layer: many small glowing points
          // distributed across the hero via a low-discrepancy sequence,
          // fleeing the cursor with soft momentum. Smaller and more
          // numerous than the original blob design — reads as ambient
          // light specks against the spotlight glow rather than discrete
          // shapes (Req 6.5, 9.4). Color is left as the design-system
          // `var(--accent)` token by omission so the layer auto-themes
          // with light/dark mode. Ambient drift + cursor repulsion =
          // constant gentle flow: the rAF loop adds a tiny per-particle
          // sine-wave force every frame, so the layer never freezes
          // when the cursor leaves the hero.
          count: 12,
          repulsionRadius: 180,        // smaller — particles only react when the cursor is close
          repulsionStrength: 220,      // gentler push so the motion stays graceful
          damping: 0.95,               // longer coast for fluid momentum
          maxVelocity: 5,              // gentler max speed
          bounceCoefficient: 0.5,      // softer wall rebounds
          elements: [
            { size: 10, opacity: 0.7 },
            { size: 6,  opacity: 0.45 },
            { size: 14, opacity: 0.75 },
            { size: 5,  opacity: 0.4 },
            { size: 8,  opacity: 0.6 },
            { size: 8,  opacity: 0.55 },
            { size: 12, opacity: 0.7 },
            { size: 6,  opacity: 0.5 },
            { size: 10, opacity: 0.65 },
            { size: 5,  opacity: 0.4 },
            { size: 16, opacity: 0.8 },
            { size: 8,  opacity: 0.55 },
          ],
        }}
      />
      <Reveal><TrustStrip /></Reveal>
      {/* Placed here, above the desktop-app feature grid, so the breadth of the
          product is visible before the page narrows to the overlay's features.
          The hero's positioning is untouched — see ServicesOverview's header. */}
      <Reveal><ServicesOverview /></Reveal>
      <Reveal><FeatureGrid /></Reveal>
      <Reveal><HowItWorks /></Reveal>
      <Reveal><GuideCards /></Reveal>
      <HomeClient />
    </SiteShell>
  );
}
