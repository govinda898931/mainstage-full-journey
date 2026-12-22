# Swiggy Mainstage prototype

Student concept with invented data. Vite, React and TypeScript. No database, backend, sign-in or network calls.

- Run: `npm install`, then `npm run dev`. Test the rules: `npm test` (Node 22.18 or newer). Build: `npm run build` makes one file, `dist/index.html`.
- Vercel: import the project, keep the Vite preset. No settings or keys needed.
- Colours and fonts: `src/theme.css`. Name and logo: `src/config.ts`. Rules and fees: `src/logic.ts`. Sample data: `src/data.ts`.
- Images: put a file with one of these names in `src/images` and it replaces the drawing. `encore-night`, `unplugged-sundowner`, `dance-battle`, `hackathon`, `food-carnival`, `comedy-open-mic`, `home-banner`, `club-cover`, `vendor-sound`, `vendor-decor`, `vendor-print`, `crew-biryani` (.jpg, .png or .webp).

## Real and simulated
Works for real in the browser: every tap, deal, approval, fee, balance, QR pass, scan check and report number.
Simulated: bank transfer, sign-in, event-day queue, all Swiggy MCP steps, the check-in reward. The QR check code runs in the browser, so a real product must sign and check passes on a server.

## Where Swiggy MCP plugs in
1. Crew meals: `get_addresses`, `search_restaurants`, `search_menu`, `update_food_cart`, `get_food_cart`, `place_food_order`, `track_food_order`.
2. Supplies (Instamart): `get_addresses`, `search_products`, `update_cart`, `get_cart`, `checkout`.
3. Date clash check (Scenes): `discover_events`.

## See also
The five separate view projects (student, club, sponsor, vendor, operations) go deeper into each user.
