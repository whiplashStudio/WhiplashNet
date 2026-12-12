# Wiplash Studios

A responsive, construction-themed landing site for Wiplash Studios.

## Preview

The site is a static HTML/CSS/JS experience in `index.html`. It includes:
- Studio home page with an under-construction visual identity.
- Games catalogue with a Coming Soon state.
- Player library sections for owned games, achievements, and studio sale listings.
- Community/profile and account settings pages.
- Sign-in and account creation UI previews.

## Important: authentication is not connected yet

The current sign-in/create-account screens are intentionally previews. They do not create accounts, store passwords, or send credentials anywhere. Do not treat browser-only storage as secure authentication.

## Planned shared account architecture

To make one Wiplash identity work on both the website and future games, connect both clients to the same backend identity service:

1. **Identity** — a server-side authentication provider (for example, Supabase Auth, Firebase Auth, or a custom service) issues and validates sessions/tokens.
2. **Player profile** — a server-owned player record keyed by an immutable account UUID; public display name, avatar, and privacy settings live here.
3. **Game linking** — each game authenticates against the same service using a platform-appropriate secure flow. Never embed admin/service-role secrets in a game client.
4. **Entitlements** — the backend records owned game entitlements and validates them; the website displays them but does not sell games.
5. **Achievements** — game clients submit achievement events to a validated backend endpoint; the website reads the player's achievements.
6. **Studio offers** — the website can display sale announcements and pricing information, with purchase links/actions intentionally omitted.

Before enabling real registration, choose the identity provider and configure its project, allowed origins, email verification, password reset, session handling, privacy policy, and account deletion flow. Add server-side authorization and rate limiting for profile, entitlement, and achievement APIs.

## Run locally

Open `index.html` in a browser, or serve this folder with any static web server.
