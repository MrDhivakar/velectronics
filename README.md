# V-ELECTRO
BUILD • CONNECT • INNOVATE. Electronics components store.

## First-time setup (Node 20.19+ or 22.12+)
1. `npm install`
2. Create a free MongoDB Atlas cluster, add a database user, allow your IP address.
3. Copy `server/.env.example` to `server/.env` and fill in every line. Never share or commit this file.
4. `npm run seed` (categories and brands). Add demo products with `npm run seed -- --samples`.
5. `npm run create-admin`, then delete the ADMIN_PASSWORD value from `.env`.

## Develop (two terminals)
    npm run dev:server   # API on :5000
    npm run dev          # site on http://localhost:5173, admin at /admin

## Production (one service serves site and API)
    Build command:  npm install --include=dev && npm run build
    Start command:  npm start
    Environment:    NODE_ENV=production, MONGODB_URI, JWT_SECRET
The server needs HTTPS in production (the login cookie is secure-only).
Run seed and create-admin once from your own computer against the same database.

## Payments (Razorpay)
1. Put TEST keys in `server/.env`, restart, and place a test order.
2. Before live keys: publish contact, terms, privacy, shipping and refund pages, deploy with HTTPS,
   add the webhook (events: payment.captured, order.paid) and set automatic payment capture in the dashboard.
3. Prices are charged as entered, plus SHIPPING_FEE. No separate tax is added.

## Not built yet
Email alerts for new enquiries (check /admin/enquiries), .xlsx upload (save as CSV), newsletter, GST invoices, automatic refunds, image upload (use an https image link).
