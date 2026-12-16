import { cn } from "@/lib/utils";

interface SurpixyMarkProps {
  size?: number;
  tone?: "harbor" | "white";
  showWordmark?: boolean;
  className?: string;
}

export function SurpixyMark({
  size = 28,
  tone = "harbor",
  showWordmark = true,
  className,
}: SurpixyMarkProps) {
  const showDot = size >= 20;

  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={cn(
          "shrink-0",
          tone === "white" ? "text-[#FFFFFF]" : "text-harbor"
        )}
        aria-hidden="true"
      >
        <path
          d="M18,2 C20,8 28,14 34,18 C28,22 20,28 18,34 C16,28 8,22 2,18 C8,14 16,8 18,2Z"
          fill="currentColor"
        />
        {showDot ? (
          <circle cx="18" cy="18" r="3.2" fill="var(--spark-dot)" />
        ) : null}
      </svg>
      {showWordmark ? (
        <span
          className={cn(
            "font-semibold tracking-[0.06em]",
            size >= 34 ? "text-[24px]" : "text-[18px]",
            tone === "white" ? "text-[#FFFFFF]" : "text-ink"
          )}
        >
          SURPIXY
        </span>
      ) : null}
    </span>
  );
}
