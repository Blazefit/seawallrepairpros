# Design: Seawall Repair Pros

The current site is the standard. Match it, and do not propose a restyle unless asked. Styles live in `src/css/style.css`. `colors` in `site.config.json` overrides the color variables, so check both.

## Current look
- **Feel:** calm, coastal and practical. White pages, pale tint bands (`--tint` #f2f8f8), and a faint contour-line pattern behind page intros.
- **Color:** deep navy text (`--ink` #092f42) and one accent, teal (`--action` #006e67), for links, icons and call buttons. Gold (`--highlight` #ffca53) is a signal color for search, featured placement and paid labels. Do not add another color.
- **Type:** self-hosted DM Sans, 400 and 700 only. Tight, bold headings, and small uppercase kickers.
- **Shape:** 1rem panels, 1.125rem cards, .625rem buttons, thin `--edge` borders and very soft shadows.
- **Hero:** original shoreline illustration under a navy overlay, with one search box and one gold button.
- **Icons and art:** line SVGs from `src/_includes/icons.njk`, plus six service illustrations in `src/assets/`.
- **Mobile:** a fixed bottom action bar (`.dock`) that hides when its matching control is visible.

## Building UI
- Reuse what exists first: `.btn`, `.card`, `.panel`, `.tags`, `.records`, `.coverage`, `.question`, and the macros in `src/_includes/`.
- For anything new, start from a proven library component (shadcn/ui, BE UI, Rare UI, or their plain HTML ports). Re-skin every default token to the variables above. Never ship the generic AI look.
- Banned by default: more than one accent color, grids of identical cards, a hero with two side-by-side buttons, purple-to-blue gradients, emoji as icons, and "New" sparkle pills.
- Listing cards are records, so they share a layout. Do not use that as a reason to add decorative card grids.
- Keep the visible focus ring, 2.75rem minimum tap targets, reduced-motion support, and no sideways scroll at 390px.
- Pages must work as plain HTML. JavaScript only adds to them.

## Copy
- Use the name "Seawall Repair Pros" and no other brand. Shared niche copy belongs in `site.config.json`.
- Write short, plain sentences for homeowners. Use "contractor" and name the real service.
- State facts with a source and date. No hype, guarantees, ratings or invented numbers.
- Buttons say what happens: "Search contractors", "View profile", "Claim my free listing".
- Do not use em dashes in new copy. Use a comma, a colon, parentheses or two sentences.
- Hide empty sections instead of filling them with placeholders.
