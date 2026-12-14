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
| `siteName` / `serviceName` / `servicePlural` | Brand and copy |
| `niche` / `serviceTypes` | Niche label and common services shown on the home/about pages |
| `domain` + `basePath` | Canonical URL, sitemap, robots, FormSubmit `_next` redirects |
| `contactEmail` | FormSubmit recipient |
| `colors` | CSS variables injected in the base layout |
| `isDemo` | When `true`, shows the demo banner (keep `false` for this site) |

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

Each listing should include `services` (comma-separated string), `source`, and `last_verified` so listing pages can show services offered, attribution, and verification date. Optional fields: `license` (e.g. FL DBPR license number) and `license_source_url` (link to the license record). Street `address`, `lat`, and `lng` may be empty for service-area businesses; listing pages show city/state only in that case.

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

Claim listing and Get Featured forms use [FormSubmit](https://formsubmit.co/). Recipient is `contactEmail` in `site.config.json`. The `_next` thank-you redirect is built with `domain` + `basePath`.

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
    ├── _layouts/
    ├── _data/
    ├── css/
    ├── js/
    └── pages/
```

## License

MIT (same as the shared directory template)
