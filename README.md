# Wiplash Studios

A responsive, construction-themed studio website with Supabase-backed player accounts.

## Live features in the site code

- Email/password sign-up and sign-in using Supabase Auth.
- Player profiles with username, display name, bio, and public/private visibility.
- Profile editing and sign-out.
- Player library and achievement display (empty until games and awards are added).
- Studio games catalogue remains **Coming Soon**.
- Studio sale information is display-only; the website does not process purchases.

## Supabase project

- Project: **Wiplash Studios**
- Region: **Europe (London)**
- Project URL: https://nwwrmrirecrbgqsvxmtv.supabase.co
- Frontend uses the Supabase publishable key embedded in `index.html`. This key is designed for public clients; never add a service-role or secret key to the website or a game build.

The database schema includes:
- `profiles`: player identity and privacy settings.
- `games`: studio game catalogue.
- `achievements`: achievement definitions.
- `user_games`: player game entitlements.
- `user_achievements`: unlocked player achievements.

Row Level Security is enabled on all five tables. Public profiles and published catalogue data can be read publicly; private profile data and player library/achievement rows are restricted by policy. New auth users receive a profile row automatically.

## Authentication setup

In the Supabase Dashboard, review **Authentication → URL Configuration** and set the production Site URL to your actual website URL (for example, the GitHub Pages URL once Pages is enabled). Add local development URLs to the redirect allow list if needed. Review email confirmation and password recovery settings before inviting users.

## Shared identity for future games

A future game client can authenticate against this same Supabase project and use the Supabase Auth user UUID as the stable Wiplash player ID. Use the official Supabase client for the game engine/platform and validate player sessions on trusted backend services. Never embed the service-role key in a website or game client.

Game servers should be the trusted writers for `user_games` and `user_achievements`; clients must not be allowed to grant themselves game ownership or achievements. The current website only reads these collections.

## Run locally

Open `index.html` in a browser or serve the repository root with any static web server. The page loads Supabase JS v2 from jsDelivr.
