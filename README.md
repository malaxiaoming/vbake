# VBake.KL website

Marketing and ordering site for [VBake.KL](https://www.vbakekl.com), a home bakery in Sri Petaling, Kuala Lumpur.
Customers browse cakes, build an order (cake, flavour, size, delivery date) and send it to the bakery as a
pre-filled WhatsApp message. There is no backend or database; Vercel deploys `master` automatically. Work branches named `claude/...`
are not built by Vercel (`vercel.json`), to stay within the Hobby plan's daily deployment limit.

Built with Next.js (App Router), React and Tailwind CSS.

## Running locally

```bash
npm install
npm run dev
```

Open http://localhost:3000. Before opening a pull request, run the same checks as CI:

```bash
npm run lint
npm run build
npm run test:e2e   # Playwright; first time: npx playwright install chromium
```

The end-to-end tests in `tests/e2e/` start the production build and check every page, the order flow
(flavour rules, prices, delivery date, the WhatsApp message) and the contact form. GitHub Actions
(`.github/workflows/ci.yml`) runs them on every pull request.

## Where things live

| What | Where |
| --- | --- |
| Cakes, sizes and prices | `src/data/cakes.js` (`fixedFlavor` locks a cake to one flavour) |
| Flavours and top-up prices | `src/data/flavors.js` |
| Add-ons (section currently switched off) | `src/data/addons.js`, `SHOW_ADDONS` in `src/app/order/order-form.js` |
| Homepage banners | `src/data/events.js` and `public/images/promotions/` |
| Fully booked, holiday and limited-slot delivery dates | The bakery's published Google Sheet (Date, Reason); link in `src/lib/blocked-dates.js` |
| Phone, email, hours, SSM number | `src/data/contact.js` |
| Site address for sitemap and share previews | `src/lib/site.js` |
| Order totals and the WhatsApp message | `src/lib/order.js`, form pieces in `src/components/order/` |
| Brand colours and fonts | `src/app/globals.css` (`@theme`), `src/app/layout.js` |

## Pages

- `/`: homepage
- `/cakes` and `/cakes/[id]`: catalogue and one page per cake
- `/order`: order form; `?cakeId=<id>` preselects a cake. Place Order opens WhatsApp with the order details.
- `/contact`: contact details and a WhatsApp message form
- `/cake-builder`: experimental "build your cake" page (hidden: not linked, not in the sitemap, `noindex`).
  Pick one or two tiers, a sponge and filling per tier (iPod-style Cover Flow pickers) with a hand-drawn SVG
  preview, then a delivery date and details; options and prices are in `src/data/cake-builder.js`.

Old `/promotions`, `/gifts`, `/flowers` and `/catering` links redirect to `/cakes` (see `next.config.mjs`).

## Facebook Pixel

The Pixel loads from `src/components/FacebookPixel.js` when `NEXT_PUBLIC_FACEBOOK_PIXEL_ID` is set in Vercel.
The cakes catalogue and order page send `ViewContent` events, and Place Order sends `InitiateCheckout`.
