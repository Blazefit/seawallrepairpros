import { test, expect } from '@playwright/test';
import fs from 'fs';

const licenses = JSON.parse(fs.readFileSync('src/_data/licenses.json', 'utf8'));
const board = JSON.parse(fs.readFileSync('src/_data/capeCoralPermits.json', 'utf8'));
const rankNote = "ranking is from public city permit records; it can't be bought";

test.beforeEach(async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
});

async function noOverflow(page) {
  const extra = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(extra).toBeLessThanOrEqual(1);
}

test('florida license badge on the profile, cards, and search', async ({ page }) => {
  const honc = licenses['honc-docks-lifts-cape-coral'];

  await page.goto('/listing/honc-docks-lifts-cape-coral/');
  const verified = page.locator('a[href="https://www.myfloridalicense.com/wl11.asp"]');
  await expect(verified).toBeVisible();
  await expect(verified).toContainText('FL license verified');
  await expect(page.locator('main')).toContainText(honc.license_type);
  await expect(page.locator('main')).toContainText(honc.license_number);
  await expect(page.locator('main')).toContainText('active as of Dec 17, 2026');
  await expect(page.locator('main')).not.toContainText(/unlicensed/i);
  await expect(page.locator('main')).not.toContainText("We don't have a license number");
  await noOverflow(page);

  await page.goto('/fl/cape-coral/');
  await expect(page.locator('article[data-listing="honc-docks-lifts-cape-coral"]')).toContainText('FL license verified');
  await expect(page.locator('article[data-listing="cape-coral-seawall-cape-coral"]')).not.toContainText('FL license verified');
  await noOverflow(page);

  await page.goto('/listing/hayward-construction-group-jacksonville/');
  await expect(page.locator('main')).not.toContainText('FL license verified');
  await expect(page.locator('main')).not.toContainText(/unlicensed/i);

  await page.goto('/listing/cape-coral-seawall-cape-coral/');
  await expect(page.locator('main')).not.toContainText('FL license verified');
  await expect(page.locator('main')).not.toContainText(/unlicensed/i);

  await page.goto('/about/');
  await expect(page.locator('#how-we-verify')).toContainText('Florida DBPR public license data');
  await expect(page.locator('#how-we-verify')).toContainText('December 17, 2026');

  await page.goto('/?q=Honc%20Docks');
  await expect(page.locator('article[data-listing="honc-docks-lifts-cape-coral"]')).toContainText('FL license verified');
});

test('cape coral permit leaderboard', async ({ page }) => {
  await page.goto('/cape-coral-seawall-permits/');
  await expect(page.locator('h1')).toHaveText('Cape Coral marine permit leaderboard');
  await expect(page.locator('main')).toContainText(rankNote);
  await expect(page.locator('main')).toContainText(String(board.totalPermits));
  await expect(page.locator('main')).toContainText('December 18, 2025');
  await expect(page.locator('main')).toContainText('December 17, 2026');

  const top = board.contractors.slice(0, 5);
  const table = page.locator('table.coverage tbody tr');
  await expect(table).toHaveCount(25);
  for (let i = 0; i < 5; i++) {
    await expect(table.nth(i)).toContainText(top[i].company);
    await expect(table.nth(i).locator('td')).toHaveText(String(top[i].count));
  }
  await expect(page.locator(`a[href="/listing/${top[2].listingId}/"]`)).toBeVisible();
  await expect(page.locator('a[href="https://energovweb.capecoral.gov/EnerGovProd/SelfService#/search"]')).toBeVisible();

  const schemas = await page.locator('script[type="application/ld+json"]').allTextContents();
  const faq = schemas.find(script => script.includes('FAQPage'));
  expect(faq).toBeTruthy();
  const parsed = JSON.parse(faq);
  expect(parsed.mainEntity.map(item => item.acceptedAnswer.text)).toContain(rankNote);
  expect(parsed.mainEntity.map(item => item.acceptedAnswer.text).join(' ')).toContain(String(board.totalPermits));

  const badge = page.locator('#badge-honc-docks-lifts-cape-coral');
  await expect(badge).toHaveValue(/Honc Docks & Lifts — <a href="https:\/\/seawallrepairpros\.com\/cape-coral-seawall-permits\/">Top marine permit holder, Cape Coral, 2026, ranked by seawallrepairpros.com<\/a>/);
  await noOverflow(page);

  const sitemap = await page.request.get('/sitemap.xml');
  expect(await sitemap.text()).toContain('https://seawallrepairpros.com/cape-coral-seawall-permits/');

  await page.goto('/');
  await expect(page.locator('a[href="/cape-coral-seawall-permits/"]')).toBeVisible();
  await page.goto('/fl/');
  await expect(page.locator('a[href="/cape-coral-seawall-permits/"]')).toBeVisible();
  await page.goto('/fl/cape-coral/');
  await expect(page.locator('a[href="/cape-coral-seawall-permits/"]')).toBeVisible();
  await noOverflow(page);
});

