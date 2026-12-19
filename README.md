# TradeFinder

A dark, responsive Blox Fruits trade-discovery website prototype.

## Current build
- Responsive landing page and marketplace
- Search by item, trader or wanted offer
- Filters for listing type, rarity and category
- Create-listing preview (stored in browser memory only)
- Example listings clearly marked as demo content

## Run
Open `index.html` in a browser, or deploy this repository as a static site.

## Important status
This is the frontend prototype only. Listings are not shared between visitors. Login, Google OAuth, database storage, real-time private messages, notifications, moderation tools and server-side validation are not connected yet.

## Planned production architecture
- Supabase Auth: email/password and Google sign-in
- Supabase Postgres: profiles, listings, reports and conversations
- Supabase Realtime: private chat and notifications
- Vercel: hosting and deployment

Before production, configure row-level security for every user-owned table, validate all inputs server-side, rate-limit listing and messaging actions, and add report/block/moderation flows. Never request Roblox passwords, session cookies or account credentials. TradeFinder is an independent community project and is not affiliated with Roblox or Blox Fruits.

## Deploy
Import this repository into a hosting provider that supports static sites and publish the repository root. The entry point is `index.html`.