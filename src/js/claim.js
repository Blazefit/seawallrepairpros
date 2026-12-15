/* Claim-listing page: find a business by name and link to its claim dialog. Never insert user input as HTML. */
(() => {
  'use strict';
  const one = (selector, scope = document) => scope.querySelector(selector);
  const plural = (n, noun, nouns) => n + ' ' + (n === 1 ? noun : (nouns || noun + 's'));

  document.addEventListener('DOMContentLoaded', async () => {
    const form = one('#find-form');
    if (!form) return;
    const input = one('#find');
    const basePath = document.body.dataset.basePath || '';
    const results = one('.find-results');
    const list = one('#find-list');
    const count = one('#find-count');
    const empty = one('.find-empty');
    const normalize = window.directoryNormalize;
    const corporate = new Set(['inc', 'llc', 'co', 'corp', 'company', 'the', 'and', 'of', 'ltd']);

    function run(query, focus) {
      const words = normalize(query).split(' ').filter(w => w && !corporate.has(w));
      window.directoryIndex().then(index => {
        list.replaceChildren();
        if (!index) {
          count.textContent = 'Search could not load. Refresh the page or browse by state.';
          results.hidden = false;
          return;
        }
        const matches = words.length ? index.filter(e => {
          const text = normalize(e.name + ' ' + e.city + ' ' + e.state);
          return words.every(w => text.includes(w));
        }).sort((a, b) => a.name.localeCompare(b.name, 'en')).slice(0, 20) : [];
        for (const entry of matches) {
          const item = one('#find-item').content.cloneNode(true);
          one('[data-name]', item).textContent = entry.name;
          one('[data-location]', item).textContent = entry.city + ', ' + entry.state;
          const profile = basePath + '/listing/' + entry.id + '/';
          const claim = one('[data-claim-link]', item);
          claim.href = profile + '#claim';
          claim.setAttribute('aria-label', 'Claim ' + entry.name);
          const view = one('[data-profile-link]', item);
          view.href = profile;
          view.setAttribute('aria-label', 'View public profile for ' + entry.name);
          list.append(item);
        }
        count.textContent = matches.length ? plural(matches.length, 'match', 'matches') : 'No matches for “' + query + '”';
        results.hidden = false;
        empty.hidden = matches.length > 0;
        if (focus) one('#find-title').focus();
      });
    }

    form.addEventListener('submit', event => {
      event.preventDefault();
      const query = input.value.trim();
      if (!query) return;
      history.replaceState(null, '', location.pathname + '?name=' + encodeURIComponent(query));
      run(query, true);
    });
    const initial = (new URLSearchParams(location.search).get('name') || '').trim().slice(0, 100);
    if (initial) {
      input.value = initial;
      run(initial, false);
    }
  });
})();
