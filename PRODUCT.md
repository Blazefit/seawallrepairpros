# Product: Seawall Repair Pros

A free, independent directory of seawall repair and marine contractors: 201 listings in 21 states. Live at https://seawallrepairpros.com/. It is a static Eleventy site on GitHub Pages, built from `listings.json` and `site.config.json`.

## Who uses it
- Homeowners with waterfront property who need a contractor to call.
- Contractors who want to correct, claim, add or feature a listing.

## Main flows
- **Find:** search by city, ZIP, state, service or name, or browse state and city pages. Open a profile, then call or visit the website. No account needed.
- **Research:** Florida license badges, the Cape Coral marine permit leaderboard, and the Lee County seawall age guide.
- **Claim or add:** find the business on `/claim-listing/`, or request a new standard listing. Both are free and reviewed by a person.
- **Get featured:** $99 once for 12 months, paid by Stripe link on `/get-featured/`. The form there is for questions and takes no payment.
- **Embed:** contractors copy a listing or license badge that links back to their profile.

## Non-negotiables
- **Real data only.** List real businesses with a source and last-checked date. Leave missing fields empty. Never invent photos, hours, reviews, traffic or demand figures.
- **Paid is labeled.** Every paid listing says "Featured · Paid placement". Payment changes visibility only, and never the permit ranking. Never promise calls or jobs.
- **No endorsement.** Listed, claimed or featured does not mean licensed or vetted. Show "FL license verified" only for entries in `src/_data/licenses.json`. Never call a business "unlicensed".
- **Review before publishing.** Check an owner's connection to the business before changing a listing.
- **Privacy.** No analytics, trackers or tracking cookies. Searches and preview images stay in the browser. Use form details only to reply, verify and maintain the directory, and never sell them. Update `/privacy/` before any change to this.
- **Forms.** Keep the Web3Forms `botcheck` honeypot on every form.
- **Approval.** Live form submissions, payments, emails and pushes to `main` (which deploy) happen only with Jason's OK.
