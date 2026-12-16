-- ============================================================
-- SURPIXY — Supabase / Postgres schema
-- Target: Supabase (Postgres 15+), Row Level Security ON everywhere
-- Run order matters: extensions -> enums -> tables -> indexes -> RLS
-- ============================================================

create extension if not exists "pgcrypto" with schema extensions;
create extension if not exists "extensions.citext" with schema extensions;

-- ============================================================
-- ENUMS
-- ============================================================

create type product_line    as enum ('personalized', 'themed', 'collector');
create type box_tier        as enum ('mini', 'classic', 'premium');
create type order_status    as enum ('pending', 'paid', 'packing', 'packed', 'shipped', 'delivered', 'cancelled', 'refunded');
create type box_status      as enum ('unassigned', 'packing', 'packed', 'shipped');
create type sub_status      as enum ('incomplete', 'active', 'paused', 'past_due', 'cancelled');
create type sub_interval    as enum ('monthly', 'quarterly');
create type question_type   as enum ('single', 'multi', 'scale', 'text');
create type tag_category    as enum ('interest', 'age_band', 'theme', 'avoid', 'budget');
create type stock_reason    as enum ('purchase', 'packed', 'damaged', 'returned', 'correction', 'shrinkage');
create type discount_kind   as enum ('percent', 'fixed');

-- ============================================================
-- IDENTITY
-- ============================================================

create table profiles (
  id                  uuid primary key references auth.users(id) on delete cascade,
  email               extensions.citext not null unique,
  full_name           text,
  phone               text,
  stripe_customer_id  text unique,
  marketing_opt_in    boolean not null default false,
  is_admin            boolean not null default false,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now()
);

create table addresses (
  id            uuid primary key default gen_random_uuid(),
  profile_id    uuid not null references profiles(id) on delete cascade,
  recipient     text not null,
  line1         text not null,
  line2         text,
  city          text not null,
  state         text not null,
  postal_code   text not null,
  country       char(2) not null default 'US',
  is_default    boolean not null default false,
  created_at    timestamptz not null default now()
);

create index on addresses (profile_id);

-- ============================================================
-- TAXONOMY — the bridge between quiz answers and products
-- ============================================================

create table tags (
  id        uuid primary key default gen_random_uuid(),
  slug      text not null unique,
  label     text not null,
  category  tag_category not null,
  created_at timestamptz not null default now()
);

-- ============================================================
-- PREFERENCE QUIZ
-- Questions live in the DB so copy can change without a deploy.
-- ============================================================

create table quiz_questions (
  id          uuid primary key default gen_random_uuid(),
  slug        text not null unique,
  prompt      text not null,
  help_text   text,
  input_type  question_type not null default 'single',
  is_required boolean not null default true,
  sort_order  int not null default 0,
  is_active   boolean not null default true
);

create table quiz_options (
  id           uuid primary key default gen_random_uuid(),
  question_id  uuid not null references quiz_questions(id) on delete cascade,
  label        text not null,
  value        text not null,
  image_url    text,
  sort_order   int not null default 0,
  -- answering this option applies these tags to the preference profile
  tag_ids      uuid[] not null default '{}'
);

create index on quiz_options (question_id);

-- A completed (or in-progress) quiz run. profile_id is null for guests;
-- session_token lets a guest finish checkout and claim it later.
create table quiz_responses (
  id             uuid primary key default gen_random_uuid(),
  profile_id     uuid references profiles(id) on delete set null,
  session_token  text not null unique default encode(extensions.gen_random_bytes(16), 'hex'),
  completed_at   timestamptz,
  -- derived tag weights, e.g. {"gaming": 3, "age_13_17": 1, "avoid_food": 1}
  derived_tags   jsonb not null default '{}'::jsonb,
  created_at     timestamptz not null default now()
);

create index on quiz_responses (profile_id);
create index on quiz_responses using gin (derived_tags);

create table quiz_answers (
  id           uuid primary key default gen_random_uuid(),
  response_id  uuid not null references quiz_responses(id) on delete cascade,
  question_id  uuid not null references quiz_questions(id) on delete cascade,
  option_id    uuid references quiz_options(id) on delete set null,
  text_value   text,
  unique (response_id, question_id, option_id)
);

create index on quiz_answers (response_id);

-- ============================================================
-- INVENTORY — individual SKUs you buy and pack
-- ============================================================

