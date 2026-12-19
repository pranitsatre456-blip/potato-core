# TradeFinder backend setup

## Supabase setup (required before real accounts and chat work)

1. Create a Supabase project at https://supabase.com/dashboard.
2. Open **SQL Editor** in the project.
3. Open `supabase/schema.sql` from this repository, copy the full SQL and run it.
4. In **Project Settings -> API**, copy the Project URL and the **anon/public** key.
5. Do not share or commit the service-role key. It bypasses Row Level Security.
6. In **Authentication -> URL Configuration**, set your deployed website URL as the Site URL and add its callback URL to Redirect URLs.
7. Enable Google only after configuring OAuth credentials in Google Cloud and Supabase Auth.

## Current status

The frontend prototype is not connected to Supabase yet. This schema creates the initial data model and row-level security policies for profiles, public trade listings, private conversations/messages, blocks and user-submitted reports. It does not create a moderator dashboard or automatically review reports.

After the project is created, the Project URL and anon/public key are needed to connect the browser client. The anon key is designed for browser use only when Row Level Security is enabled. Never provide a service-role key.

## Safety and production checklist

- Do not request Roblox passwords, cookies, session tokens or account access.
- Do not support account sales or real-money trading.
- Keep conversations restricted to their two participants.
- Add moderation review, rate limits, spam controls and account-abuse handling before opening to the public.
- Enable email confirmation and configure CAPTCHA/rate limits in Supabase Auth.
- Test all RLS policies with separate test accounts before launch.
- TradeFinder is independent and is not affiliated with Roblox or Blox Fruits.