test('robots.txt disallows query strings and keeps sitemap', async ({ page }) => {
  const robots = await page.request.get('/robots.txt');
  expect(robots.ok()).toBe(true);
  const text = await robots.text();
  expect(text).toContain('User-agent: *');
  expect(text).toContain('Allow: /');
  expect(text).toContain('Disallow: /*?');
  expect(text).toContain('Sitemap: https://seawallrepairpros.com/sitemap.xml');

  const sitemap = await page.request.get('/sitemap.xml');
  expect(sitemap.ok()).toBe(true);
  const body = await sitemap.text();
  expect(body).not.toMatch(/<loc>[^<]*\?[^<]*<\/loc>/);
});

test('organization entity JSON-LD on home and about', async ({ page }) => {
  const orgId = 'https://seawallrepairpros.com/#organization';
  const siteId = 'https://seawallrepairpros.com/#website';

  for (const path of ['/', '/about/']) {
    await page.goto(path);
    const blocks = await page.locator('script[type="application/ld+json"]').allTextContents();
    const parsed = blocks.map(text => JSON.parse(text));
    const ids = [];
    for (const block of parsed) {
      const nodes = block['@graph'] || [block];
      for (const node of nodes) {
        if (node['@id']) ids.push(node['@id']);
      }
    }
    expect(new Set(ids).size).toBe(ids.length);

    const graphBlock = parsed.find(block => Array.isArray(block['@graph']));
    expect(graphBlock).toBeTruthy();
    const org = graphBlock['@graph'].find(node => node['@type'] === 'Organization');
    const site = graphBlock['@graph'].find(node => node['@type'] === 'WebSite');
    expect(org).toMatchObject({
      '@id': orgId,
      name: 'Seawall Repair Pros',
      url: 'https://seawallrepairpros.com/'
    });
    expect(org.logo).toBe('https://seawallrepairpros.com/favicon.svg');
    expect(org.knowsAbout).toEqual(expect.arrayContaining(['Seawall repair', 'Marine construction']));
    expect(org.contactPoint.email).toBe('listings@seawallrepairpros.com');
    expect(site).toMatchObject({
      '@id': siteId,
      publisher: { '@id': orgId }
    });
    expect(site.potentialAction['@type']).toBe('SearchAction');
  }

  await page.goto('/about/');
  const aboutBlocks = await page.locator('script[type="application/ld+json"]').allTextContents();
  const aboutGraph = aboutBlocks.map(text => JSON.parse(text)).find(block => Array.isArray(block['@graph']));
  const aboutPage = aboutGraph['@graph'].find(node => node['@type'] === 'AboutPage');
  expect(aboutPage).toMatchObject({
    url: 'https://seawallrepairpros.com/about/',
    about: { '@id': orgId },
    mainEntity: { '@id': orgId },
    isPartOf: { '@id': siteId }
  });
});

