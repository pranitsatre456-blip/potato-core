# TradeFinder backend status

Last checked: 2026-12-19

## Connected project
- Supabase project: TradeFinder
- Region: ap-south-1
- PostgreSQL: 17
- Project URL: https://qnizeuumooluzchzwrnl.supabase.co

## Database verified
The following public tables exist and have Row Level Security enabled:
- profiles
- listings
- blocks
- conversations
- messages
- reports

The signup trigger `on_auth_user_created` exists on `auth.users` and calls `public.handle_new_user()`.

## Hardening applied directly to the database
- Revoked direct API execution of `public.handle_new_user()` from PUBLIC, anon and authenticated. The auth trigger can still invoke it as a trigger.
- Added `public.messages` to `supabase_realtime`.
- Restricted authenticated message UPDATE privileges to the `read_at` column only.
- Added a check preventing a conversation from pairing a user with themselves.
- Added a unique normalized user-pair index to prevent duplicate conversations.
- Added a check preventing users from blocking themselves.
- Added supporting indexes for listing, conversation, message, block and report lookups.

## Verification
- Supabase security issue check: no security findings after hardening.
- All 6 public tables have RLS enabled.
- Messages are included in the Realtime publication.
- Authenticated users have UPDATE permission on only the `read_at` message column.

## Still required before launch
- Connect the website frontend to Supabase Auth and database.
- Configure email confirmation, CAPTCHA and auth rate limits.
- Configure Google OAuth credentials in Google Cloud and Supabase.
- Set the final website URL and auth redirect URLs after deployment.
- Add moderation workflows and abuse/rate-limit controls.
- Test signup, listing ownership, private conversations, blocking and report flows with separate test accounts.
- Generate and commit a proper Supabase migration history for the database changes; the hardening above was applied directly and is not yet recorded as a migration.

## Public client configuration
Use the project URL and a Supabase publishable key in browser code only. Never put a secret key, service-role key, database password or OAuth client secret in this repository or frontend.
