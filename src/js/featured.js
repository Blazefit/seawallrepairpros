/* Get-featured page: personalize by ?listing=, ?city=&state= or ?state=, and keep the visitor's own preview cards in sync with the form. */
(() => {
  'use strict';
  const one = (selector, scope = document) => scope.querySelector(selector);
  const all = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));
  const plural = (n, noun, nouns) => n + ' ' + (n === 1 ? noun : (nouns || noun + 's'));
  const setText = (selector, text) => all(selector).forEach(el => { el.textContent = text; });
  const corporate = new Set(['inc', 'llc', 'co', 'corp', 'company', 'the', 'and', 'of', 'ltd']);
  const initials = name => name.replace(/&/g, ' ').split(/[\s,.-]+/)
    .filter(w => w && !corporate.has(w.toLowerCase()) && /[A-Za-z0-9]/.test(w)).slice(0, 2)
    .map(w => w.replace(/[^A-Za-z0-9]/g, '').charAt(0).toUpperCase()).join('');
  const tagItems = (list, primary) => list.map(s => {
    const li = document.createElement('li');
    li.textContent = s;
    if (s.toLowerCase() === primary) li.className = 'is-match';
    return li;
  });

  document.addEventListener('DOMContentLoaded', async () => {
    const page = one('.sell-page');
    const form = one('#featuredForm');
    if (!page || !form) return;
    const basePath = document.body.dataset.basePath || '';
    const primary = (page.dataset.primaryService || '').toLowerCase();
    const field = name => form.elements.namedItem(name);
    const mine = all('[data-mine]');
    const inMine = key => mine.flatMap(card => all('[data-preview="' + key + '"]', card));
    const defaults = new Map();
    for (const card of mine) for (const el of all('[data-preview]:not(img)', card)) defaults.set(el, el.innerHTML);
    const note = one('[data-example-note]');
    const fill = (key, text) => {
      for (const el of inMine(key)) {
        if (text) el.textContent = text;
        else el.innerHTML = defaults.get(el);
      }
    };
    const setCta = text => all('[data-market-cta] span').forEach(el => { el.textContent = text; });

    // Comparison: collapsed on small screens, always open on wider ones.
    const details = one('.compare-details');
    if (details) {
      const wide = window.matchMedia('(min-width: 46rem)');
      if (!wide.matches && location.hash !== '#compare') details.open = false;
      wide.addEventListener('change', () => { if (wide.matches) details.open = true; });
    }

    // Local-only logo and photo previews. Files never leave the browser.
    const urls = {};
    for (const input of all('[data-upload]')) {
      input.addEventListener('change', () => {
        const kind = input.dataset.upload;
        const file = input.files && input.files[0];
        if (urls[kind]) URL.revokeObjectURL(urls[kind]);
        urls[kind] = file && /^image\/(jpeg|png|webp)$/.test(file.type) ? URL.createObjectURL(file) : '';
        for (const img of inMine(kind)) {
          if (!img.dataset.default) img.dataset.default = img.getAttribute('src') || '';
          if (urls[kind]) img.src = urls[kind];
          else if (img.dataset.default) img.src = img.dataset.default;
          else img.removeAttribute('src');
          if (kind === 'logo') {
            img.hidden = !urls[kind];
            const mono = img.parentElement.querySelector('[data-preview="initials"]');
            if (mono) mono.hidden = Boolean(urls[kind]);
          }
          if (kind === 'photo') img.alt = urls[kind] ? 'Your project photo' : 'Illustrative waterfront image';
        }
      });
    }

    const live = () => {
      const name = field('business_name').value.trim();
      fill('name', name);
      fill('initials', name ? initials(name) : '');
      const city = field('city').value.trim();
      const state = field('state').value;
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
    const search = one('.search-preview');
    const top = search && search.dataset.state ? { city: search.dataset.city, citySlug: search.dataset.citySlug, state: search.dataset.state } : null;
    let market = top;
    let exclude = '';

    function renderOthers() {
      const box = one('[data-search-others]');
      const template = one('#standard-card');
      if (!box || !template || !market) return;
      const pool = index.filter(e => e.state === market.state && (!market.city || e.citySlug === market.citySlug) && e.id !== exclude && !e.featured);
      pool.sort((a, b) => (offers(b) - offers(a)) || a.name.localeCompare(b.name, 'en'));
      box.replaceChildren(...pool.slice(0, 2).map(entry => {
        const card = template.content.firstElementChild.cloneNode(true);
        one('[data-preview="name"]', card).textContent = entry.name;
        one('[data-preview="initials"]', card).textContent = initials(entry.name);
        one('[data-preview="location"]', card).textContent = entry.city + ', ' + entry.state;
        const tags = one('[data-preview="services"]', card);
        if (tags) {
          tags.replaceChildren(...tagItems(services(entry), primary));
          tags.hidden = !tags.children.length;
        }
        const phone = one('[data-preview="phone"]', card);
        if (phone) {
          phone.textContent = entry.phone || '';
          phone.closest('.btn').hidden = !entry.phone;
        }
        const site = one('[data-preview="website"]', card);
        if (site) site.hidden = !entry.website;
        return card;
      }));
      setText('[data-search-place]', market.city ? market.city + ', ' + market.state : stateNameOf(market.state));
    }

    function showMarket(next) {
      market = next;
      const inState = index.filter(e => e.state === next.state);
      const stateName = stateNameOf(next.state);
      const values = { state: inState.length, stateCities: new Set(inState.map(e => e.city)).size };
      let pool = inState;
      if (next.city) {
        pool = inState.filter(e => e.citySlug === next.citySlug);
        values.city = pool.length;
        values.cityPrimary = pool.filter(offers).length;
      }
      const label = next.city || stateName;
      setText('[data-market-city]', next.city || '');
      setText('[data-market-state]', stateName);
      setText('[data-market-name]', next.city ? next.city + ', ' + next.state : stateName);
      setText('[data-market-prefix]', 'Showing:');
      for (const [key, value] of Object.entries(values)) setText('[data-value="' + key + '"]', String(value));
      all('tr[data-row="city"]').forEach(row => { row.hidden = !next.city; });
      const p = pool.filter(offers).length;
      const sentence = one('[data-market-sentence]');
      if (sentence) {
        sentence.textContent = label + ' has ' + plural(pool.length, 'directory listing') +
          (next.city ? '' : ' across ' + plural(values.stateCities, 'city', 'cities')) +
          (p ? ', including ' + plural(p, 'business', 'businesses') + ' that ' + (p === 1 ? 'lists ' : 'list ') + primary : '') +
          '. Explore the current results to see the placement opportunity.';
      }
      const link = one('[data-market-link]');
      if (link) {
        link.href = basePath + '/' + next.state.toLowerCase() + '/' + (next.city ? next.citySlug + '/' : '');
        link.textContent = 'View ' + label + ' results';
      }
      renderOthers();
      return label;
    }

    let current = null;
    const lede = one('[data-market-lede]');
    const ledeDefault = lede.textContent;
    const titleFor = label => current ? 'See how ' + current.name + ' could appear in ' + label + '.' : 'Get your business featured in ' + label + '.';

    // overwrite: a choice the visitor just made replaces whatever the form holds.
    function personalize(next, overwrite) {
      const label = showMarket(next);
      one('[data-market-title]').textContent = titleFor(label);
      setCta('Request ' + label + ' pricing');
      if (next.city && (overwrite || !field('city').value)) field('city').value = next.city;
      if (overwrite || !field('state').value) field('state').value = next.state;
      live();
    }

    const picked = one('[data-picked]');
    const idField = field('listing_id');
    const nameField = field('listing_name');

    function loadListing(listing, overwrite) {
      current = listing;
      exclude = listing.id;
      lede.textContent = 'Preview your business above standard contractor listings in your local market.';
      idField.value = listing.id;
      nameField.value = listing.name;
      idField.disabled = nameField.disabled = false;
      if (overwrite || !field('business_name').value) field('business_name').value = listing.name;
      if (overwrite || !field('phone').value) field('phone').value = listing.phone || '';
      for (const [el, html] of defaults) if (el.dataset.preview === 'services' || el.dataset.preview === 'intro') el.innerHTML = html;
      const tags = services(listing);
      if (tags.length) for (const list of inMine('services')) list.replaceChildren(...tagItems(tags, primary));
      fill('intro', listing.description || '');
      for (const btn of inMine('website')) btn.hidden = !listing.website;
      if (note) note.textContent = 'Illustrative advertising preview using the public details of ' + listing.name + '. Photograph shown for demonstration purposes.';
      one('[data-picked-name]').textContent = listing.name;
      one('[data-picked-location]').textContent = listing.city + ', ' + listing.state;
      picked.hidden = false;
      personalize({ city: listing.city, citySlug: listing.citySlug, state: listing.state }, overwrite);
    }

    one('[data-picked-continue]').addEventListener('click', () => {
      picked.hidden = true;
      field('email').focus();
    });
    function clearListing() {
      picked.hidden = true;
      current = null;
      idField.value = nameField.value = '';
      idField.disabled = nameField.disabled = true;
      field('business_name').value = '';
      field('phone').value = '';
      for (const [el, html] of defaults) el.innerHTML = html;
      for (const btn of inMine('website')) btn.hidden = false;
      if (note) note.textContent = page.dataset.note;
      lede.textContent = ledeDefault;
      exclude = '';
      if (market) one('[data-market-title]').textContent = titleFor(market.city || stateNameOf(market.state));
      renderOthers();
      history.replaceState(null, '', location.pathname + location.hash);
      live();
    }
    one('[data-picked-change]').addEventListener('click', () => {
      clearListing();
      history.replaceState(null, '', location.pathname + '#request');
      field('business_name').focus();
    });

    const params = new URLSearchParams(location.search);
    const listingId = params.get('listing');
    const citySlug = (params.get('city') || '').toLowerCase();
    const stateCode = (params.get('state') || '').toUpperCase();
    const listing = listingId ? index.find(e => e.id === listingId) : null;

    if (listing) {
      loadListing(listing, false);
    } else if (citySlug && stateCode) {
      const entry = index.find(e => e.citySlug === citySlug && e.state === stateCode);
      if (entry) personalize({ city: entry.city, citySlug, state: stateCode });
    } else if (stateCode && index.some(e => e.state === stateCode)) {
      personalize({ state: stateCode });
    }
    if (market === top) renderOthers();

    // Customize panel: look up an existing listing in the directory index, or use a typed name.
    const customize = one('.customize');
    if (customize) {
      customize.hidden = false;
      const opener = one('.customize-preview', customize);
      const panel = one('#preview-editor');
      const lookup = one('#preview-business');
      const results = one('[data-lookup-results]');
      opener.addEventListener('click', () => {
        const open = opener.getAttribute('aria-expanded') !== 'true';
        opener.setAttribute('aria-expanded', String(open));
        panel.hidden = !open;
        if (open) lookup.focus();
      });
      const choose = entry => {
        results.hidden = true;
        lookup.value = entry.name;
        loadListing(entry, true);
        history.replaceState(null, '', location.pathname + '?listing=' + encodeURIComponent(entry.id));
      };
      const useName = name => {
        results.hidden = true;
        if (current) clearListing();
        field('business_name').value = name;
        live();
      };
      const option = (text, detail, action) => {
        const li = document.createElement('li');
        const button = document.createElement('button');
        button.type = 'button';
        const strong = document.createElement('strong');
        strong.textContent = text;
        button.append(strong);
        if (detail) {
          const span = document.createElement('span');
          span.textContent = detail;
          button.append(span);
        }
        button.addEventListener('click', action);
        li.append(button);
        return li;
      };
      const matchesFor = q => index.filter(e => window.directoryNormalize(e.name).includes(q)).slice(0, 5);
      lookup.addEventListener('input', () => {
        const typed = lookup.value.trim();
        const q = window.directoryNormalize(typed);
        if (q.length < 2) {
          results.hidden = true;
          return;
        }
        const items = matchesFor(q).map(entry => option(entry.name, entry.city + ', ' + entry.state, () => choose(entry)));
        items.push(option('Use “' + typed + '”', 'Not listed yet? Preview with this name.', () => useName(typed)));
        results.replaceChildren(...items);
        results.hidden = false;
      });
      lookup.addEventListener('keydown', event => {
        if (event.key !== 'Enter') return;
        event.preventDefault();
        const typed = lookup.value.trim();
        const q = window.directoryNormalize(typed);
        if (!q) return;
        const first = matchesFor(q)[0];
        if (first) choose(first);
        else useName(typed);
      });
    }

    // Market picker: a covered city or ZIP updates coverage, previews, form and CTA.
    const picker = one('[data-market-form]');
    if (picker) {
      picker.hidden = false;
      const input = one('#market-search', picker);
      const error = one('.market-error', picker);
      const cities = new Map();
      for (const e of index) cities.set(e.city + ', ' + e.state, e);
      one('#market-cities').replaceChildren(...[...cities.keys()].sort().map(label => {
        const opt = document.createElement('option');
        opt.value = label;
        return opt;
      }));
      const resolve = raw => {
        const text = raw.trim();
        if (/^\d{5}$/.test(text)) return index.find(e => String(e.zip || '').slice(0, 5) === text);
        const parts = text.split(',');
        const city = window.directoryNormalize(parts[0]);
        const st = (parts[1] || '').trim().toUpperCase();
        return index.find(e => window.directoryNormalize(e.city) === city && (!st || e.state === st || window.directoryNormalize(e.stateName) === window.directoryNormalize(st)));
      };
      picker.addEventListener('submit', event => {
        event.preventDefault();
        if (!input.value.trim()) return;
        const entry = resolve(input.value);
        error.hidden = Boolean(entry);
        if (entry) personalize({ city: entry.city, citySlug: entry.citySlug, state: entry.state }, true);
      });
    }

    // Switch between the side-by-side comparison and an example results page.
    const toggle = one('.view-toggle');
    if (toggle) {
      toggle.hidden = false;
      const buttons = all('[data-show]', toggle);
      for (const button of buttons) {
        button.addEventListener('click', () => {
          for (const b of buttons) b.setAttribute('aria-pressed', String(b === button));
          for (const view of all('[data-view]')) view.hidden = view.dataset.view !== button.dataset.show;
        });
      }
    }

    // Typing a covered city updates the coverage figures and example results without changing the headline.
    const watchMarket = () => {
      const city = window.directoryNormalize(field('city').value);
      const state = field('state').value;
      if (!city || !state) return;
      const entry = index.find(e => e.state === state && window.directoryNormalize(e.city) === city);
      if (entry) showMarket({ city: entry.city, citySlug: entry.citySlug, state });
    };
    field('city').addEventListener('change', watchMarket);
    field('state').addEventListener('change', watchMarket);
  });
})();
