/**
 * FICTIONAL DEMONSTRATION DATA.
 * All influencers, handles, brands, campaigns and reviews below are invented.
 * They do not describe any real person or company.
 * Compliance, experience and performance values are NOT stored here —
 * they are derived from the collaboration and review records at runtime.
 */
import type { Brand, Category, Collaboration, DataSet, Influencer, Platform, Review } from '../types';

const T0 = '2026-01-01T09:00:00.000Z';

type InfRow = [id: string, name: string, username: string, category: Category, platform: Platform, followers: number, engagement: number, location: string, bio: string];

const INF: InfRow[] = [
  ['inf-01', 'Lina Marković', 'linamarkovic', 'Lifestyle', 'YouTube', 412_000, 4.8, 'Zagreb, HR', 'Slow-living vlogs about city apartments, weekly routines and small rituals that make a home work. Known for long-form, carefully scripted sponsor segments.'],
  ['inf-02', 'Jace Thornton', 'jacethornton', 'Fitness', 'Instagram', 2_400_000, 2.1, 'Austin, US', 'High-intensity training clips, supplement stacks and transformation stories for a very large, fast-growing audience.'],
  ['inf-03', 'Mira Okafor', 'miracooks', 'Food', 'TikTok', 38_000, 9.4, 'Leeds, UK', 'Fifteen-minute weeknight recipes for students and young professionals. Small audience, unusually loyal comment section.'],
  ['inf-04', 'Dominic Vale', 'dvaletech', 'Technology', 'YouTube', 1_100_000, 3.6, 'Berlin, DE', 'In-depth reviews of laptops, phones and home office gear with long-term follow-ups after six months of use.'],
  ['inf-05', 'Sofia Lind', 'sofialind', 'Beauty', 'Instagram', 860_000, 3.9, 'Stockholm, SE', 'Minimalist skincare routines, ingredient explainers and get-ready-with-me Reels.'],
  ['inf-06', 'Kai Nakamura', 'kaiexplores', 'Travel', 'YouTube', 295_000, 5.2, 'Lisbon, PT', 'Rail journeys and budget-conscious slow travel across Europe and East Asia, filmed in a documentary style.'],
  ['inf-07', 'Ava Brennan', 'avabrennanstyle', 'Fashion', 'TikTok', 3_800_000, 6.7, 'London, UK', 'Daily outfit inspiration, haul videos and trend forecasts. One of the fastest-growing fashion accounts in the dataset.'],
  ['inf-08', 'Noah Ferreira', 'noahplays', 'Gaming', 'YouTube', 640_000, 4.4, 'Porto, PT', 'Strategy and indie game playthroughs with relaxed commentary and regular community streams.'],
  ['inf-09', 'Priya Desai', 'priyamoneytalks', 'Finance', 'YouTube', 178_000, 6.1, 'Manchester, UK', 'Plain-language personal finance: budgeting, saving for a first home and understanding pensions.'],
  ['inf-10', 'Lucas Brandt', 'lucasbrandtfit', 'Fitness', 'TikTok', 92_000, 8.2, 'Munich, DE', 'Mobility routines and beginner strength training for people who work at a desk.'],
  ['inf-11', 'Elena Rossi', 'elenarossibeauty', 'Beauty', 'YouTube', 1_600_000, 4.1, 'Milan, IT', 'Professional make-up artist sharing tutorials, product comparisons and backstage looks.'],
  ['inf-12', 'Theo Walsh', 'theowalsh', 'Lifestyle', 'Instagram', 520_000, 2.9, 'Dublin, IE', 'Coffee, cycling and design-led city guides with a carefully curated grid.'],
  ['inf-13', 'Zara Haddad', 'zarahtravels', 'Travel', 'Instagram', 64_000, 7.3, 'Amman, JO', 'Photo essays from the Middle East and North Africa. New to brand partnerships.'],
  ['inf-14', 'Marcus Lee', 'marcusbuilds', 'Technology', 'TikTok', 1_900_000, 5.5, 'Toronto, CA', 'Quick gadget unboxings, desk setups and smart-home hacks in under sixty seconds.'],
  ['inf-15', 'Hana Kowalski', 'hanaeats', 'Food', 'Instagram', 245_000, 5.8, 'Kraków, PL', 'Seasonal home cooking and honest restaurant visits across Central Europe.'],
  ['inf-16', 'Ruben Ortiz', 'rubenortizgg', 'Gaming', 'TikTok', 2_700_000, 7.9, 'Madrid, ES', 'Short competitive gaming highlights, reaction clips and hardware giveaways.'],
];

