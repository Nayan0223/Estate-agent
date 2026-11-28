# Estate agent

A site for an independent estate agent, "Mara Lindqvist". The home page opens
on a full-screen hero: a slow Ken Burns crossfade between interior photos, a
large serif name and a featured-home bar. Behind it is a complete site:

- **Homes:** filter by price, bedrooms and area, switch between a grid and an
  illustrated map with price pins. Filters live in the URL, so a reload keeps them.
- **Property pages:** a gallery with a lightbox, key facts, a generated floor
  plan, a mortgage and stamp duty calculator, and a viewing request form.
- **Saved homes and compare:** both are kept in the browser. Compare takes up to
  three homes side by side and marks the best figure in each row.
- **Other pages:** sold homes, About (bio, stats, testimonials), a journal with
  articles, a contact form, a four-step valuation request, a 404 page and a
  live style guide at `/styleguide`.

## Run it

```sh
bun install
bun run dev        # http://localhost:5179 (Vite + the Worker in workerd)
bun run build      # dist/client (assets) + dist/estate_agent/index.js (Worker)
bun run typecheck
```

## Edit it

- **`src/data.ts` holds every string, price, listing and photo.** Start there.
  - `SITE`: name, phone, email, office address and hours.
  - `LISTINGS`: the homes for sale.
  - `SOLD`, `POSTS`, `TESTIMONIALS`, `STATS`, `BIO`: sold homes, journal posts, testimonials, stats and the About page copy.
  - `VALUATION`: the choices in the valuation form.
- **Photos all sit behind one constant, `PHOTOS`, in `src/data.ts`.** The
  placeholders are illustrated SVG interiors and exteriors and a few stock
  photos, all in `public/images/`. To use real listing photos, change each
  entry's `src` (a file in `public/images/` or any URL) and its `alt` text.
  Each listing picks its photos by key, and `HERO_SLIDES` picks the hero slideshow.
- **Pages** are in `src/pages/`. Routes are declared in `src/App.tsx` with
  react-router. Pages fade between each other.
- **The design system** (tokens and components) is documented live at
  [`/styleguide`](http://localhost:5179/styleguide), drawn with the real
  components. The style guide is also linked in the footer.
- **`src/worker/index.ts`** is the Cloudflare Worker. It runs these routes:
  - `POST /api/viewings`, `POST /api/contact` and `POST /api/valuations` check
    their input and return `201` with a reference. They return `422` with
    `fieldErrors` for bad fields and `400` when the body is not JSON.
  - `POST /api/subscribe` takes the footer email signup.
  - `GET /api/listings` returns the homes for sale.
  - `GET /robots.txt` and `GET /sitemap.xml` are generated from `src/data.ts`, so
    a new listing or article appears in the sitemap without editing a file.
  - Every page route (including `/homes/:slug` and `/blog/:slug`) serves the
    built shell with that page's `<title>`, meta description, canonical, Open
    Graph, Twitter and JSON-LD tags written into `<head>`, so crawlers and
    link previews see them without running JavaScript. `src/lib/seo.ts` builds
    the metadata for both the Worker and the client; `src/worker/seo.ts` writes
    it into the HTML. An unknown path answers `404` with `noindex` instead of a
    soft 404.

  - `POST /api/searches` stores a saved search — an email plus the price,
    bedroom and area filters from the homes page — in the `DB` D1 database.
    `GET /api/searches/unsubscribe?token=…` deletes it again.
  - `POST /api/alerts/run` (Bearer `ALERTS_TOKEN`) and the daily cron both mail
    each saved search the homes listed since its last alert.

  The checks live in `src/shared/validation.ts`, which the forms and the Worker
  share. To keep enquiries, connect these routes to your email, CRM or a D1 table.

### Saved searches and alert emails

The homes page has a **Save this search** button: it posts the filters in the
URL to `/api/searches`, which writes one row per email + filter set to the
`saved_searches` table in D1 (created on first use). Each row keeps a
`watermark`, and a home counts as new when its `listed` date is after it. A run
moves the watermark to the newest home it actually emailed — not to the run
date — so a home added later carrying an older `listed` date is still picked
up, and nothing is emailed twice.

`runAlerts()` in `src/worker/searches.ts` matches the listings against every
saved search and sends one email per search listing its new homes, with a
one-click unsubscribe link. It runs on the `0 8 * * *` cron in `wrangler.jsonc`,
and can be triggered by hand:

```sh
curl -X POST -H "Authorization: Bearer $ALERTS_TOKEN" https://<site>/api/alerts/run
```

Secrets and variables (Sites → Secrets in production, `.dev.vars` locally):

| Name | Purpose |
| --- | --- |
| `ALERTS_TOKEN` | Bearer token for `POST /api/alerts/run` |
| `EMAIL_API_KEY` | API key for the transactional email provider |
| `EMAIL_FROM` | Verified sender, e.g. `Mara Lindqvist <hello@maralindqvist.co.uk>` |
| `EMAIL_API_URL` | Optional; defaults to `https://api.resend.com/emails` |
| `PUBLIC_ORIGIN` | Origin used for links in email when the cron triggers the run |

Without `EMAIL_API_KEY` and `EMAIL_FROM`, saving a search still works and the
alert run reports the matches as `pending`; it leaves the watermark alone, so
those homes are emailed once a provider is connected.

### Tokens (`src/styles.css`)

| Group | Tokens |
| --- | --- |
| Colour | `paper` (page), `surface`, `sand`, `line`, `line-strong`, `ink`, `ink-2`, `muted`, `faint` (decoration only), `brass`, `brass-soft`, `success`, `danger`, `scrim` |
| Type | `--font-serif` Cormorant Garamond (display, wordmark), `--font-sans` DM Sans (UI, body); utilities `font-display`, `eyebrow` |
| Radius | `xs` 2px (buttons, inputs), `sm` 4px (photos), `md` 8px (dialogs, trays), `lg` 14px (mobile sheets) |
| Shadow | `card`, `float`, `focus` |
| Motion | `--duration-fast/base/slow/hero/ken-burns`, `--ease-out-soft`, `--ease-in-out-soft`; keyframes `ken-burns`, `fade-up`, `shimmer` |

The site is light only. With `prefers-reduced-motion`, the Ken Burns movement,
the slideshow autoplay, the count-ups and other movement stop; fades remain.

### Components (`src/components/`)

| Group | Components |
| --- | --- |
| Primitives | `Button` / `ButtonLink` (solid, outline, ghost, light, outline-light; sm/md/lg; loading), `IconButton` (default, glass, ink, bare), `TextButton`, `Field` + `Input` / `Select` / `Textarea`, `FormMessage`, `Badge`, `Chip`, `Segmented` |
| Layout | `Nav` (transparent over the hero, solid after scrolling), `Footer`, `PageHeader`, `SectionHeading`, `ArrowLink`, `Reveal`, `EmptyState`, `Toast` |
| Overlays | `Modal` and `useFocusTrap` (Tab is trapped, Esc closes, focus is restored), `Lightbox` |
| Property | `Hero`, `Photo`, `Facts`, `ListingCard` (+ `SaveButton`, `CompareToggle`), `AreaMap`, `FloorPlan`, `MortgageCalculator`, `ViewingForm`, `CompareTray` |
| Content | `Stat`, `Testimonial`, `PostCard`, `SoldCard` / `SoldStrip`, `Stepper`, `ContactForm`, `NewsletterForm` |

## Deploy with Freebuff Sites

`deploy.json` already points at the build output. After `bun run build`, deploy
it with the `sites_deploy` tool (or the Sites API) from this directory.
# Estate-agent
