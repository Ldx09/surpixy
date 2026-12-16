import { SurpixyMark } from "@/components/marketing/surpixy-mark";

export default function HomePage() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center bg-porcelain px-5 py-16 text-center text-ink">
      <div className="flex flex-col items-center gap-4 p-9">
        <SurpixyMark size={36} />
        <p className="text-lead text-slate">Orders open February 1.</p>
      </div>
    </main>
  );
}