type BrandRow = [id: string, name: string, industry: string];
const BRANDS: BrandRow[] = [
  ['br-01', 'Northwind Apparel', 'Fashion & apparel'],
  ['br-02', 'Lumière Skin', 'Beauty & skincare'],
  ['br-03', 'PeakForm Nutrition', 'Sports nutrition'],
  ['br-04', 'Voltix Electronics', 'Consumer electronics'],
  ['br-05', 'Driftwell Travel', 'Travel & hospitality'],
  ['br-06', 'Maison Ora', 'Home & interiors'],
  ['br-07', 'Kettle & Crumb', 'Food & beverage'],
  ['br-08', 'Nexus Arcade', 'Gaming'],
  ['br-09', 'Ledgerly', 'Fintech'],
  ['br-10', 'Bloom Botanics', 'Wellness'],
  ['br-11', 'Arcline Audio', 'Audio equipment'],
  ['br-12', 'Solace Mobile', 'Telecommunications'],
];

// [influencer, brand, campaign, totalVideos, disclosed, date, ratings(guidelines, quality, communication, timeliness, satisfaction), feedback]
type CollabRow = [string, string, string, number, number, string, [number, number, number, number, number], string];

const COLLABS: CollabRow[] = [
  // Lina Marković — demo influencer: 50 reviewed / 48 disclosed = 96%, Experienced
  ['inf-01', 'br-06', 'Autumn Home Edit', 12, 12, '2025-10-14', [5, 5, 5, 4, 5], 'Every video carried a clear verbal and on-screen disclosure. Scripts were shared two weeks ahead.'],
  ['inf-01', 'br-10', 'Morning Ritual Series', 10, 10, '2025-12-02', [5, 4, 5, 5, 5], 'Professional from brief to delivery. Disclosure placed in the first 10 seconds as agreed.'],
  ['inf-01', 'br-07', 'Weekend Brunch Kit', 8, 7, '2026-02-19', [4, 5, 4, 4, 4], 'One video initially went live without the paid partnership label; corrected within a day after we flagged it.'],
  ['inf-01', 'br-12', 'Stay Connected 2026', 10, 9, '2026-05-08', [5, 4, 5, 4, 4], 'Strong results. One upload missed the #ad in the description but had a spoken disclosure.'],
  ['inf-01', 'br-02', 'Clean Shelf Challenge', 10, 10, '2026-08-27', [5, 5, 5, 5, 5], 'Exemplary partner. Will rebook for spring.'],

  // Jace Thornton — very popular, high risk
  ['inf-02', 'br-03', 'Summer Shred Program', 40, 18, '2025-06-10', [3, 4, 2, 3, 3], 'Reach was excellent but more than half the posts omitted the paid partnership tag despite reminders.'],
  ['inf-02', 'br-10', 'Recovery Essentials', 35, 15, '2025-11-21', [2, 4, 3, 3, 2], 'Disclosure was inconsistent across Stories and Reels. Legal had to request edits several times.'],
  ['inf-02', 'br-11', 'Train Loud', 30, 14, '2026-04-03', [3, 5, 3, 2, 3], 'Great creative quality, poor compliance discipline. Several deliverables were late.'],

  // Mira Okafor — small, perfect record
  ['inf-03', 'br-07', 'Five-Ingredient Fridays', 4, 4, '2026-03-12', [5, 5, 5, 5, 5], 'Small account, outstanding engagement, and disclosure handled perfectly without any prompting.'],
  ['inf-03', 'br-06', 'Tiny Kitchen Makeover', 5, 5, '2026-07-30', [5, 4, 5, 5, 5], 'Clear #ad on every clip and very responsive to feedback.'],

  // Dominic Vale — reliable professional
  ['inf-04', 'br-04', 'Voltix X2 Launch', 20, 17, '2025-05-18', [4, 5, 4, 4, 4], 'Detailed, credible reviews. A few Shorts cut the verbal disclosure in the edit.'],
  ['inf-04', 'br-11', 'Studio Pro Headphones', 25, 20, '2025-09-09', [4, 5, 4, 5, 4], 'High production value. Disclosure present in the description but not always on screen.'],
  ['inf-04', 'br-12', 'Solace 5G Home', 18, 15, '2026-01-27', [5, 4, 4, 4, 4], 'Reliable partner, honest about product limitations which our audience appreciated.'],
  ['inf-04', 'br-09', 'Ledgerly for Freelancers', 15, 13, '2026-06-15', [4, 4, 5, 4, 4], 'Good collaboration overall, two videos needed a disclosure fix after publishing.'],

  // Sofia Lind — moderate risk
  ['inf-05', 'br-02', 'Glow Without Filters', 22, 14, '2025-08-04', [3, 5, 4, 4, 3], 'Beautiful content, but several Reels relied on a hashtag hidden after the fold.'],
  ['inf-05', 'br-10', 'Botanical Night Routine', 18, 11, '2026-02-08', [3, 4, 4, 3, 3], 'Stories frequently lacked the paid partnership label.'],

  // Kai Nakamura — emerging, perfect (24 videos: one more small campaign moves to Experienced)
  ['inf-06', 'br-05', 'Rail Pass Diaries', 8, 8, '2025-09-22', [5, 5, 5, 4, 5], 'Thoughtful storytelling and transparent sponsor segments.'],
  ['inf-06', 'br-12', 'Roaming Without Borders', 10, 10, '2026-03-03', [5, 4, 5, 5, 5], 'Disclosure was clear and natural, viewers responded positively.'],
  ['inf-06', 'br-11', 'Sound of the City', 6, 6, '2026-09-11', [4, 5, 5, 5, 5], 'Easy to work with and always compliant.'],

  // Ava Brennan — huge reach, high risk
  ['inf-07', 'br-01', 'Northwind Spring Drop', 30, 9, '2025-04-15', [2, 5, 3, 3, 2], 'Massive reach but most haul videos did not identify the gifted and paid items.'],
  ['inf-07', 'br-02', 'Glass Skin Week', 25, 8, '2025-08-28', [3, 4, 2, 3, 2], 'Repeated missing disclosures created a complaint from a consumer group.'],
  ['inf-07', 'br-03', 'Fit Check x PeakForm', 20, 6, '2026-01-11', [2, 4, 3, 2, 2], 'Results were strong but compliance risk is too high for our legal team.'],
  ['inf-07', 'br-01', 'Northwind Autumn Capsule', 30, 10, '2026-09-19', [3, 5, 3, 3, 3], 'Improved slightly after we added contractual disclosure clauses, still inconsistent.'],

  // Noah Ferreira — reliable
  ['inf-08', 'br-08', 'Nexus Indie Showcase', 15, 12, '2025-11-03', [4, 4, 5, 4, 4], 'Good fit for our titles. A few streams started without the sponsor overlay.'],
  ['inf-08', 'br-11', 'Arcline Gaming Headset', 14, 12, '2026-05-21', [4, 5, 4, 4, 4], 'Solid partner, disclosure mostly on point.'],

  // Priya Desai — emerging, excellent
  ['inf-09', 'br-09', 'First Budget Challenge', 6, 6, '2025-10-01', [5, 5, 5, 5, 5], 'Exceptionally careful about financial promotion rules and disclosure.'],
  ['inf-09', 'br-12', 'Smart Phone Plans Explained', 7, 7, '2026-02-25', [5, 4, 5, 4, 5], 'Clear, honest and compliant. Audience trust is visibly high.'],
  ['inf-09', 'br-09', 'Ledgerly Savings Pots', 5, 5, '2026-08-14', [5, 5, 4, 5, 5], 'Second collaboration, equally strong.'],

  // Lucas Brandt — beginner, perfect
  ['inf-10', 'br-03', 'Desk Worker Mobility', 3, 3, '2026-06-02', [5, 4, 5, 5, 4], 'New to sponsorships but disclosed every clip correctly.'],

  // Elena Rossi — expert, excellent
  ['inf-11', 'br-02', 'Lumière Pro Artistry', 35, 33, '2025-03-20', [5, 5, 5, 5, 5], 'Industry-level professionalism. Disclosure is part of her standard workflow.'],
  ['inf-11', 'br-10', 'Botanical Glow Masterclass', 40, 38, '2025-10-30', [5, 5, 4, 5, 5], 'Long-running ambassador programme with near-perfect compliance.'],
  ['inf-11', 'br-01', 'Backstage Collection', 30, 29, '2026-07-07', [4, 5, 5, 4, 5], 'Excellent content; one Short missed an on-screen label.'],

  // Theo Walsh — moderate
  ['inf-12', 'br-06', 'Design Your Corner', 12, 8, '2025-12-12', [4, 5, 3, 3, 4], 'Gorgeous imagery, but the disclosure was often buried in long captions.'],
  ['inf-12', 'br-07', 'Cold Brew Mornings', 9, 6, '2026-06-24', [3, 4, 3, 4, 3], 'Needed multiple reminders on labelling.'],

  // Zara Haddad — no collaborations yet (Not yet rated)

  // Marcus Lee — high risk
  ['inf-14', 'br-04', 'Voltix Smart Desk', 25, 10, '2025-07-17', [3, 4, 3, 4, 3], 'Viral reach, but most clips presented the product as an organic find.'],
  ['inf-14', 'br-12', 'Solace Smart Home Hacks', 20, 9, '2026-04-29', [2, 4, 3, 3, 3], 'Missing disclosures on more than half the videos.'],

  // Hana Kowalski — experienced, excellent
  ['inf-15', 'br-07', 'Seasonal Pantry', 10, 9, '2025-09-05', [5, 5, 4, 5, 5], 'Honest, warm content. One post needed a label added.'],
  ['inf-15', 'br-06', 'Slow Sunday Table', 12, 11, '2026-01-16', [4, 5, 5, 4, 5], 'Strong storytelling and very good disclosure habits.'],
  ['inf-15', 'br-05', 'Food Trails of Kraków', 9, 8, '2026-10-02', [5, 5, 5, 4, 4], 'Great partner for destination marketing.'],

  // Ruben Ortiz — moderate, very popular
  ['inf-16', 'br-08', 'Nexus Arena Season 3', 14, 7, '2026-05-30', [3, 5, 3, 4, 3], 'Huge engagement, but only half the highlight clips were disclosed.'],
];

