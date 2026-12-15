# Seawall Repair Pros

Directory site for seawall repair and related marine construction companies. Built from the [Blazefit/directory-template](https://github.com/Blazefit/directory-template) (Eleventy + `site.config.json` + `listings.json`).

**Live:** https://seawallrepairpros.com

GitHub Pages project URL (legacy path): https://blazefit.github.io/seawallrepairpros/

## Quick Start

```bash
npm install
npm run build
npm run serve
```

Build output is in `_site/`.

## Configuration

Edit `site.config.json`:

| Field | Purpose |
| --- | --- |
| `siteName` / `brand` / `serviceName` / `servicePlural` | Brand name, two-tone logo text and copy |
| `niche` / `serviceTypes` | Niche label used in titles and the get-featured form |
| `primaryService` | Service counted in state and city intros ("3 of 5 list seawall repair") |
| `services` | Display names in order. `match` is the lowercase value in `listings.json`; `art` (1–6) picks the illustration on the home page; `footer: true` adds a footer link |
| `licenseLookups` | Per-state license search link shown in the hiring checklist and on profiles |
| `stateLicenseData` | Optional URL fragment for counting listings whose license links to state records |
| `copy` | All niche text: hero, search, headings (`{state}`, `{st}`, `{city}` placeholders), city group headings, checklist, profile questions, home sales banner, get-featured offer (`sales*`), preview card text (`previewName`, `previewInitials`, `previewIntro`, `previewNote`), advertising benefits (`advertiseBenefits`), the steps after a pricing request (`pricingSteps`), state-page contractor block (`stateOwner*`) and FAQ (`featuredFaq`), footer `disclosure` (`{site}` placeholder) |
| `sources` | Maps each listing `source` value to a public `label` (and optional `url`) for the sources list on the home and About pages and the Source row on profiles |
| `domain` + `basePath` | Canonical URL, sitemap, robots, form thank-you redirects |
| `contactEmail` | Address shown on forms, the footer and correction links |
| `forms` | Web3Forms `endpoint`, public `accessKey`, `fromName` and email `subjects` for the featured, claim and new-listing forms |
| `colors` | Overrides for the CSS variables in `src/css/style.css` (`ink`, `action`, `highlight`, `tint`, ...) |
| `isDemo` | When `true`, shows the demo banner (keep `false` for this site) |

### Reusing the design on a sister site

The layouts, partials (`src/_includes/`), `src/css/style.css` and `src/js/` are niche-neutral. To port them to another directory built from the same template:

1. Copy `src/` (except `src/pages/<state>/` and `src/pages/listing/`, which the build generates), `build.js` and `.eleventy.js`.
2. In `site.config.json`, set `brand`, `services`, `primaryService`, `licenseLookups`, `copy` and `colors`.
3. Replace the artwork in `src/assets/` keeping the file names (`mark.svg`, `shore.webp`, `shore-sm.webp`, `contours.svg` and six service SVGs), or point the `--logo`, `--cover-*`, `--pattern` and `--service-1`…`--service-6` variables at new files. Update `src/favicon.svg`.

Fonts are self-hosted DM Sans (SIL Open Font License, see `src/assets/DM-Sans-LICENSE.txt`). The hero image is an original illustration, not stock photography.

### Custom domain

This site uses the custom domain with root paths:

```json
{
  "domain": "https://seawallrepairpros.com",
  "basePath": ""
}
```

A root `CNAME` file (`seawallrepairpros.com`) is copied into `_site/` on build for GitHub Pages.

To revert to the GitHub Pages project path temporarily:

```json
{
  "domain": "https://blazefit.github.io",
  "basePath": "/seawallrepairpros"
}
```

(and remove or stop publishing `CNAME`).

## Listings

Put real businesses in `listings.json` (JSON array). The build only generates state, city, and listing pages when listings exist.

Each listing should include `services` (comma-separated string), `source`, and `last_verified` so listing pages can show services offered, attribution, and verification date. Optional fields: `license` (e.g. FL DBPR license number) and `license_source_url` (link to the license record).

Optional fields for businesses that provide them (sections stay hidden when empty; never fill them with stand-ins):

| Field | Shown |
| --- | --- |
| `logo` | Image URL, used on featured cards and the profile header |
| `photo` / `photo_alt` | Project photo on featured cards |
| `photos` | Array of `{ "src", "alt" }` for the profile's Project photos section |
| `hours` | Text in Business details |
| `service_areas` | Array of place names under Services | Street `address`, `lat`, and `lng` may be empty for service-area businesses; listing pages show city/state only in that case.

Example shape:

```json
[
  {
    "id": "acme-seawall-repair-cape-coral",
    "name": "Acme Seawall Repair",
    "services": "Seawall repair, Seawall cap repair, Riprap / rock revetment",
    "address": "123 Harbor Ave",
    "city": "Cape Coral",
    "state": "FL",
    "zip": "33904",
    "phone": "(239) 555-0100",
    "website": "https://example.com",
    "description": "Local seawall repair and marine construction.",
    "featured": false,
    "claimed": false,
    "license": "CBC1234567",
    "license_source_url": "https://www.myfloridalicense.com/example",
    "source": "Google Maps",
    "source_url": "",
    "last_verified": "2026-03-01"
  }
]
```

## Forms

The claim dialog (on every profile, also opened by `/listing/<id>/#claim`), the Get Featured form and the Add your business form on `/claim-listing/` post to [Web3Forms](https://web3forms.com/) using `forms` in `site.config.json`. Submissions go to the email address registered for `accessKey` (a public key, safe to commit). The hidden fields come from the `formMeta` macro in `src/_includes/panels.njk`: `access_key`, `subject` (claims append the listing name), `from_name`, `redirect` (built with `domain` + `basePath`, e.g. `/thank-you/?type=claim&listing=<id>`) and the `botcheck` honeypot.

`src/js/site.js` validates the fields, then sends them to the Web3Forms JSON API. On success it opens the redirect URL; on a rejected submission it shows the error and keeps what was typed. If the API answers with anything other than JSON (for example a bot check page), or the request fails, the form falls back to a normal browser POST, which Web3Forms redirects to the thank-you page. Without JavaScript the forms post normally.

The Get Featured page reads `?listing=<id>`, `?city=<slug>&state=<st>` or `?state=<st>` to personalize the headline, coverage figures, form and preview cards; city, state and profile pages link to it that way. With `?listing=`, the preview cards use that listing's real name, location, phone, services and description. The photo stays the site's own illustration (labeled as illustrative) unless the visitor picks a logo or photo in the "Customize this preview" panel. That panel also has a business lookup: it searches `search-index.json` in the browser (no backend) and loads a matching listing as if the visitor had arrived with `?listing=`, or uses a typed name for a business that isn't listed. The "Directory coverage" section has a city or ZIP picker over the same index; it updates the coverage figures, form city and state, CTA and preview location, and explains when a location has no listings. Those files are shown with local `blob:` URLs only: the inputs have no `name`, sit outside the form and are never uploaded. "Preview search results" shows the visitor's featured card above up to two real standard listings from the same city, marked as a preview. The thank-you page reads `?type=` (`claim`, `featured`, `listing`) and, for claims, `?listing=`.

## Listing interactions

The site has no analytics and sends nothing about visitors. Call, profile and website buttons on listing cards carry `data-track`, and `site.js` fires a `listing:interaction` event on `document` (`detail: { listing, action }`) when one is clicked. Nothing listens to it by default. If you later add first-party reporting for featured contractors, listen for that event, update `/privacy/`, and only report figures you actually collect.

`marketActivity` in `site.config.json` is a placeholder for a future "Local directory activity" section on Get Featured. Nothing reads it and nothing is displayed. Only build that section once measured data exists for a complete reporting period, is validated, and excludes internal and known bot traffic; omit it entirely otherwise. Never fill the gap with estimated demand, projected leads, industry search volume or listing counts presented as customers.

## Deploy

GitHub Actions builds on every push/PR to `main` and deploys to GitHub Pages on pushes to `main` (source: GitHub Actions).

```bash
npm run build
git add .
git commit -m "Update directory content"
git push origin main
```

## Project Structure

```
├── .github/workflows/deploy.yml
├── CNAME
├── site.config.json
├── listings.json
├── build.js
├── .eleventy.js
└── src/
    ├── index.njk
    ├── _layouts/      base, state, city, listing
    ├── _includes/     icons, listing card, shared panels
    ├── _data/         listings data loader, state names
    ├── assets/        fonts, logo, hero image, service art
    ├── css/style.css  design tokens and components
    ├── js/            site.js (shared, forms), search.js (/?q=), listing.js (claim dialog),
    │                  featured.js (get-featured), claim.js (/claim-listing/ search)
    └── pages/
```

## License

MIT (same as the shared directory template)
