# Testing

## Empty listings (default)

```bash
npm install
npm run build
npm run serve
```

Check:

- Home renders with empty featured/state messaging; search with no data shows a clear empty message
- `/about/`, `/get-featured/`, `/thank-you/`, `/404.html` render
- No state, city, or listing pages under `_site/` except static pages
- `sitemap.xml` and `robots.txt` use `domain` + `basePath` from `site.config.json`
- With custom domain config: built output has no `PLACEHOLDER` emails and no `blazefit.github.io/seawallrepairpros` paths; `_site/CNAME` is `seawallrepairpros.com`

## Sample listings (do not commit)

Temporarily replace `listings.json` with a few real-shaped objects (include `license` / `license_source_url` on at least one), run `npm run build`, then confirm:

- State and city pages are generated only for cities/states present in the data
- Listing pages show services, Source, Last verified, and License when present
- Form `redirect` URLs include the configured base path
- Restore `listings.json` to `[]` before committing
