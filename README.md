# TradeFinder

A responsive, dark Blox Fruits trade-discovery website. This project is a separate static website in this repository; it does not run through or modify the Potato Core Discord bot.

## Connected features
- Supabase email/password signup and login
- Live public listing feed from Supabase
- Authenticated listing creation
- Private one-to-one conversations
- Realtime message updates
- Search and category/type/rarity filters
- Example listings clearly marked as examples

## Hosting
The website entry point is `index.html`. Deploy the repository root as a static site (for example, a Vercel project with no build command and output directory set to `.`).

## Supabase
The browser uses the project URL and a Supabase publishable key from `supabase-config.js`. A publishable key is intended for browser use; Row Level Security must remain enabled. Never place a secret key, service-role key, database password or OAuth client secret in browser code or GitHub.

## Not yet ready for public launch
- Google OAuth is not configured yet; email/password is the available sign-in method.
- Private chat, account creation and listings need end-to-end testing with two separate accounts.
- Add moderation review, abuse controls and rate limits before broad public launch.
- Set the final hosted URL in Supabase Auth redirect settings.
- Configure email confirmation and CAPTCHA / auth rate limits.
- Keep the Supabase migration history aligned with the database.

Never request Roblox passwords, session cookies or account access. Do not support account sales or real-money trading. TradeFinder is independent and is not affiliated with Roblox or Blox Fruits.
