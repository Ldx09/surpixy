import { createPublicClient } from "@/lib/supabase/server";
import type { BoxTemplate, ProductLine } from "@/lib/supabase/types";

export const LINE_META: Record<
  ProductLine,
  { title: string; summary: string }
> = {
  personalized: {
    title: "Made for you",
    summary: "Take a 90-second quiz and we pack around your answers.",
  },
  themed: {
    title: "Ready to ship",
    summary: "Themed boxes packed ahead of time and out the door in 2 days.",
  },
  collector: {
    title: "Collector",
    summary: "Focused boxes for gamers and trading card collectors.",
  },
};

export const LINE_ORDER: ProductLine[] = ["personalized", "themed", "collector"];

export async function getActiveBoxes(): Promise<BoxTemplate[]> {
  const supabase = createPublicClient();
  const { data, error } = await supabase
    .from("box_templates")
    .select("*")
    .eq("is_active", true)
    .order("sort_order", { ascending: true });

  if (error) {
    throw new Error(`Failed to load box templates: ${error.message}`);
  }

  return (data ?? []) as BoxTemplate[];
}

export async function getActiveBoxBySlug(
  slug: string
): Promise<BoxTemplate | null> {
  const supabase = createPublicClient();
  const { data, error } = await supabase
    .from("box_templates")
    .select("*")
    .eq("slug", slug)
    .eq("is_active", true)
    .maybeSingle();

  if (error) {
    throw new Error(`Failed to load box "${slug}": ${error.message}`);
  }

  return (data as BoxTemplate | null) ?? null;
}

const LINE_CATEGORIES: Record<ProductLine, string[]> = {
  personalized: [
    "Everyday carry and desk goods matched to your quiz",
    "Hobbies, games, and collectibles based on your interests",
    "Home comforts and small treats (filtered by anything you avoid)",
    "Practical tools and seasonal finds",
  ],
  themed: [
    "Home goods and small comforts suited to the theme",
    "Stationery, workspace accessories, or keepsakes",
    "Pantry treats and shelf-stable goods",
    "One centerpiece item anchored to the theme",
  ],
  collector: [
    "Sealed collector packs, accessories, or tabletop goods",
    "Storage, display, or organization essentials",
    "Setup and desk gear for everyday play",
    "Niche collectibles chosen for lasting value",
  ],
};

const SLUG_CATEGORIES: Record<string, string[]> = {
  "cozy-night-in": [
    "Warm drinks and pantry treats",
    "Soft textiles and home comforts",
    "Books, puzzles, or quiet-evening pastimes",
    "Ambient lighting or tabletop accents",
  ],
  "desk-upgrade": [
    "Notebooks, pens, and desk stationery",
    "Cable, storage, and workspace organizers",
    "Everyday carry tools and accessories",
    "Small tactile objects built for daily use",
  ],
  valentines: [
    "Artisan sweets and shareable treats",
    "Home scents, keepsakes, or small decor",
    "Stationery and personal accessories",
    "One higher-value centerpiece gift",
  ],
  gamer: [
    "Setup and controller or keyboard accessories",
    "Desk mats, lighting, or cable gear",
    "Tabletop games and small collectibles",
    "Snacks or drinkware for long sessions",
  ],
  "card-collector": [
    "Sealed booster or collector card packs",
    "Sleeves, deck boxes, or binder pages",
    "Display stands and storage cases",
    "Tabletop counters, mats, or accessories",
  ],
};

export function getTypicalCategories(box: BoxTemplate): string[] {
  return SLUG_CATEGORIES[box.slug] ?? LINE_CATEGORIES[box.line];
}