create table products (
  id                 uuid primary key default gen_random_uuid(),
  sku                text not null unique,
  name               text not null,
  brand              text,
  description        text,
  -- retail_value_cents is what goes on the value receipt. Be honest here:
  -- it is the defensible MSRP, not the highest price you can find online.
  retail_value_cents int not null check (retail_value_cents > 0),
  unit_cost_cents    int not null check (unit_cost_cents >= 0),
  supplier           text,
  supplier_url       text,
  image_url          text,
  quantity_on_hand   int not null default 0,
  reorder_threshold  int not null default 5,
  is_active          boolean not null default true,
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now()
);

create index on products (is_active) where is_active;
create index on products (quantity_on_hand);

create table product_tags (
  product_id uuid not null references products(id) on delete cascade,
  tag_id     uuid not null references tags(id) on delete cascade,
  weight     int not null default 1,
  primary key (product_id, tag_id)
);

-- Append-only audit trail. Never edit quantity_on_hand directly in app code;
-- insert a movement and let the trigger adjust it.
create table inventory_movements (
  id         uuid primary key default gen_random_uuid(),
  product_id uuid not null references products(id) on delete cascade,
  delta      int not null,
  reason     stock_reason not null,
  box_id     uuid,
  note       text,
  created_at timestamptz not null default now()
);

create index on inventory_movements (product_id, created_at desc);

create or replace function apply_inventory_movement()
returns trigger language plpgsql as $$
begin
  update products
     set quantity_on_hand = quantity_on_hand + new.delta,
         updated_at = now()
   where id = new.product_id;
  return new;
end $$;

create trigger trg_apply_inventory_movement
after insert on inventory_movements
for each row execute function apply_inventory_movement();

-- ============================================================
-- BOX TEMPLATES — what a customer actually buys
-- ============================================================

create table box_templates (
  id               uuid primary key default gen_random_uuid(),
  slug             text not null unique,
  name             text not null,
  tagline          text,
  description      text,
  line             product_line not null,
  tier             box_tier not null,
  price_cents      int not null check (price_cents > 0),
  -- the guarantee, stored per template so you can tune it
  min_value_ratio  numeric(4,3) not null default 0.850 check (min_value_ratio between 0 and 2),
  target_item_count int not null default 6,
  hero_image_url   text,
  gallery_urls     text[] not null default '{}',
  -- Stripe price IDs. one_time is required; the recurring ones are
  -- null until you create the matching Stripe Price.
  stripe_price_one_time   text,
  stripe_price_monthly    text,
  stripe_price_quarterly  text,
  is_subscribable  boolean not null default false,
  is_active        boolean not null default true,
  sort_order       int not null default 0,
  created_at       timestamptz not null default now()
);

create index on box_templates (is_active, line) where is_active;

create table box_template_tags (
  box_template_id uuid not null references box_templates(id) on delete cascade,
  tag_id          uuid not null references tags(id) on delete cascade,
  primary key (box_template_id, tag_id)
);

-- ============================================================
-- SUBSCRIPTIONS
-- ============================================================

create table subscriptions (
  id                    uuid primary key default gen_random_uuid(),
  profile_id            uuid not null references profiles(id) on delete cascade,
  box_template_id       uuid not null references box_templates(id),
  quiz_response_id      uuid references quiz_responses(id) on delete set null,
  shipping_address_id   uuid references addresses(id) on delete set null,
  stripe_subscription_id text unique,
  billing_interval      sub_interval not null,
  status                sub_status not null default 'incomplete',
  current_period_start  timestamptz,
  current_period_end    timestamptz,
  cancel_at_period_end  boolean not null default false,
  paused_until          timestamptz,
  cycles_completed      int not null default 0,
  created_at            timestamptz not null default now(),
  updated_at            timestamptz not null default now()
);

create index on subscriptions (profile_id);
create index on subscriptions (status) where status = 'active';

-- ============================================================
-- ORDERS
-- ============================================================

create sequence order_number_seq start 1001;

