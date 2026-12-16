import { Check } from "lucide-react";

export function GuaranteeBadge() {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-[999px] bg-sage px-3 py-1 text-label text-sage-ink">
      <Check className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} aria-hidden="true" />
      <span>85%+ of your price in retail value</span>
    </span>
  );
}
