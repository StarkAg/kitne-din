# Sahi Recharge

Made by [StarkAg](https://github.com/StarkAg).

Jio or Airtel, who is cheaper? Every prepaid recharge in India, compared by how long it lasts. Hindi first, English at `/en`.

- Next.js site, plan data in Convex. `convex/crons.ts` reads jio.com and airtel.in once a week.
- What Airtel plans give is kept by hand in `convex/airtel.ts`; only its prices are read automatically.
- Open API: `/api/plans` has every pack, with filters (`?operator=jio&group=roaming&max_price=500&sort=cost`). The code is in `lib/api.ts`.
- Plan finder: `/find-my-plan` asks 3 to 5 questions and picks the cheapest plan that fits, plus others to choose from. The rules are in `lib/match.ts`.
- Needs `CONVEX_URL` and `SITE_URL`, both when building and when running.

```bash
npm run build && npm start
npx convex deploy
PLAYWRIGHT=playwright-core node scripts/check.mjs http://localhost:3000 shots
railway up
```
