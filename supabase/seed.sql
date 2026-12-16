-- ============================================================
-- SURPIXY — Seed data for launch box templates and quiz tags
-- Safe to re-run (idempotent upserts on slug).
-- ============================================================

insert into box_templates (
  slug,
  name,
  tagline,
  description,
  line,
  tier,
  price_cents,
  min_value_ratio,
  target_item_count,
  is_active,
  sort_order
)
values
  (
    'made-for-you-mini',
    'Made for you, Mini',
    'Four items picked from your quiz answers.',
    'Built around a 90-second preference quiz so every item fits who it is for.',
    'personalized',
    'mini',
    5900,
    0.850,
    4,
    true,
    1
  ),
  (
    'made-for-you-classic',
    'Made for you, Classic',
    'Five items matched to how they spend their time.',
    'Our everyday personalized box, packed around your preferences with a printed value receipt.',
    'personalized',
    'classic',
    8900,
    0.850,
    5,
    true,
    2
  ),
  (
    'made-for-you-premium',
    'Made for you, Premium',
    'Six higher-value items chosen from your quiz.',
    'More room in the budget for standout goods matched to your answers.',
    'personalized',
    'premium',
    12900,
    0.850,
    6,
    true,
    3
  ),
  (
    'cozy-night-in',
    'Cozy night in',
    'Five quiet-evening goods, ready to ship.',
    'A ready-to-ship mix of home comforts, pantry treats, and quiet-evening goods.',
    'themed',
    'classic',
    8900,
    0.850,
    5,
    true,
    4
  ),
  (
    'desk-upgrade',
    'Desk upgrade',
    'Five useful objects for a cleaner workspace.',
    'A ready-to-ship mix of workspace tools, stationery, and everyday carry goods.',
    'themed',
    'classic',
    8900,
    0.850,
    5,
    true,
    5
  ),
  (
    'valentines',
    'The Valentine''s box',
    'Five thoughtful items meant to be shared or gifted.',
    'A seasonal curation of gifts, treats, and keepsakes packed for Valentine''s Day.',
    'themed',
    'classic',
    8900,
    0.850,
    5,
    true,
    6
  ),
  (
    'gamer',
    'Gamer',
    'Five picks for people who spend evenings playing.',
    'A collector curation of gaming accessories, setup gear, and collectibles.',
    'collector',
    'classic',
    8900,
    0.850,
    5,
    true,
    7
  ),
  (
    'card-collector',
    'Card collector',
    'Five collector finds and binder essentials.',
    'A collector curation of trading card goods, storage supplies, and tabletop accessories.',
    'collector',
    'classic',
    8900,
    0.850,
    5,
    true,
    8
  )
on conflict (slug) do update set
  name = excluded.name,
  tagline = excluded.tagline,
  description = excluded.description,
  line = excluded.line,
  tier = excluded.tier,
  price_cents = excluded.price_cents,
  min_value_ratio = excluded.min_value_ratio,
  target_item_count = excluded.target_item_count,
  is_active = excluded.is_active,
  sort_order = excluded.sort_order;

insert into tags (slug, label, category)
values
  -- Interest tags
  ('gaming', 'Gaming', 'interest'),
  ('trading_cards', 'Trading cards', 'interest'),
  ('foam_blasters', 'Foam blasters', 'interest'),
  ('desk_gear', 'Desk & stationery', 'interest'),
  ('cozy_home', 'Cozy & home', 'interest'),
  ('books_puzzles', 'Books & puzzles', 'interest'),
  ('tech_gadgets', 'Tech & gadgets', 'interest'),
  ('outdoors_edc', 'Outdoors & everyday carry', 'interest'),
  ('art_craft', 'Art & craft', 'interest'),
  ('snacks_drinks', 'Snacks & drinks', 'interest'),
  ('collectibles', 'Collectibles', 'interest'),

  -- Age band tags
  ('age_under_12', 'Under 12', 'age_band'),
  ('age_13_17', 'Ages 13–17', 'age_band'),
  ('age_18_24', 'Ages 18–24', 'age_band'),
  ('age_25_34', 'Ages 25–34', 'age_band'),
  ('age_35_plus', 'Ages 35+', 'age_band'),

  -- Avoid tags
  ('avoid_food', 'No food', 'avoid'),
  ('avoid_loud', 'Nothing loud', 'avoid'),
  ('avoid_fragile', 'Nothing fragile', 'avoid'),
  ('avoid_makeup', 'No makeup', 'avoid')
on conflict (slug) do update set
  label = excluded.label,
  category = excluded.category;
