# Foul Card

Digital high school football foul report. Built to replace the paper PDF/game card: checkboxes for the fields officials actually mark, and live rules that react to what is typed.

This app lives in `foul-report/` so the existing Chrome extension in the repo root is unchanged.

## Hosting recommendation: Vercel, not AWS (for v1)

Use **Vercel**.

| | Vercel | AWS |
| --- | --- | --- |
| Fit | Next.js form app with almost no backend | Overkill until you need association-wide login, file archives, or UHSAA integration |
| Cost | Hobby tier is enough for a crew or chapter | Always-on boxes, IAM, and networking before you have users |
| Deploy | Connect the GitHub repo, set Root Directory to `foul-report` | Amplify can work, but ECS/Lambda/S3 is more moving parts than this problem needs |
| Sideline use | HTTPS + phone browser, local storage | Same, after more setup |

**Move to AWS later** if you outgrow this: multi-association accounts, S3 archives of PDFs, Cognito/SSO, or a required state-association network. The data model in `src/lib/types.ts` is host-agnostic.

Cards are stored in the browser (`localStorage`) so a weak stadium signal does not wipe the half. Export JSON/CSV or Print → Save PDF when you need to hand the referee a copy.

## How the smart fields work

Typing is mapped through NFHS codes in `src/lib/fouls.ts` and rules in `src/lib/resolve.ts`:

- `hold` / `HLD` → Holding, 10 yards, live ball
- `offsides` → Encroachment (NFHS term)
- `PI` + Defense → DPI; `PI` + Offense → OPI
- Sideline fouls escalate: warning → 5 yards → 15 yards per team
- Second USC on the same player/coach → `USC-DQ`, narrative required, coaches-informed checkbox required
- Targeting / fighting / contacting an official → DQ extras appear
- Illegal forward pass by Team A → loss of down
- RTP / RTK / RTH / RTS → automatic first down

Invalid jersey numbers (not 1–99) and clock values (`M:SS`) block save.

## Local development

```bash
cd foul-report
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

```bash
npm test
npm run lint
npm run build
```

## Deploy on Vercel

1. Push this branch and open the repo on [vercel.com](https://vercel.com).
2. Import the GitHub project.
3. Set **Root Directory** to `foul-report`.
4. Deploy. No environment variables are required for v1.

## Product plan (what shipped vs next)

Shipped:

1. Game setup (teams, level, site, crew)
2. Live foul log with type-sensitive fields
3. USC / sideline / DQ warnings
4. Printable referee sheet + CSV/JSON export
5. Sample Lincoln vs Westfield card

Next, if you want them:

1. Optional cloud sync (so the referee and the wing share one card)
2. UHSAA ejection-report handoff
3. Installable PWA / offline service worker
4. Crew defaults per association
