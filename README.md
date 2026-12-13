# Whiplash — website and WhiplashNet platform

**Whiplash** is the public website and studio hub. **WhiplashNet** is the shared online platform behind the wider Whiplash ecosystem; it is not another name for the website. It provides connected online services such as player identity, profiles, game libraries, ownership, trophies, achievements and game-related data. The website is one client of WhiplashNet, alongside Whiplash games and future desktop/mobile applications.

This repository contains the Whiplash website frontend and the current WhiplashNet-connected web features. The platform services are backed by Supabase; other Whiplash apps and games can use the same authenticated identity and shared data APIs when their integrations are implemented.

## Live features in the site code

- Email/password sign-up and sign-in using Supabase Auth.
- Custom player pages at `/u/username`, with avatar, banner, display name, username, and bio.
- Avatar and banner uploads to the public `profile-media` Supabase Storage bucket (5 MB maximum; JPG, PNG, WebP).
- Public/private profile visibility; private pages are not publicly readable.
- Profile stats show the exact total number of earned achievements as a single number (no percentage or fraction).
- Profile editing and sign-out.
- Player library and achievement display (empty until games and awards are added).
- LOW POLY: INFINITE is available as a free-to-claim browser shooter with a standalone details page and playable builds.
- Studio sale information is display-only; the website does not process purchases.

## Supabase project

- Project: **Whiplash Studios**
- Region: **Europe (London)**
- Project URL: https://nwwrmrirecrbgqsvxmtv.supabase.co
- Frontend uses the Supabase publishable key embedded in `index.html`. This key is designed for public clients; never add a service-role or secret key to the website or a game build.

The database schema includes:
- `profiles`: player identity, avatar/banner URLs, and privacy settings.
- `games`: studio game catalogue.
- `achievements`: achievement definitions.
- `user_games`: player game entitlements.
- `user_achievements`: unlocked player achievements.

Row Level Security is enabled on all five tables. Public profiles and published catalogue data can be read publicly; private profile data and player library/achievement rows are restricted by policy. Public profile pages show a player's owned games and earned achievement total only when their profile is public. New auth users receive a profile row automatically.

## Authentication setup

In the GitHub repository, enable **Settings → Pages → Deploy from a branch → `main` → `/ (root)`**. The `404.html` fallback supports clean `/u/username` profile paths on GitHub Pages. Then, in the Supabase Dashboard, review **Authentication → URL Configuration** and set the production Site URL to your actual website URL (for example, the GitHub Pages URL once Pages is enabled). Add local development URLs to the redirect allow list if needed. Review email confirmation and password recovery settings before inviting users.

## Shared identity for future games

A future game client can authenticate against this same Supabase project and use the Supabase Auth user UUID as the stable WhiplashNet player ID. Use the official Supabase client for the game engine/platform and validate player sessions on trusted backend services. Never embed the service-role key in a website or game client.

Game servers should be the trusted writers for `user_games` and `user_achievements`; clients must not be allowed to grant themselves game ownership or achievements. The current website only reads these collections.

## Run locally

Open `index.html` in a browser or serve the repository root with any static web server. The page loads Supabase JS v2 from jsDelivr.


## Studio announcements

The Announcements tab is powered by Supabase and includes studio news, upcoming-game updates, development posts, pinned announcements, polls, and file attachments. Posting, editing, pinning, and deleting announcements is restricted by database policies to Jacob's existing account. Visitors can read published posts and poll results; signed-in players can vote once per poll.

The Supabase migration `announcements_polls_and_attachments` creates the announcement and poll tables plus the public `announcement-files` Storage bucket (10 MB per file; PNG, JPG, WebP, PDF, TXT, and ZIP). A follow-up migration makes poll results publicly readable.
\n\n## LOW POLY: INFINITE version archive\n\n- `play/low-poly-infinite.html` is the latest build (currently 1.3.0).
- `play/versions/1.3.0.html` is the immutable 1.3.0 archive.\n- `play/versions/1.0.0.html` preserves the original launch build.\n- Keep every published version in its own immutable `play/versions/<version>.html` file; never replace an archived build. Add each new version to the selectors on the game details page and in the current game HUD.\n- Build 1.3.0 adds Bronze-gated two-player online rooms, co-op wave survival, versus kill competition, Whiplash username nameplates, shared enemy health/waves, and player respawns. Realtime Broadcast/Presence uses private channels and RLS checks the active Bronze plan.
- Build 1.2.0 adds larger armored sentinel models and improved audio startup.
- Build 1.1.0 adds synthesized Web Audio sound effects, more detailed low-poly enemy models, and a redesigned arena with cover, towers, crystal landmarks, and a perimeter ring.\n

## Product naming and architecture

- **Whiplash**: the website, public-facing studio brand and web hub.
- **WhiplashNet**: the connected online platform/service layer used by the website, games and Whiplash software. It is not the website's name.
- **Whiplash apps and games**: clients that can authenticate with WhiplashNet and use the shared player identity and permitted online services.

The intended player experience is one WhiplashNet account and player identity across supported Whiplash experiences. Profiles, game entitlements, trophies, achievements and other supported game data belong to the platform rather than to a single website. Integrations must be described as available only once they are actually implemented and tested in that client.


## Whiplash Plans

WhiplashNet currently defines two membership tiers:

- **Free**: default tier; essential platform access, profiles, libraries and trophy tracking. No online multiplayer entitlement.
- **Bronze**: granted only by redeeming a unique one-time card code while authenticated. Each code adds one month of Bronze; the membership expires automatically and can be cancelled at any time (cancellation immediately downgrades the account to Free). Bronze includes an online-play entitlement and a 10% discount entitlement for eligible Whiplash purchases.

There is no self-service checkout or paid upgrade path to Bronze. The database stores only a SHA-256 hash of each redemption code, assigns a redeemed code to one authenticated user, and rejects invalid, inactive or previously redeemed codes. The 10% benefit and online-play entitlement must still be checked by each supported game/service/checkout before granting the actual functionality or discount. The shared `assets/whiplash-pricing.js` helper calculates and labels eligible prices in the browser; paid checkouts must independently verify the user's active tier and calculate the final amount server-side. The current LOW POLY: INFINITE listing is free, so its price panel shows that no discount is being charged and previews the planned £2 price (£1.80 for Bronze).

The initial Bronze code batch contains ten unique single-use codes. Keep the plaintext codes private until distributing them to intended recipients.


## LOW POLY: INFINITE online duos

Build 1.3.0 supports two-player room-code matches. Both players must sign in to WhiplashNet and have active Bronze membership. Room presence and broadcast channels are private and guarded by `realtime.messages` RLS policies that check `profiles.plan_tier` and `profiles.plan_expires_at`. The game uses each account's Whiplash username as its fixed match identity; no in-game nickname field exists. Co-op shares wave progression and enemy health, while versus tracks each player's kills. Realtime project settings must have **Allow public access disabled** so private-channel authorization is enforced.


## Site-wide Jupiter event

The Jupiter pulsar teaser can be activated from the **EVENT CONTROL** panel while signed in with Jacob's administrator account. The event is stored in the Supabase `site_events` table and is displayed as a cinematic, animated overlay across the main website, game details, the current game player, archived game builds, and supporting site pages. The administrator can edit the headline, subheading, transmission text and button label, preview the animation, activate it, or deactivate it. Visitors can dismiss the event for the current browser tab; a new event update can appear again. The pulsar, beam effects, stars and Jupiter are CSS-animated, so no large video download is required.

The `site_events` table is protected by RLS. Public visitors can read active events; only Jacob's account can create or update them. The event is initially inactive until the administrator activates it.
