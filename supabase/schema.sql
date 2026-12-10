-- ADVERE — Supabase schema (prepared, NOT connected in the hackathon build).
-- The deployed prototype runs in LocalStorage demo mode. This schema documents
-- the intended shared database. Compliance, video counts and experience are
-- always DERIVED from collaborations (see view below), never stored.

create extension if not exists "pgcrypto";

create table if not exists influencers (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  username text not null unique,
  biography text,
  category text not null check (category in ('Fashion','Beauty','Fitness','Technology','Travel','Lifestyle','Food','Gaming','Finance')),
  platform text not null check (platform in ('Instagram','TikTok','YouTube')),
  followers integer not null check (followers >= 0),
  engagement_rate numeric(5,2) not null check (engagement_rate >= 0 and engagement_rate <= 100),
  avatar_url text,
  is_demo boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists brands (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  industry text,
  owner_id uuid references auth.users(id),
  created_at timestamptz not null default now()
);

create table if not exists collaborations (
  id uuid primary key default gen_random_uuid(),
  influencer_id uuid not null references influencers(id) on delete cascade,
  brand_id uuid not null references brands(id) on delete cascade,
  campaign_name text not null,
  platform text not null check (platform in ('Instagram','TikTok','YouTube')),
  total_sponsored_videos integer not null check (total_sponsored_videos > 0),
  correctly_disclosed_videos integer not null check (correctly_disclosed_videos >= 0),
  collaboration_date date not null check (collaboration_date <= current_date),
  created_at timestamptz not null default now(),
  constraint disclosed_lte_total check (correctly_disclosed_videos <= total_sponsored_videos)
);
-- prevent duplicate collaboration reviews (same brand + influencer + campaign, case-insensitive)
create unique index if not exists collaborations_unique_campaign
  on collaborations (influencer_id, brand_id, lower(campaign_name));

create table if not exists reviews (
  id uuid primary key default gen_random_uuid(),
  collaboration_id uuid not null unique references collaborations(id) on delete cascade,
  brand_guidelines_rating smallint not null check (brand_guidelines_rating between 1 and 5),
  content_quality_rating smallint not null check (content_quality_rating between 1 and 5),
  communication_rating smallint not null check (communication_rating between 1 and 5),
  timeliness_rating smallint not null check (timeliness_rating between 1 and 5),
  satisfaction_rating smallint not null check (satisfaction_rating between 1 and 5),
  written_feedback text not null,
  evidence_url text,
  created_at timestamptz not null default now()
);

-- Derived statistics (video-weighted compliance, experience category)
create or replace view influencer_stats as
select
  i.id as influencer_id,
  coalesce(sum(c.total_sponsored_videos), 0) as reviewed_videos,
  coalesce(sum(c.correctly_disclosed_videos), 0) as disclosed_videos,
  case when coalesce(sum(c.total_sponsored_videos), 0) = 0 then null
       else round(100.0 * sum(c.correctly_disclosed_videos) / sum(c.total_sponsored_videos), 1) end as compliance_pct,
  case
    when coalesce(sum(c.total_sponsored_videos), 0) <= 10 then 'Beginner'
    when sum(c.total_sponsored_videos) <= 25 then 'Emerging'
    when sum(c.total_sponsored_videos) <= 50 then 'Experienced'
    when sum(c.total_sponsored_videos) <= 100 then 'Professional'
    else 'Expert' end as experience,
  count(c.id) as collaboration_count
from influencers i
left join collaborations c on c.influencer_id = i.id
group by i.id;

-- Row Level Security: public can READ demo records; only authenticated brand owners can WRITE.
alter table influencers enable row level security;
alter table brands enable row level security;
alter table collaborations enable row level security;
alter table reviews enable row level security;

create policy "public read demo influencers" on influencers for select using (is_demo = true);
create policy "public read brands" on brands for select using (true);
create policy "public read collaborations" on collaborations for select using (true);
create policy "public read reviews" on reviews for select using (true);

create policy "owners insert brands" on brands for insert to authenticated with check (owner_id = auth.uid());
create policy "brand owners insert collaborations" on collaborations for insert to authenticated
  with check (exists (select 1 from brands b where b.id = brand_id and b.owner_id = auth.uid()));
create policy "brand owners insert reviews" on reviews for insert to authenticated
  with check (exists (
    select 1 from collaborations c join brands b on b.id = c.brand_id
    where c.id = collaboration_id and b.owner_id = auth.uid()));
-- No update/delete policies: records are append-only for the prototype.
