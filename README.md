# Card Co-Pilot by Aash Labs

The website at aashlabs.in. It shows what the Card Co-Pilot app does, and lets a visitor compare their own cards in the browser.

Run `npm ci` and `npm run dev` for local development. `npm run build` creates the production bundle.

## Parts

| Part | Files |
|---|---|
| Trips film, driven by scroll | `src/story.js`, `src/story.css`, `public/app` |
| Questions the app answers | `src/answers.js`, `src/story.js` |
| Wallet, compare, milestones | `src/main.jsx`, `src/index.css` |

The pictures in `public/app` are the app's own Blender renders, from `assets/3d` in Credit-Card-Co-Pilot. With reduced motion on, the film is one still scene.

The cards are the app's own metal designs, one colour for each card or bank, in `src/cards.js`. No bank logos or real card art. `tools/cards/render.sh` renders them, and `tools/podium.py` and `tools/housing.py` render the stands and the tray.

## Figures

The examples in `src/answers.js` came from the app's own code on 30 December 2026, using made-up balances and prices. Run that code again before changing a number.

The card list is a snapshot of the app's `assets/data/cards.json`: 247 entries. 146 have a base rate, taken on 30 December 2026 from the app's rules, which are read from bank documents. The rest ask the visitor for a rate. Points use the rupee value the bank gives against the bill, so travel redemptions may be worth more. A card whose rate differs online and in store has no base rate here.

The browser calculation is separate from the app and does not sync with it. Sign-ups are not open.

## Sign-ups

Until both settings below exist, the page hides the form and says sign-ups open soon.

The form at the foot of the page posts to `api/join.js`, which emails each sign-up through Resend. It needs two environment variables in Vercel: `RESEND_API_KEY`, and `JOIN_TO` for the address that gets them. Resend's test sender only delivers to the address the Resend account was opened with, so `JOIN_TO` must be that one until a domain is verified.
