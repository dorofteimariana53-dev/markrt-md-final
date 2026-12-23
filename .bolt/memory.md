# Project memory

## Product intent & audience

- Market.MD — modern classifieds + online store for Moldova (Vite + React + Tailwind + Lucide, per `.bolt/prompt`), UI in Romanian, prices in MDL.
- Store model: products with stock/visibility, cart, checkout, orders; ads features coexist.
- Planned roadmap (in progress): CSV import in admin, wallet with revenue/profit, parcel tracking fields, legal pages, red/black theme rollout.

## Brand personality & voice

- Modern, trustworthy marketplace/shop feel; Romanian UI copy throughout.
- Emerging red/black visual theme.

## Visual design & UX direction

- Currency selector (MDL/EUR/USD) in top bar; app-wide currency context/provider must be mounted before any component that consumes it.
- 404 page restyled to red/black theme.
- Product cards with "Adaugă în coș"; details page with quantity selector; header cart icon with item count badge.
- Cart page: quantity editing, item removal, totals; cart persists across reloads.
- Checkout: name, phone validated with +373, city/raion, address, payment choice (cash on delivery or card).
- Admin at `/admin`; "Comenzile mele" in account menu.

## Decisions, constraints & rationale

- App structure: currency provider wraps the app (its absence caused a blank-page crash — navbar consumed it before it existed).
- Supabase (external project) via `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY` env config; credentials live only in env, never in memory. Tables: profiles (trigger on signup; name, phone), ads (MDL price with auto EUR, category/subcategory, city/raion, condition, photos), favorites, products (18 demo items), orders + order items; RLS active; storage bucket for photos (up to 8/listing).
- First registered account becomes admin automatically; user must register first to claim `/admin` access.
- Admin manages products (photos, stock, visibility) and orders (status: nouă → confirmată → expedită → livrată).
- Payments: cash on delivery or card (recorded, not processed).
- Prior fixes: dead "Profilul meu" link replaced; registration page text updated; stale ads file removed; custom 404 catch-all; all nav links wired; subcategory filter in search; build/type checks pass.

## Open questions & assumptions

- EUR conversion rate source/update strategy to confirm.
- RLS assumed to restrict ad/product edits to owners; verify on external project.
- Card payment simulated; confirm if a real gateway is needed.
- Long-term fate of ads features vs. store pivot unclear.
- Remaining roadmap items (CSV import, wallet, tracking, legal pages) not yet implemented.