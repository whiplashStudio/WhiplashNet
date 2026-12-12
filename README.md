# Wiplash Studios

A responsive, construction-themed studio website with Supabase-backed player accounts.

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

- Project: **Wiplash Studios**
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

A future game client can authenticate against this same Supabase project and use the Supabase Auth user UUID as the stable Wiplash player ID. Use the official Supabase client for the game engine/platform and validate player sessions on trusted backend services. Never embed the service-role key in a website or game client.

Game servers should be the trusted writers for `user_games` and `user_achievements`; clients must not be allowed to grant themselves game ownership or achievements. The current website only reads these collections.

## Run locally

Open `index.html` in a browser or serve the repository root with any static web server. The page loads Supabase JS v2 from jsDelivr.


## Studio announcements

The Announcements tab is powered by Supabase and includes studio news, upcoming-game updates, development posts, pinned announcements, polls, and file attachments. Posting, editing, pinning, and deleting announcements is restricted by database policies to Jacob's existing account. Visitors can read published posts and poll results; signed-in players can vote once per poll.

The Supabase migration `announcements_polls_and_attachments` creates the announcement and poll tables plus the public `announcement-files` Storage bucket (10 MB per file; PNG, JPG, WebP, PDF, TXT, and ZIP). A follow-up migration makes poll results publicly readable.
\n\n## LOW POLY: INFINITE version archive\n\n- `play/low-poly-infinite.html` is the latest build (currently 1.1.0).\n- `play/versions/1.0.0.html` preserves the original launch build.\n- Keep every published version in its own immutable `play/versions/<version>.html` file; never replace an archived build. Add each new version to the selectors on the game details page and in the current game HUD.\n- Build 1.1.0 adds synthesized Web Audio sound effects, more detailed low-poly enemy models, and a redesigned arena with cover, towers, crystal landmarks, and a perimeter ring.\n