test('every sitemap listing is linked from its city hub', async ({ page }) => {
  const listings = JSON.parse(fs.readFileSync('listings.json', 'utf8'));
  const slug = str => String(str || '').toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/[.,']/g, '')
    .replace(/[^a-z0-9-]/g, '')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');

  const targets = [
    listings.find(l => l.id === 'florida-seawall-solutions-alachua'),
    listings.find(l => l.id === 'shore-builders-inc-alachua'),
    listings.find(l => l.id === 'honc-docks-lifts-cape-coral')
  ];
  expect(targets.every(Boolean)).toBe(true);

  for (const listing of targets) {
    const cityPath = `/${listing.state.toLowerCase()}/${slug(listing.city)}/`;
    await page.goto(cityPath);
    await expect(page.locator(`a[href="/listing/${listing.id}/"]`).first()).toBeVisible();
  }

  await page.goto('/fl/');
  await expect(page.locator('a[href="/fl/alachua/"]')).toBeVisible();
});

test('florida seawall permit rules page', async ({ page }) => {
  await page.goto('/fl/seawall-permit-rules/');
  await expect(page.locator('h1')).toHaveText('Florida seawall repair & replacement permit rules');
  await expect(page.locator('main')).toContainText('403.813(1)(e)');
  await expect(page.locator('main')).toContainText('62-330.051(12)');
  await expect(page.locator('main')).toContainText('not legal advice');
  await expect(page.locator('main')).toContainText('Last checked January 2027');
  await expect(page.locator('a[href="https://www.flsenate.gov/Laws/Statutes/2026/403.813"]').first()).toBeVisible();
  await expect(page.locator('a[href="https://www.flrules.org/gateway/ruleNo.asp?id=62-330.051"]').first()).toBeVisible();
  await expect(page.locator('a[href="/fl/"]').first()).toBeVisible();
  await expect(page.locator('a[href="/cape-coral-seawall-permits/"]').first()).toBeVisible();
  await expect(page.locator('a[href="/lee-county-seawall-age-guide/"]').first()).toBeVisible();
  await expect(page.locator('main a[href="/claim-listing/"]').first()).toBeVisible();
  await expect(page.locator('.sell a[href="/get-featured/"], main a[href^="/get-featured/"]').first()).toBeVisible();

  const schemas = await page.locator('script[type="application/ld+json"]').allTextContents();
  const faq = schemas.find(script => script.includes('FAQPage'));
  const crumbs = schemas.find(script => script.includes('BreadcrumbList'));
  const webpage = schemas.find(script => script.includes('"@type": "WebPage"') || script.includes('"@type":"WebPage"'));
  expect(faq).toBeTruthy();
  expect(crumbs).toBeTruthy();
  expect(webpage).toBeTruthy();
  const faqParsed = JSON.parse(faq);
  expect(faqParsed.mainEntity.length).toBeGreaterThanOrEqual(4);
  expect(faqParsed.mainEntity.length).toBeLessThanOrEqual(6);
  expect(JSON.parse(crumbs).itemListElement.map(item => item.name)).toEqual([
    'Home',
    'Florida',
    'Florida Seawall Permit Rules'
  ]);
  const ids = [];
  for (const block of schemas.map(text => JSON.parse(text))) {
    const nodes = block['@graph'] || [block];
    for (const node of nodes) {
      if (node['@id']) ids.push(node['@id']);
    }
  }
  expect(new Set(ids).size).toBe(ids.length);
  await noOverflow(page);

  const question = page.locator('details.question').first();
  await question.locator('summary').click();
  await expect(question.locator('a').first()).toBeVisible();
  const hrefs = await page.locator('a[href^="/"]').evaluateAll(links => [...new Set(links.map(a => a.getAttribute('href').split(/[?#]/)[0]))]);
  for (const href of hrefs) expect((await page.request.get(href)).status(), href).toBe(200);
  await page.locator('.sell a[href="/fl/"]').click();
  await expect(page).toHaveURL(/\/fl\/$/);
  await noOverflow(page);
  await page.locator('a[href="/fl/seawall-permit-rules/"]').click();
  await expect(page).toHaveURL(/seawall-permit-rules/);

  const sitemap = await page.request.get('/sitemap.xml');
  expect(await sitemap.text()).toContain('https://seawallrepairpros.com/fl/seawall-permit-rules/');
  const llms = await page.request.get('/llms.txt');
  expect(await llms.text()).toContain('https://seawallrepairpros.com/fl/seawall-permit-rules/');

  await page.goto('/fl/');
  await expect(page.locator('a[href="/fl/seawall-permit-rules/"]').first()).toBeVisible();
  await page.goto('/fl/cape-coral/');
  await expect(page.locator('a[href="/fl/seawall-permit-rules/"]').first()).toBeVisible();
  await page.goto('/cape-coral-seawall-permits/');
  await expect(page.locator('a[href="/fl/seawall-permit-rules/"]').first()).toBeVisible();
  await page.goto('/lee-county-seawall-age-guide/');
  await expect(page.locator('a[href="/fl/seawall-permit-rules/"]').first()).toBeVisible();
  await noOverflow(page);
});

test('lee county seawall age guide', async ({ page }) => {
  await page.goto('/lee-county-seawall-age-guide/');
  await expect(page.locator('h1')).toHaveText("How to check your seawall's age in Lee County, FL");
  await expect(page.locator('main')).toContainText('39,304');
  await expect(page.locator('main')).toContainText('SEAW C');
  await expect(page.locator('main')).toContainText('10112083');
  const codeCell = page.locator('table.coverage.codes td').first();
  await expect(codeCell).toHaveText('Seawall - Concrete');
  await expect(codeCell).toHaveCSS('text-align', 'left');
  await expect(codeCell).toHaveCSS('font-weight', '400');
  const codeSize = await codeCell.evaluate(el => parseFloat(getComputedStyle(el).fontSize));
  expect(codeSize).toBeLessThan(20);
  const countCell = page.locator('table.coverage:not(.codes) td').first();
  await expect(countCell).toHaveCSS('text-align', 'right');
  await expect(countCell).toHaveCSS('font-weight', '700');
  await expect(page.locator('a[href="/cape-coral-seawall-permits/"]').first()).toBeVisible();
  await expect(page.locator('a[href="/fl/cape-coral/"]').first()).toBeVisible();
  await expect(page.locator('a[href="https://www.leepa.org/Roll/TaxRoll.aspx"]').first()).toBeVisible();

  const schemas = await page.locator('script[type="application/ld+json"]').allTextContents();
  const faq = schemas.find(script => script.includes('FAQPage'));
  const crumbs = schemas.find(script => script.includes('BreadcrumbList'));
  expect(faq).toBeTruthy();
  expect(crumbs).toBeTruthy();
  expect(JSON.parse(faq).mainEntity.length).toBeGreaterThanOrEqual(4);
  expect(JSON.parse(crumbs).itemListElement.map(item => item.name)).toEqual([
    'Home',
    'Florida',
    'Lee County seawall age guide'
  ]);
  await noOverflow(page);

  const sitemap = await page.request.get('/sitemap.xml');
  expect(await sitemap.text()).toContain('https://seawallrepairpros.com/lee-county-seawall-age-guide/');

  await page.goto('/');
  await expect(page.locator('a[href="/lee-county-seawall-age-guide/"]')).toBeVisible();
  await page.goto('/cape-coral-seawall-permits/');
  await expect(page.locator('a[href="/lee-county-seawall-age-guide/"]')).toBeVisible();
  await noOverflow(page);
});
