# Northstar — Full-stack e-commerce starter

A responsive Next.js 15 + TypeScript + MongoDB storefront with account registration/login, MongoDB-persisted carts, quantity controls, Buy Now, demo checkout, inventory decrement, order confirmation and order history.

## Requirements
- Node.js 20 or newer (Node 22 is fine)
- MongoDB Atlas or MongoDB replica set
- npm

## 1. Install and configure

```bash
npm install
```

Copy `.env.example` to `.env.local` in the project root. Fill in:

```env
MONGODB_URI=mongodb+srv://USERNAME:PASSWORD@YOUR_CLUSTER.mongodb.net/shopstack?retryWrites=true&w=majority
JWT_SECRET=PASTE_A_RANDOM_SECRET_HERE
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

Generate a secure JWT secret in PowerShell or terminal:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Use a MongoDB **Database User** username/password, not your Atlas website login. If the database password contains reserved URI characters (`@`, `#`, `/`, `?`, `:`), URL-encode the password. In Atlas, add your current public IP under **Security → Network Access**. Do not leave `0.0.0.0/0` enabled for a public deployment.

The seed script loads `.env.local` first and `.env` second, so either filename works. Do not commit either file.

## 2. Seed products and start

```bash
npx tsx scripts/seed.ts
npm run dev
```

Open http://localhost:3000. The seed script is safe to rerun: it updates the demo products by slug instead of creating duplicates.

## Features included

- Responsive home page, collection search and category filters
- Product detail pages with Add to Bag and Buy Now
- Register and sign in with bcrypt password hashing and HTTP-only signed session cookie
- Header checks the current session and displays the user's account menu when signed in
- Cart stored in MongoDB (Redis is **not required** for cart persistence)
- Increase/decrease quantity and remove cart items
- Checkout from cart or Buy Now for a single product
- Server-side stock validation and decrement
- Order confirmation, order history, and private order detail page
- Optional Upstash Redis for distributed rate limiting (without Redis, basic app functionality still works)

## Routes

| Route | Purpose |
|---|---|
| `/` | Storefront, search and categories |
| `/products/[slug]` | Product details, Add to Bag, Buy Now |
| `/login` | Sign in / create account |
| `/account` | Account profile and links |
| `/cart` | Persistent cart and quantity controls |
| `/checkout` | Shipping form and demo order placement |
| `/orders` | Signed-in user's order history |
| `/orders/[id]` | Private order confirmation/details |

## Important checkout note

Checkout is intentionally a **demo flow**. It does not collect card details or charge money. It creates a pending order and decrements stock inside a MongoDB transaction. MongoDB transactions require a replica set; MongoDB Atlas clusters support this. Before accepting real orders, integrate a payment provider such as Razorpay or Stripe, verify payment webhooks on the server, add shipping/tax rules, email notifications, refunds and operational monitoring.

## Deploying to Vercel

1. Push the project to GitHub (never commit `.env`, `.env.local`, or secrets).
2. Import the repository into Vercel.
3. Add `MONGODB_URI`, `JWT_SECRET`, and `NEXT_PUBLIC_APP_URL` in Vercel Project Settings → Environment Variables.
4. Add the Vercel deployment's outbound access strategy to MongoDB Atlas. For production, use a suitable fixed-egress solution or managed networking; do not use an unrestricted IP list as a permanent shortcut.
5. Deploy. Run the seed command locally against the intended database only when you want to insert/update demo products.

## Scalability notes

This is a clean portfolio starter, not a tested promise of 10,000 concurrent users. The Next.js application is stateless across instances; MongoDB is the source of truth and connection pooling is enabled. Before making capacity claims, run k6/Artillery load tests, measure p95/p99 latency, tune pool sizes and indexes, add a CDN, structured logs, monitoring, queues for side effects, and abuse/CSRF protections. Optional Redis rate limiting can be enabled with `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN`.
