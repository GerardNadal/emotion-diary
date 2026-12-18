# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Danone employees using a private daily emotional journal, plus team managers and company administrators (HR) who manage people and teams and read only aggregated wellbeing data. Employees open it briefly during the workday, on desktop or phone, to register how they feel and see their own evolution.

## Product Purpose

A private emotional diary for one company: log mood, emotion, intensity and optional reasons in under a minute, review personal history and evolution, keep a workweek streak, and receive wellbeing suggestions. Administration manages users and teams and sees collective statistics without ever reading individual entries. Success: employees come back daily because it feels safe, quick and theirs.

## Positioning

Current state: a demo/proposal to be presented to Danone, not yet deployed there. The product is shown as a Danone product (full Danone branding), so it must read as part of Danone's own corporate world while keeping a warm, human tone suited to emotional content.

## Operating Context

Internal tool, single company, Spanish UI, Europe/Madrid timezone. Accounts are created by the company; no public sign-up. Roles: employee, manager, admin. Supabase backend; Next.js app.

## Capabilities and Constraints

Routes and behavior are documented in docs/interfaces.md and must be preserved: auth (login, recover, update password), personal home, journal (new, history with cards/table/calendar, detail, edit, delete), insights (charts, calendar, streaks, rewards), recommendations, profile, company/team overviews, admin users, teams and aggregated insights. Privacy is structural: admins never see individual emotions.

## Brand Commitments

- The product name stays "dentro." (wordmark unchanged). Danone shows through its colors, the logo circle with the boy (public/danone-logo.webp, supplied by the user) as the brand mark, and blue-and-white aesthetics; no orange.
- No official brand guide, SVG logo or corporate typeface on hand: colors and type are approximations to replace with official values before real use.
- Keep the warm, gentle line of the current product ("Un momento para ti. Un espacio para sentir.").

## Evidence on Hand

No real employee data, testimonials or Danone figures. Demo accounts come only from the explicit `demo:seed` script. Nothing may be fabricated as real Danone data.

## Product Principles

1. Privacy first: personal entries are only ever the employee's.
2. Under a minute to register; optional detail stays folded.
3. Every emotion is welcome; no judgment, no gamified pressure.
4. Corporate trust, human warmth.

## Accessibility & Inclusion

Keyboard navigation, visible focus, skip link, Escape to close menu, reduced motion respected, 44px touch targets, WCAG AA contrast.
