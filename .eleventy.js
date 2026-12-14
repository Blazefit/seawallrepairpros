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
