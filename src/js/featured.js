/* Get-featured page: personalize by ?city=&state=, ?state= or ?listing=, and keep the previews in sync with the form. */
(() => {
  'use strict';
  const one = (selector, scope = document) => scope.querySelector(selector);
  const all = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));
  const plural = (n, noun, nouns) => n + ' ' + (n === 1 ? noun : (nouns || noun + 's'));
  const setText = (selector, text) => all(selector).forEach(el => { el.textContent = text; });

  document.addEventListener('DOMContentLoaded', async () => {
    const page = one('.sell-page');
    const form = one('#featuredForm');
    if (!page || !form) return;
    const basePath = document.body.dataset.basePath || '';
    const primary = (page.dataset.primaryService || '').toLowerCase();
    const noun = page.dataset.noun || 'listing';
    const field = name => form.elements.namedItem(name);
    const previews = all('.placement-comparison .card');
    const defaults = new Map();
    for (const el of all('[data-preview]')) defaults.set(el, el.innerHTML);
    const note = one('[data-example-note]');
    const noteDefault = note ? note.textContent : '';

    const fill = (key, text) => {
      for (const el of all('[data-preview="' + key + '"]')) {
        if (text) el.textContent = text;
        else el.innerHTML = defaults.get(el);
      }
    };
    const corporate = new Set(['inc', 'llc', 'co', 'corp', 'company', 'the', 'and', 'of', 'ltd']);
    const initials = name => name.replace(/&/g, ' ').split(/[\s,.-]+/)
      .filter(w => w && !corporate.has(w.toLowerCase()) && /[A-Za-z0-9]/.test(w)).slice(0, 2)
      .map(w => w.replace(/[^A-Za-z0-9]/g, '').charAt(0).toUpperCase()).join('');
    const live = () => {
      const name = field('business_name').value.trim();
      fill('name', name);
      fill('initials', name ? initials(name) : '');
      const city = field('city').value.trim();
      const state = field('state').value.trim().toUpperCase();
      fill('location', city ? city + (state ? ', ' + state : '') : '');
      fill('phone', field('phone').value.trim());
    };
    form.addEventListener('input', live);
    window.addEventListener('pageshow', live);

    const index = await window.directoryIndex();
    if (!index) return;

    const services = entry => String(entry.services || '').split(',').map(s => s.trim()).filter(Boolean);
    const offers = entry => services(entry).some(s => s.toLowerCase() === primary);
    const stateNameOf = code => (index.find(e => e.state === code) || {}).stateName || code;

    function coverage(market) {
      const inState = index.filter(e => e.state === market.state);
      const stateCities = new Set(inState.map(e => e.city)).size;
      const values = { state: inState.length, stateCities };
      if (market.city) {
        const inCity = inState.filter(e => e.citySlug === market.citySlug);
        values.city = inCity.length;
        values.cityPrimary = inCity.filter(offers).length;
      }
      return values;
    }

    function showMarket(market) {
      const values = coverage(market);
      const stateName = stateNameOf(market.state);
      const label = market.city || stateName;
      setText('[data-market-city]', market.city || '');
      setText('[data-market-state]', stateName);
      setText('[data-market-name]', market.city ? market.city + ', ' + market.state : stateName);
      for (const [key, value] of Object.entries(values)) setText('[data-value="' + key + '"]', String(value));
      all('tr[data-row="city"]').forEach(row => { row.hidden = !market.city; });
      const link = one('[data-market-link]');
      if (link) {
        link.href = basePath + '/' + market.state.toLowerCase() + '/' + (market.city ? market.citySlug + '/' : '');
        link.textContent = 'View ' + label + ' results';
      }
      return { values, label, stateName };
    }

    function personalize(market) {
      const { values, label, stateName } = showMarket(market);
      one('[data-market-title]').textContent = 'Get your business featured in ' + label + '.';
      let lede;
      if (market.city) {
        const n = values.city;
        const p = values.cityPrimary;
        lede = market.city + ' currently has ' + plural(n, noun + ' listing');
        if (p && p === n) lede += n === 1 ? '. It lists ' + primary + '.' : ', all of which list ' + primary + '.';
        else if (p) lede += ', including ' + p + ' that ' + (p === 1 ? 'lists ' : 'list ') + primary + '.';
        else lede += '.';
      } else {
        lede = stateName + ' currently has ' + plural(values.state, noun + ' listing') + ' across ' + plural(values.stateCities, 'city', 'cities') + '.';
      }
      one('[data-market-lede]').textContent = lede;
      for (const cta of all('[data-market-cta] span')) cta.textContent = 'Request ' + label + ' pricing';
      one('[data-market-submit]').textContent = 'Request ' + label + ' pricing';
      if (market.city && !field('city').value) field('city').value = market.city;
      if (!field('state').value) field('state').value = market.state;
    }

    const params = new URLSearchParams(location.search);
    const listingId = params.get('listing');
    const citySlug = (params.get('city') || '').toLowerCase();
    const stateCode = (params.get('state') || '').toUpperCase();
    const listing = listingId ? index.find(e => e.id === listingId) : null;

    if (listing) {
      personalize({ city: listing.city, citySlug: listing.citySlug, state: listing.state });
      const picked = one('[data-picked]');
      const idField = field('listing_id');
      const nameField = field('listing_name');
      const apply = () => {
        idField.value = listing.id;
        nameField.value = listing.name;
        idField.disabled = nameField.disabled = false;
        if (!field('business_name').value) field('business_name').value = listing.name;
        if (listing.phone && !field('phone').value) field('phone').value = listing.phone;
        const tags = services(listing);
        for (const list of all('[data-preview="services"]')) {
          list.replaceChildren(...tags.map(s => {
            const li = document.createElement('li');
            li.textContent = s;
            if (s.toLowerCase() === primary) li.className = 'is-match';
            return li;
          }));
        }
        fill('intro', listing.description || '');
        for (const card of previews) {
          for (const btn of all('.btn.outline', card)) {
            if (/website/i.test(btn.textContent)) btn.hidden = !listing.website;
          }
        }
        if (note) note.textContent = 'Preview using the public details of ' + listing.name + '. Not live on the site. No businesses shown here have purchased placement.';
        live();
      };
      one('[data-picked-name]').textContent = listing.name;
      one('[data-picked-location]').textContent = listing.city + ', ' + listing.state;
      picked.hidden = false;
      apply();
      one('[data-picked-continue]').addEventListener('click', () => {
        picked.hidden = true;
        field('email').focus();
      });
      one('[data-picked-change]').addEventListener('click', () => {
        picked.hidden = true;
        idField.value = nameField.value = '';
        idField.disabled = nameField.disabled = true;
        field('business_name').value = '';
        field('phone').value = '';
        for (const [el, html] of defaults) el.innerHTML = html;
        for (const card of previews) all('.btn.outline', card).forEach(btn => { btn.hidden = false; });
        if (note) note.textContent = noteDefault;
        history.replaceState(null, '', location.pathname + '#request');
        live();
        field('business_name').focus();
      });
    } else if (citySlug && stateCode) {
      const entry = index.find(e => e.citySlug === citySlug && e.state === stateCode);
      if (entry) personalize({ city: entry.city, citySlug, state: stateCode });
    } else if (stateCode && index.some(e => e.state === stateCode)) {
      personalize({ state: stateCode });
    }

    // Typing a covered city updates the coverage table without changing the headline.
    const watchMarket = () => {
      const city = window.directoryNormalize(field('city').value);
      const state = field('state').value.trim().toUpperCase();
      if (!city || state.length !== 2) return;
      const entry = index.find(e => e.state === state && window.directoryNormalize(e.city) === city);
      if (entry) showMarket({ city: entry.city, citySlug: entry.citySlug, state });
    };
    field('city').addEventListener('change', watchMarket);
    field('state').addEventListener('change', watchMarket);
  });
})();