function iso(date: string): string {
  return `${date}T10:00:00.000Z`;
}

export function buildSeed(): DataSet {
  const influencers: Influencer[] = INF.map(([id, name, username, category, platform, followers, engagementRate, location, biography]) => ({
    id, name, username, category, platform, followers, engagementRate, location, biography, createdAt: T0,
  }));
  const brands: Brand[] = BRANDS.map(([id, name, industry]) => ({ id, name, industry, createdAt: T0 }));
  const platformOf = new Map(influencers.map((i) => [i.id, i.platform]));
  const collaborations: Collaboration[] = [];
  const reviews: Review[] = [];
  COLLABS.forEach(([influencerId, brandId, campaignName, total, disclosed, date, r, feedback], idx) => {
    const n = String(idx + 1).padStart(3, '0');
    collaborations.push({
      id: `col-${n}`, influencerId, brandId, campaignName, platform: platformOf.get(influencerId)!,
      totalSponsoredVideos: total, correctlyDisclosedVideos: disclosed, collaborationDate: date, createdAt: iso(date),
    });
    reviews.push({
      id: `rev-${n}`, collaborationId: `col-${n}`,
      ratings: { brandGuidelines: r[0], contentQuality: r[1], communication: r[2], timeliness: r[3], satisfaction: r[4] },
      writtenFeedback: feedback, verification: 'demo-seed', createdAt: iso(date),
    });
  });
  return { influencers, brands, collaborations, reviews };
}

export const DEMO_INFLUENCER_ID = 'inf-01';
