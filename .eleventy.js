const fs = require('fs');
const path = require('path');

module.exports = function(eleventyConfig) {
  const config = JSON.parse(fs.readFileSync('site.config.json', 'utf8'));

  // Generated JSON is gitignored; still allow Eleventy to read/copy it after build.js writes it.
  eleventyConfig.setUseGitIgnore(false);
  eleventyConfig.ignores.add('node_modules/**');
  eleventyConfig.ignores.add('_site/**');

  eleventyConfig.addPassthroughCopy('src/css');
  eleventyConfig.addPassthroughCopy('src/js');
  eleventyConfig.addPassthroughCopy('src/favicon.svg');
  eleventyConfig.addPassthroughCopy('src/search-index.json');
  eleventyConfig.addPassthroughCopy('CNAME');

  eleventyConfig.addGlobalData('config', config);
  eleventyConfig.addGlobalData('basePath', config.basePath || '');

  eleventyConfig.addFilter('url', function(url) {
    const basePath = config.basePath || '';
    if (!url) return basePath || '/';
    return basePath + url;
  });

  eleventyConfig.addFilter('absoluteUrl', function(url) {
    const basePath = config.basePath || '';
    return config.domain + basePath + url;
  });

  eleventyConfig.addFilter('capitalize', function(str) {
    const value = String(str || '');
    if (!value) return '';
    return value.charAt(0).toUpperCase() + value.slice(1);
  });

  const stateNames = require('./src/_data/stateNames.js');
  eleventyConfig.addPassthroughCopy('src/assets');

  // Must match sanitizeForFilename in build.js so links resolve to generated pages.
  eleventyConfig.addFilter('slug', function(str) {
    return String(str || '').toLowerCase()
      .replace(/\s+/g, '-')
      .replace(/[.,']/g, '')
      .replace(/[^a-z0-9-]/g, '')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '');
  });

  eleventyConfig.addFilter('stateName', code => stateNames[code] || code);

  eleventyConfig.addFilter('tel', function(phone) {
    const digits = String(phone || '').replace(/\D/g, '');
    if (digits.length === 10) return 'tel:+1' + digits;
    if (digits.length === 11 && digits[0] === '1') return 'tel:+' + digits;
    return 'tel:' + digits;
  });

  const corporate = new Set(['inc', 'llc', 'co', 'corp', 'company', 'the', 'and', 'of', 'ltd']);
  eleventyConfig.addFilter('initials', function(name) {
    const words = String(name || '').replace(/&/g, ' ').split(/[\s,.-]+/).filter(Boolean);
    if (words[0] && /^[A-Z]{2,3}$/.test(words[0])) return words[0];
    const picked = words.filter(w => !corporate.has(w.toLowerCase()) && /[A-Za-z0-9]/.test(w)).slice(0, 2);
    return picked.map(w => w.replace(/[^A-Za-z0-9]/g, '').charAt(0).toUpperCase()).join('');
  });

  eleventyConfig.addFilter('longDate', function(iso) {
    if (!iso) return '';
    const date = new Date(iso + 'T12:00:00Z');
    if (isNaN(date)) return iso;
    return date.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
  });

  eleventyConfig.addFilter('shortDate', function(iso) {
    if (!iso) return '';
    const date = new Date(iso + 'T12:00:00Z');
    if (isNaN(date)) return iso;
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
  });

  eleventyConfig.addFilter('plural', function(n, noun, pluralNoun) {
    return `${n} ${n === 1 ? noun : (pluralNoun || noun + 's')}`;
  });

  // "a, b and c" for use mid-sentence; leaves acronyms such as "HOA" capitalized.
  eleventyConfig.addFilter('listJoin', function(items) {
    const words = (items || []).map(s => /^[A-Z][a-z]/.test(s) ? s.charAt(0).toLowerCase() + s.slice(1) : s);
    return words.length > 1 ? `${words.slice(0, -1).join(', ')} and ${words[words.length - 1]}` : (words[0] || '');
  });

  // Fills {state}, {st} and {city} placeholders in config copy.
  eleventyConfig.addFilter('fill', function(template, vars) {
    return String(template || '').replace(/\{(\w+)\}/g, (match, key) => (vars && key in vars ? vars[key] : match));
  });

  eleventyConfig.addFilter('displayUrl', function(url) {
    return String(url || '').replace(/^https?:\/\//, '').replace(/^www\./, '').replace(/\/$/, '');
  });

  eleventyConfig.addFilter('mapsUrl', function(listing) {
    const query = [listing.address, listing.city, listing.state, listing.zip].filter(Boolean).join(' ');
    return 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(query);
  });

  eleventyConfig.addShortcode('year', () => `${new Date().getFullYear()}`);

  return {
    dir: {
      input: 'src',
      output: '_site',
      includes: '_includes',
      layouts: '_layouts'
    },
    pathPrefix: config.basePath || '',
    htmlTemplateEngine: 'njk',
    markdownTemplateEngine: 'njk'
  };
};
