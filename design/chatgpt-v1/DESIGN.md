# Seawall Repair Pros

Open the root `index.html` after extraction, or serve the extracted folder as the web root with `python3 -m http.server 8080`. No build or package manager is required. All fonts, visuals, styles and scripts ship locally. The waterfront image is an original generated illustration of a setting, unrelated to any listed contractor’s work.

## Design system

| Token or component | Use |
| --- | --- |
| Navy `#092F42` and deep navy `#062635` | Headings, navigation, contractor pitch and photo overlay |
| Teal `#006E67` and mint `#E1F6F2` | Call actions, text links, icons and service labels |
| Gold `#FFCA53` | Search and placement requests, with dark type |
| Paper `#FFFFFF` and mist `#F2F8F8` | Cards, page backgrounds and section dividers |
| DM Sans 400 and 700 | Local Latin WOFF2 subsets with system fallbacks. Body 16 px, headings fluid. Font license in `assets/` |
| Layout | 4 px spacing unit, 12–24 px component gaps, 44–76 px section padding, 1184 px content maximum, 10 px controls and 16 px cards |
| Components | Search, results, city index, service filter, contact card, owner panel, native claim dialog, paid preview, labeled form fields and mobile action bar |

The action bar hides while the corresponding controls are visible. Cards prioritize direct calls and make the source available through the profile. The only Featured label appears in a clearly marked interactive example. Never treat a license number, paid placement or ownership claim as a recommendation.

## Pages and integration

- The five HTML files mirror `/`, `/fl/`, `/fl/fort-myers/`, `/listing/crocker-marine-services-fort-myers/` and `/get-featured/`. Keep the other live routes when integrating. This is a front-end template set.
- Home submits a GET to `/?q=`. The included `florida.js` snapshot holds 104 listings in 62 cities from the [Florida directory](https://seawallrepairpros.com/fl/) on December 14, 2026. The [home page](https://seawallrepairpros.com/) totals 201 listings across 21 states. Other states and profiles outside the example link to the existing site. Refresh the data and counts from your source when publishing.
- Both request forms use the existing FormSubmit destination for `listings@seawallrepairpros.com`. Only the HTTPS host in `data-domain` and its www alias enable real submissions. Other hosts and local files validate in preview mode. If JavaScript is unavailable, the email link remains. Verify inbox activation and delivery before launch. Claims use the profile slug as `listing_id`. Replace it if your processing system expects a numeric ID. Approval, ownership checks, payment and placement remain separate.
- Data checks before launch include TorcSill’s Royal Palm Beach ZIP (77034 in the source) and the 942 area code for Emerge Marine. Those fields are omitted. [Emerge’s website](https://emergemarine.com/contact) lists a 941 emergency line. The sample also cleans a trailing dash and a “Copy” suffix while retaining original URLs.
- For Dock Repair Pros or Bat Removal Service, edit `:root` colors, fonts and image URLs in `styles.css`. The `--logo`, `--cover-sm`, `--cover-lg`, `--pattern` and six `--service-*` variables control niche artwork. Replace the text, favicon URL, domains, contact destinations, source links, service names and listing data. Keep the HTML structure, field names and script behavior. Match each service link and filter value to the service list in the data file.

