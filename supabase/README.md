# Supabase (prepared, not connected)

`schema.sql` defines the intended shared database with constraints, a derived
`influencer_stats` view and Row Level Security (public read, authenticated brand
owners write, no public writes).

It was **not connected** in the hackathon build: secure writes require brand
authentication, which did not fit the 3-hour window. The app therefore runs in
the documented LocalStorage fallback. Seed data equivalent to `src/data/seed.ts`
would be inserted with `is_demo = true`.
