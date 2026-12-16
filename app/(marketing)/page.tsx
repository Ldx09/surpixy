export default function HomePage() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center bg-porcelain px-5 text-center text-ink">
      <div className="flex flex-col items-center gap-4 p-9">
        <div className="flex items-center gap-3">
          <svg
            viewBox="0 0 36 36"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="h-9 w-9 shrink-0 text-harbor"
            aria-hidden="true"
          >
            <path
              d="M18,2 C20,8 28,14 34,18 C28,22 20,28 18,34 C16,28 8,22 2,18 C8,14 16,8 18,2Z"
              fill="currentColor"
            />
            <circle cx="18" cy="18" r="3.2" fill="var(--spark-dot)" />
          </svg>
          <span className="text-[24px] font-semibold tracking-[0.06em] text-ink">
            SURPIXY
          </span>
        </div>
        <p className="text-lead text-slate">Orders open February 1.</p>
      </div>
    </main>
  );
}
