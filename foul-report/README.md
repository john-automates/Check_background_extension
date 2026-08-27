# Foul Card

Digital high school football foul report. Built to replace the paper PDF/game card: checkboxes for the fields officials actually mark, and live rules that react to what is typed.

Codes match the **Foul Codes-2023** sheet (OH/DH, FST, UNS-LANGUAGE, SIDE-WARNING, RGH-PASS, and the rest). Crew is 6 or 7 officials (R U H L B F, plus D on a 7-man crew). **FR** is the sideline reporter filling out the card.

This app lives in `foul-report/` so the existing Chrome extension in the repo root is unchanged.

## Hosting: Vercel Hobby — free

Keep this on **Vercel Hobby**. Cost is $0 for this app:

- No database. Cards live in the phone’s browser until you export/print.
- No login server.
- Hobby includes HTTPS and a `*.vercel.app` URL.

You do not need AWS for this. AWS starts charging when you turn on always-on compute, a database, or file storage. Stay on Vercel until you want shared cloud sync for a whole association.

Deploy: import the GitHub repo, set **Root Directory** to `foul-report`, deploy. No environment variables.

## How the smart fields work

Typing is mapped through the 2023 card in `src/lib/fouls.ts`:

- `hold` + offense → OH; `hold` + defense → DH
- `PI` + Defense → DPI; `PI` + Offense → OPI
- `offsides` → ENC
- Sideline: SIDE-WARNING → SIDE-INFTC 5 YDS → SIDE-INFTC 15 YDS
- Second UNS on the same player/coach → DQ, narrative required
- `target` → BTH (blow to the head / targeting)
- `RGH-PASS` → 15 yards + automatic first down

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
