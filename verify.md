# Verify: Seawall Repair Pros

Done means a homeowner can find and call a contractor, and an owner can reach the claim and featured forms, in a real browser on https://seawallrepairpros.com/ with real listing data. Mocks, fixtures and canned responses do not count as a pass.

## Local build
1. Run `npm ci`, then `npm run build`. Expect "Processing 201 listings across 21 states" and "Build complete". Output goes to `_site/`.
2. Run `npx playwright install chromium` once, then `npm test`. It serves `_site/` at http://127.0.0.1:4173 and runs `tests/features.spec.js`. Build first: the tests do not build, and `.github/workflows/deploy.yml` does not run them.
3. Run `npm run serve`, open the URL it prints (Eleventy default is http://localhost:8080/), and repeat the steps below for unreleased changes.

## Live site in a real browser (read-only check, desktop and 390px wide)
4. Open https://seawallrepairpros.com/. Type `Cape Coral` in the search box and submit. The URL becomes `/?q=Cape+Coral`, and results come from `/search-index.json`.
5. Open https://seawallrepairpros.com/fl/, filter cities, open Cape Coral, then use the service filter. The listing count changes with it.
6. Open https://seawallrepairpros.com/listing/honc-docks-lifts-cape-coral/. Check the `tel:` link, the website link, and "FL license verified" with a type, number and date matching `src/_data/licenses.json`. Look up that number in the [state license search](https://www.myfloridalicense.com/portalsearches/VerifyLicensee?mode=0).
7. On that profile, open the badge embed and click "Copy HTML". Paste it into a scratch HTML file outside the repo. It must render and link back to the profile.
8. Open https://seawallrepairpros.com/cape-coral-seawall-permits/. Expect 25 rows matching `src/_data/capeCoralPermits.json`. Compare the total with the city's live [Building Permits table](https://services1.arcgis.com/MZl3VrkZJOk1VhY4/arcgis/rest/services/OpenData_Table/FeatureServer/11), using the filter in `scripts/fetch-cape-coral-permits.mjs`. City edits after the snapshot date can explain small differences.
9. Open https://seawallrepairpros.com/lee-county-seawall-age-guide/. Follow the Folio 10112083 parcel and Cost Card links. The Cost Card should show the `SEAW C` row, year 1964.
9b. Open https://seawallrepairpros.com/fl/seawall-permit-rules/. Expect the which-path table, FAQ JSON-LD, source links to F.S. 403.813 / 62-330.051 / FDEP fee materials, inbound links from `/fl/` and Cape Coral pages, and no page-level horizontal overflow at 390px.
10. Open https://seawallrepairpros.com/claim-listing/, search `Honc`, and click "Claim this listing". The claim dialog opens. Close it without sending.
11. Open `/llms.txt`, `/robots.txt` and `/sitemap.xml` on the live domain. Listing, city and state counts in `llms.txt` must match the build. Sitemap and `llms.txt` must include `/fl/seawall-permit-rules/`.

## Write actions (only with Jason's OK)
12. Submit the claim, add-business (`/claim-listing/#add`) and question (`/get-featured/#request`) forms. Each posts to `https://api.web3forms.com/submit`. Pass needs the right `/thank-you/?type=` page and the email in the inbox.
13. Pay through the Stripe link on `/get-featured/`. Without the OK, only confirm that the link opens and shows $99.
14. Run `node scripts/fetch-cape-coral-permits.mjs`. It overwrites the permit snapshot, and the test file has hard-coded dates that must then change too.
15. Push to `main`. This deploys to GitHub Pages. Afterward, repeat steps 4 to 11 live.

## Edge cases
- [ ] Search with no match (`/?q=zzzz`) shows a clear message and city links. A blank search is blocked.
- [ ] ZIP search (`33909`) and state search (`FL`) both work.
- [ ] `/listing/speeler-associates-inc-largo/` (no phone or website) shows no empty buttons.
- [ ] `/listing/cape-coral-seawall-cape-coral/` has no license badge and never says "unlicensed".
- [ ] Bad email, short phone or missing required field blocks sending. The `botcheck` honeypot stays hidden and unchecked.
- [ ] An unknown URL shows the 404 page. No page scrolls sideways at 390px.
- [ ] With JavaScript off, state, city and profile links still work.

## Report
Record PASS / FAIL / SKIPPED for every step, with one line of evidence (URL, count, command output or screenshot path).
