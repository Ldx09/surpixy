import Link from "next/link";
import { SurpixyMark } from "./surpixy-mark";

const FOOTER_COLUMNS = [
  {
    heading: "Shop",
    links: [
      { label: "All boxes", href: "/boxes", prefetch: true },
      { label: "Made for you", href: "/boxes#personalized", prefetch: true },
      { label: "Ready to ship", href: "/boxes#themed", prefetch: true },
      { label: "Collector", href: "/boxes#collector", prefetch: true },
    ],
  },
  {
    heading: "Help",
    links: [
      { label: "How it works", href: "/how-it-works", prefetch: false },
      { label: "The guarantee", href: "/guarantee", prefetch: false },
      { label: "FAQ", href: "/faq", prefetch: false },
      { label: "Returns", href: "/legal/refunds", prefetch: false },
    ],
  },
  {
    heading: "Company",
    links: [
      { label: "Terms of service", href: "/legal/terms", prefetch: false },
      { label: "Privacy policy", href: "/legal/privacy", prefetch: false },
      { label: "Refund policy", href: "/legal/refunds", prefetch: false },
    ],
  },
] as const;

export function SiteFooter() {
  return (
    <footer
      className="border-t border-hairline bg-[#0F1B2D] text-[#EEF2F8]"
      style={{ ["--spark-dot" as string]: "#0F1B2D" }}
    >
      <div className="mx-auto max-w-[1280px] px-5 py-16 md:px-8 lg:px-12 lg:py-24">
        <div className="grid gap-12 md:grid-cols-12">
          <div className="space-y-4 md:col-span-4">
            <Link
              href="/"
              aria-label="Surpixy home"
              className="inline-flex min-h-[44px] items-center rounded-[10px]"
            >
              <SurpixyMark size={26} tone="white" />
            </Link>
            <p className="max-w-xs text-small text-[#9AA6B8]">
              Mystery boxes with at least 85% of your price in real retail
              value. Every box ships with an itemized value receipt.
            </p>
            <p className="text-small">
              <a
                href="mailto:hello@surpixy.com"
                className="text-[#EEF2F8] transition-colors duration-150 hover:text-[#7C9BF2] hover:underline"
              >
                hello@surpixy.com
              </a>
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 md:col-span-8">
            {FOOTER_COLUMNS.map((col) => (
              <div key={col.heading} className="space-y-3">
                <h2 className="text-label text-[#9AA6B8]">{col.heading}</h2>
                <ul className="space-y-2">
                  {col.links.map((link) => (
                    <li key={link.label}>
                      <Link
                        href={link.href}
                        prefetch={link.prefetch}
                        className="inline-flex min-h-[44px] items-center text-small text-[#EEF2F8] transition-colors duration-150 hover:text-[#7C9BF2] hover:underline md:min-h-0"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-4 border-t border-[#22304A] pt-8 text-small text-[#9AA6B8] sm:flex-row sm:items-center sm:justify-between">
          <p>Surpixy LLC</p>
          <div className="flex flex-wrap gap-6">
            <Link
              href="/legal/terms"
              prefetch={false}
              className="hover:text-[#EEF2F8] hover:underline"
            >
              Terms
            </Link>
            <Link
              href="/legal/privacy"
              prefetch={false}
              className="hover:text-[#EEF2F8] hover:underline"
            >
              Privacy
            </Link>
            <Link
              href="/legal/refunds"
              prefetch={false}
              className="hover:text-[#EEF2F8] hover:underline"
            >
              Refunds
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