create table orders (
  id                  uuid primary key default gen_random_uuid(),
  order_number        text not null unique default 'SURP-' || lpad(nextval('order_number_seq')::text, 5, '0'),
  profile_id          uuid references profiles(id) on delete set null,
  email               extensions.citext not null,
  status              order_status not null default 'pending',

  subtotal_cents      int not null default 0,
  shipping_cents      int not null default 0,
  tax_cents           int not null default 0,
  discount_cents      int not null default 0,
  total_cents         int not null default 0,

  discount_code       text,
  quiz_response_id    uuid references quiz_responses(id) on delete set null,
  subscription_id     uuid references subscriptions(id) on delete set null,
  shipping_address_id uuid references addresses(id) on delete set null,

  stripe_checkout_session_id text unique,
  stripe_payment_intent_id   text unique,
  stripe_invoice_id          text unique,

  customer_note       text,
  internal_note       text,
  placed_at           timestamptz not null default now(),
  paid_at             timestamptz,
  updated_at          timestamptz not null default now()
);

create index on orders (profile_id);
create index on orders (status);
create index on orders (email);
create index on orders (placed_at desc);

create table order_items (
  id               uuid primary key default gen_random_uuid(),
  order_id         uuid not null references orders(id) on delete cascade,
  box_template_id  uuid not null references box_templates(id),
  quantity         int not null default 1 check (quantity > 0),
  unit_price_cents int not null,
  -- snapshot so historical orders survive template edits
  name_snapshot    text not null,
  tier_snapshot    box_tier not null
);

create index on order_items (order_id);

-- ============================================================
-- PHYSICAL BOXES + VALUE RECEIPTS
-- This is the brand promise expressed as data.
-- ============================================================

create table boxes (
  id                         uuid primary key default gen_random_uuid(),
  order_item_id              uuid not null references order_items(id) on delete cascade,
  box_template_id            uuid not null references box_templates(id),
  status                     box_status not null default 'unassigned',
  price_paid_cents           int not null,
  declared_retail_cents      int not null default 0,
  packed_by                  uuid references profiles(id) on delete set null,
  packed_at                  timestamptz,
  created_at                 timestamptz not null default now(),
  -- guarantee check, computed
  value_ratio numeric(6,4) generated always as (
    case when price_paid_cents > 0
      then declared_retail_cents::numeric / price_paid_cents::numeric
      else 0 end
  ) stored
);

create index on boxes (status);
create index on boxes (order_item_id);

-- Snapshot columns are deliberate: product prices drift, a receipt must not.
create table box_contents (
  id                     uuid primary key default gen_random_uuid(),
  box_id                 uuid not null references boxes(id) on delete cascade,
  product_id             uuid references products(id) on delete set null,
  quantity               int not null default 1 check (quantity > 0),
  name_snapshot          text not null,
  brand_snapshot         text,
  image_url_snapshot     text,
  retail_cents_snapshot  int not null check (retail_cents_snapshot >= 0),
  unit_cost_cents_snapshot int not null default 0,
  created_at             timestamptz not null default now()
);

create index on box_contents (box_id);

-- Recalculate the box total whenever contents change.
create or replace function recalc_box_value()
returns trigger language plpgsql as $$
declare target_box uuid;
begin
  target_box := coalesce(new.box_id, old.box_id);
  update boxes
     set declared_retail_cents = coalesce((
           select sum(retail_cents_snapshot * quantity)
             from box_contents where box_id = target_box), 0)
   where id = target_box;
  return null;
end $$;

create trigger trg_recalc_box_value
after insert or update or delete on box_contents
for each row execute function recalc_box_value();

create table value_receipts (
  id                  uuid primary key default gen_random_uuid(),
  box_id              uuid not null unique references boxes(id) on delete cascade,
  order_id            uuid not null references orders(id) on delete cascade,
  -- shareable public URL: /receipt/{public_token}. No auth required.
  public_token        text not null unique default encode(extensions.gen_random_bytes(12), 'hex'),
  total_retail_cents  int not null,
  price_paid_cents    int not null,
  value_ratio         numeric(6,4) not null,
  guarantee_met       boolean not null,
  generated_at        timestamptz not null default now()
);

create index on value_receipts (order_id);

-- ============================================================
-- FULFILLMENT
-- ============================================================

create table shipments (
  id                     uuid primary key default gen_random_uuid(),
  order_id               uuid not null references orders(id) on delete cascade,
  carrier                text,
  service                text,
  tracking_number        text,
  tracking_url           text,
  label_url              text,
  shippo_transaction_id  text unique,
  cost_cents             int,
  weight_oz              numeric(8,2),
  shipped_at             timestamptz,
  delivered_at           timestamptz,
  created_at             timestamptz not null default now()
);

