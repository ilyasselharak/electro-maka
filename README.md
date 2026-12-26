# Electro Maka

Online store for home appliances in Morocco, in Arabic (`/`) and French (`/fr`). The idea of the
site is "Voir dedans / شوف من الداخل": exploded 3D drawings show what is inside an appliance.

Next.js 16 (App Router, Cache Components), React 19, Tailwind CSS 4, three.js, Convex (database
and backend), Better Auth.

## Start on this computer

```bash
npm install
npx convex dev                       # first terminal: local or own Convex deployment
npx convex env set BETTER_AUTH_SECRET "$(openssl rand -base64 32)"
npx convex env set SITE_URL http://localhost:3300
echo 'NEXT_PUBLIC_SITE_URL=http://localhost:3300' >> .env.local
npm run import                       # categories, brands, products, settings, guides
npm run dev -- -p 3300               # http://localhost:3300 (Arabic), /fr (French)
```

First administrator: create an account at `/fr/connexion`, then
`npx convex run users:promote '{"email":"you@example.ma","role":"admin"}'`.
Roles: `admin`, `manager`, `editor`, `customer`.

Limits against abuse: 10 sign-in attempts per e-mail per 15 minutes (unlock one account with
`npx convex run --component betterAuth users:clearSignIn '{"email":"you@example.ma"}'`), 60 orders per
10 minutes for the whole shop (`MAX_ORDERS_PER_10_MIN` in `convex/orders.ts`), 10 units per article.
The Content-Security-Policy is in `next.config.ts`: a new external tag must be added there.

`npm run import` can be run again at any time: it adds what is missing and never overwrites what was
edited in Admin.

## To fill in before opening the shop

Nothing below is known yet, so the site hides it or marks it "à confirmer":

- Admin → Paramètres: WhatsApp, phone, e-mail, address, analytics IDs.
- Admin → Livraison: fee and delay of every city, then the "frais vérifiés" switch in Paramètres.
  Until both are done, orders are taken without a delivery fee and the customer is told that it will
  be confirmed by phone. The agreed fee is then typed on the order.
- Admin → Inventaire: real stock (imported values are placeholders).
- `NEXT_PUBLIC_SITE_URL` and Convex `SITE_URL`: the real domain.

## Where things are

```
src/app/[lang]/           storefront (Arabic is rewritten to /ar by src/proxy.ts)
src/app/admin/            back office, every call is authorised again by Convex
src/components/atelier/   exploded drawings: kit (shapes), models, engine (three.js), hero, figure
src/lib/atelier/          texts of every part and the scroll timeline (pure, tested)
src/data/catalog/         product, category, brand and guide data read by the importer
src/data/store-defaults.ts  first-run settings, cities, home sections
src/server/               cached reads, SEO metadata
convex/                   schema, public queries, orders, admin API, importer
```

**Drawings.** Geometry is written in code; no model or texture is downloaded. The server sends a
poster and all the texts; three.js loads once the page is idle and the drawing is near the screen,
stops when it leaves the screen, and is not loaded with reduced motion, data saver, weak devices or
without WebGL. After changing a model: `npm run dev -- -p 3300`, then `npm run render:posters`.

**Prices and stock** are always recomputed by Convex at checkout. An old price shows only if it is
higher than the current one.

**Orders in the Electro Darna admin.** With `ELECTRODARNA_ORDERS_URL` and `ELECTRODARNA_ORDERS_KEY` set in
the Convex environment (not Vercel), every new order is also sent there (`convex/darnaOrders.ts`). Without
them nothing is sent. Orders missed before: `npx convex run darnaOrders:resend '{"since":<time in ms>}'`.

**SEO.** Self canonicals, `ar-MA` / `fr-MA` / `x-default`, sitemap with images, Product, ItemList,
BreadcrumbList, Organization and Article JSON-LD from real data only, Merchant feed at
`/feeds/google-merchant.xml`. Texts can be overridden in Admin → SEO.

## Checks

`npm run typecheck`, `npm run lint`, `npm test`, `npm run build`.
