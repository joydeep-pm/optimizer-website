# Card Optimizer by Aash Labs

The website compares a browser-local wallet with no fixed card count. Search the catalogue or add a custom card. The optional sample uses temporary rules and keeps the saved wallet separate.

Run npm ci and npm run dev for local development. Use npm run build to create the Vite production bundle.

## Data and limitations

The embedded catalogue is a snapshot of Credit-Card-Co-Pilot/assets/data/cards.json. It includes 247 entries, 73 with estimated general reward rates. No live issuer or merchant offer feed is connected. The site uses its own browser calculation and does not sync with the mobile app.

Online and in-store purchases default to the base rate. UPI and portal transactions require explicit rates. Each channel can have its own override, remaining cap, fee and exclusion. The top three eligible cards are ranked by net value. The milestone panel projects a single qualifying purchase against a manually entered target. It does not record a transaction.

Beta registration is unavailable.
