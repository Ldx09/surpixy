export type ProductLine = "personalized" | "themed" | "collector";
export type BoxTier = "mini" | "classic" | "premium";
export type TagCategory = "interest" | "age_band" | "theme" | "avoid" | "budget";

export interface BoxTemplate {
  id: string;
  slug: string;
  name: string;
  tagline: string | null;
  description: string | null;
  line: ProductLine;
  tier: BoxTier;
  price_cents: number;
  min_value_ratio: number;
  target_item_count: number;
  hero_image_url: string | null;
  gallery_urls: string[];
  stripe_price_one_time: string | null;
  stripe_price_monthly: string | null;
  stripe_price_quarterly: string | null;
  is_subscribable: boolean;
  is_active: boolean;
  sort_order: number;
  created_at: string;
}

export interface Tag {
  id: string;
  slug: string;
  label: string;
  category: TagCategory;
  created_at: string;
}