create index on shipments (order_id);
create index on shipments (tracking_number);

-- ============================================================
-- PROMOS + MARKETING
-- ============================================================

create table discount_codes (
  id          uuid primary key default gen_random_uuid(),
  code        extensions.citext not null unique,
  kind        discount_kind not null,
  value       int not null check (value > 0),  -- percent (1-100) or cents
  min_subtotal_cents int not null default 0,
  max_uses    int,
  used_count  int not null default 0,
  starts_at   timestamptz not null default now(),
  expires_at  timestamptz,
  is_active   boolean not null default true
);

create table email_subscribers (
  id          uuid primary key default gen_random_uuid(),
  email       extensions.citext not null unique,
  source      text,            -- 'waitlist' | 'checkout' | 'quiz' | 'footer'
  profile_id  uuid references profiles(id) on delete set null,
  unsubscribed_at timestamptz,
  created_at  timestamptz not null default now()
);

-- ============================================================
-- STRIPE EVENT LEDGER — webhook idempotency
-- Insert the event id FIRST. A unique violation means you already
-- processed it; swallow it and return 200.
-- ============================================================

create table stripe_events (
  id            text primary key,          -- Stripe's evt_...
  type          text not null,
  payload       jsonb not null,
  processed_at  timestamptz,
  error         text,
  received_at   timestamptz not null default now()
);

create index on stripe_events (type, received_at desc);

-- ============================================================
-- ROW LEVEL SECURITY
-- Default posture: deny. The service_role key (server-side only)
-- bypasses RLS and is what webhooks and admin routes use.
-- ============================================================

alter table profiles            enable row level security;
alter table addresses           enable row level security;
alter table tags                enable row level security;
alter table quiz_questions      enable row level security;
alter table quiz_options        enable row level security;
alter table quiz_responses      enable row level security;
alter table quiz_answers        enable row level security;
alter table products            enable row level security;
alter table product_tags        enable row level security;
alter table inventory_movements enable row level security;
alter table box_templates       enable row level security;
alter table box_template_tags   enable row level security;
alter table subscriptions       enable row level security;
alter table orders              enable row level security;
alter table order_items         enable row level security;
alter table boxes               enable row level security;
alter table box_contents        enable row level security;
alter table value_receipts      enable row level security;
alter table shipments           enable row level security;
alter table discount_codes      enable row level security;
alter table email_subscribers   enable row level security;
alter table stripe_events       enable row level security;

-- Helper: is the current user an admin?
create or replace function is_admin()
returns boolean language sql stable security definer as $$
  select coalesce((select is_admin from profiles where id = auth.uid()), false);
$$;

-- --- Public catalogue: anyone may read active rows -----------
create policy "public reads active box templates" on box_templates
  for select using (is_active = true);

create policy "public reads tags" on tags
  for select using (true);

create policy "public reads active quiz questions" on quiz_questions
  for select using (is_active = true);

create policy "public reads quiz options" on quiz_options
  for select using (true);

-- --- Value receipts are public by token ----------------------
-- Readable by anyone who holds the link. Treat the token as the secret.
create policy "public reads value receipts" on value_receipts
  for select using (true);

create policy "public reads box contents for receipts" on box_contents
  for select using (true);

-- --- Own data ------------------------------------------------
create policy "users read own profile" on profiles
  for select using (id = auth.uid() or is_admin());
create policy "users update own profile" on profiles
  for update using (id = auth.uid()) with check (id = auth.uid());

create policy "users manage own addresses" on addresses
  for all using (profile_id = auth.uid()) with check (profile_id = auth.uid());

create policy "users read own orders" on orders
  for select using (profile_id = auth.uid() or is_admin());

create policy "users read own order items" on order_items
  for select using (
    exists (select 1 from orders o where o.id = order_id
            and (o.profile_id = auth.uid() or is_admin()))
  );

create policy "users read own subscriptions" on subscriptions
  for select using (profile_id = auth.uid() or is_admin());

create policy "users read own shipments" on shipments
  for select using (
    exists (select 1 from orders o where o.id = order_id
            and (o.profile_id = auth.uid() or is_admin()))
  );

-- Quiz: a guest owns their response via session_token held in a cookie;
-- the server validates the token, so guest reads go through service_role.
create policy "users read own quiz responses" on quiz_responses
  for select using (profile_id = auth.uid() or is_admin());
