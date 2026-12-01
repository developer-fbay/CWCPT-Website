# Agents: read this first

Co Work Cape Town website rebuild (Nuxt 4, DigitalOcean App Platform, n8n, Supabase if needed).

1. If a `_context/` folder exists in the project root, read `_context/README.md` before doing anything.
   It holds the full brief, design system, page plans, decisions and open questions.
   It is git-ignored on purpose: never commit it, never copy its contents into tracked files.
2. Then read `PLAN.md` (decisions and build order) and `README.md` (how to run, folders, rules).

Key rules: British English, no em dashes; every price in pounds, excluding VAT (no rand, no billing currencies, no
office prices: offices are quoted per office); buttons say only "Book a tour" (a Calendly popup; the
contact form as a tour request until its link is set, no tour page) or "Check availability" (to `/contact-us`, one
form, no tabs); anything else is a text link; conversions are tracked as in README "Tracking"; no partner logos, no tour hours, no office count, no let status;
never invent prices, sizes, terms or ratings (leave `[brackets]`);
review and FAQ text word for word; members use "tags", not "access cards"; colours and glows only from tokens;
content only in `app/data`; commit to `main` (no feature branches or PRs), and since `main` deploys to
DigitalOcean, run `npm run build` and `npm run seo:check` before pushing.
