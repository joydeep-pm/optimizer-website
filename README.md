# Card Co-Pilot by Aash Labs

The website at aashlabs.in. Its story: a trip you want, reached with points from what you already spend.

Run `npm ci` and `npm run dev` for local development. `npm run build` creates the production bundle.

## The page, in order

| Part | What it says | Files |
|---|---|---|
| Trips | The dream, how far away it is, and the month you get there | `src/story.js`, `src/story.css`, `public/app` |
| Cards | Every payment moves you closer, on the right card. Live 3D | `src/hero.js`, `src/metal3d.js`, `public/engrave` |
| On the way | Six questions the app answers | `src/answers.js`, `src/story.js` |
| Your cards | The working wallet: add cards, compare, milestones | `src/wallet.js`, `src/wallet.css`, `src/catalog.js` |

`src/site.css` holds the base styles and `src/cards.js` the card colours. The type is Satoshi, as in the app.

The scroll film borrows its structure from MotionSites' Mossline (fly in, land where the information is). The pictures are the app's own Blender renders. `tools/cards/render.sh` renders the card faces. Cards are our own designs: no bank logos or real card art.

The 3D loads only when its section is near. Without WebGL a still card shows instead. With reduced motion on, nothing moves by itself.

## Figures

The examples in `src/hero.js` and `src/answers.js` came from the app's own code on 30 December 2026, except the perk and statement answers, which are illustrations. Balances and prices are made up. Run that code again before changing a number.

The card list is a snapshot of the app's `assets/data/cards.json`: 247 entries. 146 have a base rate, taken on 30 December 2026 from the app's rules, which are read from bank documents. The rest ask the visitor for a rate.

The browser calculation is separate from the app and does not sync with it. Sign-ups are not open.
