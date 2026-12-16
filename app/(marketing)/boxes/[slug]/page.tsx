import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ChevronDown } from "lucide-react";
import { GuaranteeBadge } from "@/components/marketing/guarantee-badge";
import { SurpixyMark } from "@/components/marketing/surpixy-mark";
import {
  getActiveBoxBySlug,
  getTypicalCategories,
  LINE_META,
} from "@/lib/catalogue";
import { formatCents, formatValueRange } from "@/lib/money";

export const revalidate = 60;

interface BoxDetailPageProps {
  params: Promise<{ slug: string }>;
}

const BOX_FAQ = [
  {
    q: "How are retail values set?",
    a: "We use the manufacturer's standard retail price or the common everyday price — never an inflated listing or highest number found online.",
  },
  {
    q: "What if my box comes in under 85%?",
    a: "Tell us within 14 days of delivery with your order number and we will make up the difference or refund the order.",
  },
  {
    q: "When do orders open and ship?",
    a: "Orders open February 1, 2027. Boxes are packed in 2 business days and arrive in 3 to 5 days within the US.",
  },
  {
    q: "Can I see what is inside before opening?",
    a: "Contents vary from box to box, so we never list specific brands ahead of time. Every box arrives with a printed value receipt showing each item and its retail price.",
  },
] as const;

export async function generateMetadata({
  params,
}: BoxDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const box = await getActiveBoxBySlug(slug);

  if (!box) {
    return {
      title: "Box not found — Surpixy",
      description: "This mystery box is not currently available.",
    };
  }

  return {
    title: `${box.name} — Surpixy`,
    description:
      box.description ??
      box.tagline ??
      "Mystery box with at least 85% of its price in real retail value.",
  };
}

export default async function BoxDetailPage({ params }: BoxDetailPageProps) {
  const { slug } = await params;
  const box = await getActiveBoxBySlug(slug);

  if (!box) {
    notFound();
  }

  const ratio = Number(box.min_value_ratio);
  const valueRange = formatValueRange(box.price_cents, ratio);
  const categories = getTypicalCategories(box);
  const lineTitle = LINE_META[box.line].title;

  return (
    <main className="flex-1 bg-porcelain text-ink">
      <div className="mx-auto max-w-[1280px] px-5 pt-8 pb-24 md:px-8 lg:px-12 lg:pt-12">
        <div className="mb-8">
          <Link
            href="/boxes"
            className="inline-flex min-h-[44px] items-center gap-2 text-small text-harbor hover:underline"
          >
            <ArrowLeft className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
            <span>All boxes</span>
          </Link>
        </div>

        <section className="grid gap-10 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-6">
            <div
              className="flex aspect-[4/5] w-full items-center justify-center overflow-hidden rounded-[24px] bg-mist"
              style={{ ["--spark-dot" as string]: "var(--mist)" }}
            >
              <SurpixyMark size={56} showWordmark={false} />
            </div>
          </div>

          <div className="flex flex-col justify-center space-y-6 lg:col-span-6">
            <div className="space-y-3">
              <p className="text-label text-slate">{lineTitle}</p>
              <h1 className="text-h1 text-ink">{box.name}</h1>
              <p className="text-h2 font-semibold tabular-nums text-ink">
                {formatCents(box.price_cents)}
              </p>
              {box.description ? (
                <p className="text-lead text-slate">{box.description}</p>
              ) : null}
            </div>

            <div>
              <GuaranteeBadge />
            </div>

            <div className="rounded-[16px] border border-hairline bg-white p-6">
              <h2 className="mb-4 text-h3 text-ink">What to expect</h2>
              <dl className="grid grid-cols-2 gap-4">
                <div>
                  <dt className="text-label text-slate">Items inside</dt>
                  <dd className="mt-1 text-lead font-semibold tabular-nums text-ink">
                    {box.target_item_count} items
                  </dd>
                </div>
                <div>
                  <dt className="text-label text-slate">Retail value</dt>
                  <dd className="mt-1 text-lead font-semibold tabular-nums text-sage-ink">
                    {valueRange}
                  </dd>
                </div>
              </dl>
              <p className="mt-4 border-t border-hairline pt-4 text-small text-slate">
                Packed by hand with a printed value receipt itemizing every product.
              </p>
            </div>

            <div className="pt-2">
              <button
                type="button"
                disabled
                aria-disabled="true"
                className="inline-flex h-[52px] w-full cursor-not-allowed items-center justify-center rounded-[999px] bg-harbor px-6 text-[16px] font-medium text-primary-foreground opacity-60 sm:w-auto"
              >
                Orders open February 1
              </button>
            </div>
          </div>
        </section>

        <section className="mt-20 grid gap-12 border-t border-hairline pt-16 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-5">
            <h2 className="text-h2 text-ink">What&apos;s usually inside</h2>
            <p className="text-body text-slate">
              Contents vary so every box feels like a real surprise. Typical
              categories include:
            </p>
            <ul className="space-y-3 pt-2">
              {categories.map((category) => (
                <li
                  key={category}
                  className="flex items-start gap-3 text-body text-ink"
                >
                  <span
                    className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-harbor"
                    aria-hidden="true"
                  />
                  <span>{category}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-4 lg:col-span-7">
            <h2 className="text-h2 text-ink">Frequently asked</h2>
            <div className="divide-y divide-hairline border-y border-hairline">
              {BOX_FAQ.map((item) => (
                <details key={item.q} className="group py-4">
                  <summary className="flex min-h-[44px] cursor-pointer list-none items-center justify-between gap-4 text-h3 text-ink [&::-webkit-details-marker]:hidden">
                    <span>{item.q}</span>
                    <ChevronDown
                      className="h-5 w-5 shrink-0 text-slate transition-transform duration-150 group-open:rotate-180"
                      strokeWidth={1.5}
                      aria-hidden="true"
                    />
                  </summary>
                  <p className="pt-2 pr-8 text-body text-slate">{item.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
