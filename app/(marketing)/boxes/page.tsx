import type { Metadata } from "next";
import Link from "next/link";
import { GuaranteeBadge } from "@/components/marketing/guarantee-badge";
import { SurpixyMark } from "@/components/marketing/surpixy-mark";
import { getActiveBoxes, LINE_META, LINE_ORDER } from "@/lib/catalogue";
import { formatCents } from "@/lib/money";

export const revalidate = 60;

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: "Boxes — Surpixy",
    description:
      "Browse personalized, ready-to-ship, and collector mystery boxes. Every box carries at least 85% of its price in real retail value.",
  };
}

export default async function BoxesPage() {
  const boxes = await getActiveBoxes();

  const grouped = LINE_ORDER.map((line) => ({
    line,
    ...LINE_META[line],
    items: boxes.filter((box) => box.line === line),
  })).filter((group) => group.items.length > 0);

  return (
    <main className="flex-1 bg-porcelain text-ink">
      <section className="mx-auto max-w-[1280px] px-5 pt-16 pb-12 md:px-8 lg:px-12 lg:pt-24">
        <div className="max-w-2xl space-y-4">
          <h1 className="text-h1 text-ink">Choose your box</h1>
          <p className="text-lead text-slate">
            Every box carries at least 85% of what you pay in real retail value,
            itemized on the receipt inside.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-[1280px] space-y-16 px-5 pb-24 md:px-8 lg:px-12">
        {grouped.map((group) => (
          <section
            key={group.line}
            id={group.line}
            aria-labelledby={`heading-${group.line}`}
            className="scroll-mt-24 space-y-8"
          >
            <div className="space-y-2 border-b border-hairline pb-4">
              <h2 id={`heading-${group.line}`} className="text-h2 text-ink">
                {group.title}
              </h2>
              <p className="text-body text-slate">{group.summary}</p>
            </div>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {group.items.map((box) => (
                <Link
                  key={box.id}
                  href={`/boxes/${box.slug}`}
                  className="group flex flex-col rounded-[16px] border border-hairline bg-white p-6 transition-colors duration-150 hover:border-harbor"
                >
                  <div
                    className="mb-6 flex aspect-[4/5] w-full items-center justify-center overflow-hidden rounded-[12px] bg-mist"
                    style={{ ["--spark-dot" as string]: "var(--mist)" }}
                  >
                    <SurpixyMark
                      size={44}
                      showWordmark={false}
                      className="transition-transform duration-150 group-hover:scale-105"
                    />
                  </div>

                  <div className="flex flex-1 flex-col justify-between gap-4">
                    <div className="space-y-2">
                      <div className="flex items-baseline justify-between gap-4">
                        <h3 className="text-h3 text-ink group-hover:text-harbor">
                          {box.name}
                        </h3>
                        <span className="shrink-0 text-h3 font-semibold tabular-nums text-ink">
                          {formatCents(box.price_cents)}
                        </span>
                      </div>
                      {box.tagline ? (
                        <p className="text-small text-slate">{box.tagline}</p>
                      ) : null}
                    </div>

                    <div className="pt-2">
                      <GuaranteeBadge />
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        ))}
      </div>
    </main>
  );
}
