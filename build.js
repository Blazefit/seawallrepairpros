#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

console.log('Building directory site...\n');

const config = JSON.parse(fs.readFileSync('site.config.json', 'utf8'));
const listings = JSON.parse(fs.readFileSync('listings.json', 'utf8'));

if (!Array.isArray(listings)) {
  console.error('listings.json must be a JSON array');
  process.exit(1);
}

const srcDir = path.join(__dirname, 'src');
const pagesDir = path.join(srcDir, 'pages');
const siteDir = path.join(__dirname, '_site');

fs.rmSync(siteDir, { recursive: true, force: true });
fs.mkdirSync(srcDir, { recursive: true });
fs.mkdirSync(pagesDir, { recursive: true });

function groupBy(array, key) {
  return array.reduce((result, item) => {
    const group = item[key];
    if (!result[group]) result[group] = [];
    result[group].push(item);
    return result;
  }, {});
}

function sanitizeForFilename(str) {
  return str.toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/[.,']/g, '')
    .replace(/[^a-z0-9-]/g, '')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

function yamlQuote(str) {
  return JSON.stringify(String(str ?? ''));
}

function capitalize(str) {
  const value = String(str || '');
  if (!value) return '';
  return value.charAt(0).toUpperCase() + value.slice(1);
}

function removeGeneratedPages() {
  const keep = new Set(['404.md', 'about.md', 'get-featured.md', 'thank-you.md', 'thank-you.njk']);

  fs.readdirSync(pagesDir, { withFileTypes: true }).forEach(entry => {
    if (keep.has(entry.name)) return;
    fs.rmSync(path.join(pagesDir, entry.name), { recursive: true, force: true });
  });
}

removeGeneratedPages();

const listingsByState = groupBy(listings, 'state');
const listingsByCity = {};

listings.forEach(listing => {
  const key = `${listing.state}|${listing.city}`;
  if (!listingsByCity[key]) listingsByCity[key] = [];
  listingsByCity[key].push(listing);
});

const listingServices = [...new Set(listings.flatMap(l => {
  if (Array.isArray(l.services)) {
    return l.services.map(s => String(s || '').trim());
  }
  return String(l.services || '').split(',').map(s => s.trim());
}))].filter(s => s.length > 0);

const services = listingServices.length > 0
  ? listingServices
  : (config.serviceTypes || []);

console.log(`Processing ${listings.length} listings across ${Object.keys(listingsByState).length} states`);

fs.writeFileSync(
  path.join(srcDir, 'listings-data.json'),
  JSON.stringify({ listings, listingsByState, listingsByCity, services, config }, null, 2)
);

const searchIndex = listings.map(l => ({
  id: l.id,
  name: l.name,
  city: l.city,
  state: l.state,
  zip: l.zip || '',
  services: Array.isArray(l.services) ? l.services.join(', ') : (l.services || ''),
  featured: !!l.featured
}));

fs.writeFileSync(
  path.join(srcDir, 'search-index.json'),
  JSON.stringify(searchIndex)
);

Object.keys(listingsByState).forEach(state => {
  const stateListings = listingsByState[state];
  const citiesInState = [...new Set(stateListings.map(l => l.city))].sort();

  const stateSlug = state.toLowerCase();
  const stateDir = path.join(pagesDir, stateSlug);
  fs.mkdirSync(stateDir, { recursive: true });

  const statePageContent = `---
layout: state.njk
state: ${yamlQuote(state)}
cities: ${JSON.stringify(citiesInState)}
title: ${yamlQuote(`${capitalize(config.servicePlural)} in ${state}`)}
description: ${yamlQuote(`Find trusted ${config.servicePlural} in ${state}. Browse our directory of ${stateListings.length} ${config.serviceName} companies.`)}
permalink: /${stateSlug}/index.html
---`;

  fs.writeFileSync(path.join(stateDir, 'index.md'), statePageContent);

  citiesInState.forEach(city => {
    const key = `${state}|${city}`;
    const cityListings = listingsByCity[key];
    const citySlug = sanitizeForFilename(city);
    const cityDir = path.join(stateDir, citySlug);
    fs.mkdirSync(cityDir, { recursive: true });

    const cityPageContent = `---
layout: city.njk
state: ${yamlQuote(state)}
city: ${yamlQuote(city)}
title: ${yamlQuote(`Seawall repair ${city} ${state} | ${config.servicePlural}`)}
description: ${yamlQuote(`Looking for seawall repair near me in ${city}, ${state}? Compare local seawall repair companies and services. ${cityListings.length} listing${cityListings.length === 1 ? '' : 's'} available.`)}
permalink: /${stateSlug}/${citySlug}/index.html
---`;

    fs.writeFileSync(path.join(cityDir, 'index.md'), cityPageContent);
  });
});

if (listings.length > 0) {
  const listingPagesDir = path.join(pagesDir, 'listing');
  fs.mkdirSync(listingPagesDir, { recursive: true });

  listings.forEach(listing => {
    const desc = (listing.description || `${listing.name} in ${listing.city}, ${listing.state}`).substring(0, 155);
    const listingPageContent = `---
layout: listing.njk
listingId: ${yamlQuote(listing.id)}
title: ${yamlQuote(`${listing.name} - ${listing.city}, ${listing.state}`)}
description: ${yamlQuote(desc)}
permalink: /listing/${listing.id}/index.html
---`;

    const listingDir = path.join(listingPagesDir, listing.id);
    fs.mkdirSync(listingDir, { recursive: true });
    fs.writeFileSync(path.join(listingDir, 'index.md'), listingPageContent);
  });
}

console.log('Generated page files. Running Eleventy...\n');

try {
  execSync('npx @11ty/eleventy', { stdio: 'inherit' });
  console.log('\nGenerating sitemap and robots.txt...');

  const urls = [
    '/',
    '/about/',
    '/get-featured/',
    ...Object.keys(listingsByState).map(state => `/${state.toLowerCase()}/`),
    ...Object.keys(listingsByCity).map(key => {
      const [state, city] = key.split('|');
      return `/${state.toLowerCase()}/${sanitizeForFilename(city)}/`;
    }),
    ...listings.map(l => `/listing/${l.id}/`)
  ];

  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(url => `  <url>
    <loc>${config.domain}${config.basePath || ''}${url}</loc>
    <changefreq>weekly</changefreq>
    <priority>${url === '/' ? '1.0' : '0.8'}</priority>
  </url>`).join('\n')}
</urlset>`;

  fs.writeFileSync(path.join(siteDir, 'sitemap.xml'), sitemap);

  const robots = `User-agent: *
Allow: /

Sitemap: ${config.domain}${config.basePath || ''}/sitemap.xml`;

  fs.writeFileSync(path.join(siteDir, 'robots.txt'), robots);

  console.log('✓ Build complete!\n');
  console.log(`Generated ${urls.length} pages`);
  console.log(`Output: _site/`);
} catch (error) {
  console.error('Build failed:', error.message);
  process.exit(1);
}
