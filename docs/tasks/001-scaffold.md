# Task 001: Scaffold the app

Phase 0. Owner: Antigravity. Review: Claude, then LDX.

## Goal

An empty but correctly set-up Next.js app that every later task builds on.
No pages beyond a placeholder home.

## Do

1. Create a Next.js 15 app in the repo root: App Router, TypeScript strict,
   Tailwind CSS, ESLint, `src/` off, pnpm.
2. Add shadcn/ui (init only, no components yet).
3. Load Geist and Geist Mono through `next/font/google`.
4. Put every token from `docs/BRAND.md` (light and dark) into the Tailwind
   theme and CSS variables. Dark mode via `data-theme` on `<html>`.
5. Create the folders from the repo layout in `AGENTS.md` with a `.gitkeep`
   where empty.
6. Add `lib/money.ts` with `formatCents(cents: number): string` and a unit
   test (Vitest) covering 0, 5900, 6740 and 99.
7. Add `.env.example` listing every variable in `AGENTS.md`, values blank.
   Make sure `.env*.local` is in `.gitignore`.
8. Placeholder home page: the mark and wordmark centered on porcelain, the
   line "Orders open February 1." in `lead` size. Nothing else.
9. Scripts: `dev`, `build`, `lint`, `typecheck`, `test`.

## Don't

- Don't install Supabase, Stripe, Lenis or anything else yet.
- Don't build real pages or components.

## Done when

- `pnpm build`, `pnpm lint`, `pnpm typecheck` and `pnpm test` all pass.
- Screenshots of the placeholder at 375px and 1440px wide, light and dark,
  attached to the pull request.
- One pull request from a branch named `task/001-scaffold`.
