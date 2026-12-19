# TradeFinder — Supabase and deployment notes

## Project
- Supabase project: TradeFinder
- URL: https://qnizeuumooluzchzwrnl.supabase.co
- Region: ap-south-1

The browser configuration is in `supabase-config.js`. It contains only the project's public publishable key. Never commit a secret/service-role key, database password, or OAuth client secret.

## Authentication
Email/password sign-up and login are wired to Supabase Auth. New accounts receive a profile through the existing `on_auth_user_created` trigger.

Google sign-in is not enabled yet. To enable it, configure a Google OAuth web client in Google Cloud, then enter the client ID and client secret in Supabase Authentication → Sign In / Providers → Google. Add the final website URL to Supabase Authentication → URL Configuration. Do not put the Google client secret in this repository.

## Website deployment
Import `pranitsatre456-blip/potato-core` into Vercel. Configure it as a static site:
- Framework preset: Other
- Build command: leave empty
- Output directory: .
- Root directory: /

After deployment, set the Vercel URL as the Supabase Site URL and add it to Redirect URLs. The repo also contains a Discord bot entry point; do not configure Vercel to run `index.js` as a server function. The website entry point is `index.html`.

## Current connected features
- Email/password account creation and login
- Public listing feed and authenticated listing creation
- Inbox, one-to-one conversations and realtime message updates
- Search and listing filters

## Testing before launch
Use two separate test accounts to verify that:
1. Each account can register, log in and see a profile.
2. A signed-in user can create a listing and other visitors can see it.
3. One user can contact another user from a real listing.
4. Only the two conversation participants can read the messages.
5. Blocking prevents new messages.
6. Users cannot edit or delete another user's listing.

The database has RLS enabled on all six public tables. This is not a substitute for full end-to-end security testing. Never request Roblox passwords, cookies, session tokens or account access. No account sales or real-money trading.