create policy "users insert quiz responses" on quiz_responses
  for insert with check (profile_id = auth.uid() or profile_id is null);

create policy "users read own quiz answers" on quiz_answers
  for select using (
    exists (select 1 from quiz_responses r where r.id = response_id
            and (r.profile_id = auth.uid() or is_admin()))
  );

-- --- Email capture: anyone may subscribe, nobody may read -----
create policy "anyone subscribes" on email_subscribers
  for insert with check (true);

-- --- Admin-only tables ---------------------------------------
create policy "admins manage products" on products
  for all using (is_admin()) with check (is_admin());
create policy "admins manage product tags" on product_tags
  for all using (is_admin()) with check (is_admin());
create policy "admins manage inventory" on inventory_movements
  for all using (is_admin()) with check (is_admin());
create policy "admins manage boxes" on boxes
  for all using (is_admin()) with check (is_admin());
create policy "admins manage discount codes" on discount_codes
  for all using (is_admin()) with check (is_admin());

-- stripe_events: service_role only. No policies = no client access.

-- ============================================================
-- updated_at touch trigger
-- ============================================================

create or replace function touch_updated_at()
returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;

create trigger t_profiles_touch      before update on profiles      for each row execute function touch_updated_at();
create trigger t_products_touch      before update on products      for each row execute function touch_updated_at();
create trigger t_orders_touch        before update on orders        for each row execute function touch_updated_at();
create trigger t_subscriptions_touch before update on subscriptions for each row execute function touch_updated_at();

-- ============================================================
-- NEW USER HOOK — mirror auth.users into profiles
-- ============================================================

create or replace function handle_new_user()
returns trigger language plpgsql security definer as $$
begin
  insert into profiles (id, email, full_name)
  values (new.id, new.email, new.raw_user_meta_data->>'full_name')
  on conflict (id) do nothing;
  return new;
end $$;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function handle_new_user();

-- ============================================================
-- OPERATIONAL VIEWS
-- ============================================================

-- What needs packing right now, oldest first.
create view packing_queue as
select b.id as box_id, o.order_number, o.placed_at,
       bt.name as box_name, bt.tier, bt.target_item_count,
       b.price_paid_cents, bt.min_value_ratio,
       ceil(b.price_paid_cents * bt.min_value_ratio) as retail_target_cents,
       b.declared_retail_cents, b.value_ratio,
       qr.derived_tags
  from boxes b
  join order_items oi on oi.id = b.order_item_id
  join orders o       on o.id = oi.order_id
  join box_templates bt on bt.id = b.box_template_id
  left join quiz_responses qr on qr.id = o.quiz_response_id
 where b.status in ('unassigned', 'packing')
   and o.status in ('paid', 'packing')
 order by o.placed_at asc;

-- Boxes that would break the guarantee if shipped as-is.
create view guarantee_violations as
select b.id as box_id, o.order_number, bt.name,
       b.value_ratio, bt.min_value_ratio,
       ceil(b.price_paid_cents * bt.min_value_ratio) - b.declared_retail_cents as shortfall_cents
  from boxes b
  join order_items oi   on oi.id = b.order_item_id
  join orders o         on o.id = oi.order_id
  join box_templates bt on bt.id = b.box_template_id
 where b.status = 'packed'
   and b.value_ratio < bt.min_value_ratio;

-- Margin per shipped box.
create view box_margin as
select b.id as box_id, o.order_number,
       b.price_paid_cents,
       coalesce(sum(bc.unit_cost_cents_snapshot * bc.quantity), 0) as cogs_cents,
       coalesce(s.cost_cents, 0) as shipping_cost_cents,
       b.price_paid_cents
         - coalesce(sum(bc.unit_cost_cents_snapshot * bc.quantity), 0)
         - coalesce(s.cost_cents, 0) as gross_margin_cents
  from boxes b
  join order_items oi on oi.id = b.order_item_id
  join orders o       on o.id = oi.order_id
  left join box_contents bc on bc.box_id = b.id
  left join shipments s     on s.order_id = o.id
 group by b.id, o.order_number, b.price_paid_cents, s.cost_cents;

-- Restock alerts.
create view low_stock as
select id, sku, name, quantity_on_hand, reorder_threshold, supplier, supplier_url
  from products
 where is_active and quantity_on_hand <= reorder_threshold
 order by quantity_on_hand asc;
