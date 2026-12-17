/* Home page search. A GET to /?q= always has a shareable URL. Never insert user input as HTML. */
(function() {
  'use strict';
  const one = (selector, scope = document) => scope.querySelector(selector);
  const plural = (n, noun, nouns) => n + ' ' + (n === 1 ? noun : (nouns || noun + 's'));
  const normalize = window.directoryNormalize || (v => String(v || '').toLowerCase().trim());
  const basePath = (document.body && document.body.dataset.basePath) || '';
  const corporate = new Set(['inc', 'llc', 'co', 'corp', 'company', 'the', 'and', 'of', 'ltd']);

  function initials(name) {
    const words = String(name || '').replace(/&/g, ' ').split(/[\s,.-]+/).filter(Boolean);
    if (words[0] && /^[A-Z]{2,3}$/.test(words[0])) return words[0];
    return words.filter(w => !corporate.has(w.toLowerCase()) && /[A-Za-z0-9]/.test(w)).slice(0, 2)
      .map(w => w.replace(/[^A-Za-z0-9]/g, '').charAt(0).toUpperCase()).join('');
  }

  function telHref(phone) {
    const digits = String(phone || '').replace(/\D/g, '');
    return 'tel:' + (digits.length === 10 ? '+1' + digits : digits);
  }

  function link(href, text) {
    const a = document.createElement('a');
    a.className = 'textlink';
    a.href = href;
    a.textContent = text;
    return a;
  }

  function serviceList(entry) {
    return String(entry.services || '').split(',').map(s => s.trim()).filter(Boolean);
  }

  // Suggest real directory locations and businesses as the visitor types.
  function suggest(input) {
    const list = input.list;
    if (!list) return;
    let filled = false;
    const fill = () => {
      if (filled) return;
      filled = true;
      window.directoryIndex().then(entries => {
        if (!entries) return;
        const seen = new Set();
        const options = [];
        const add = value => {
          if (seen.has(value)) return;
          seen.add(value);
          const option = document.createElement('option');
          option.value = value;
          options.push(option);
        };
        for (const e of entries) add(e.city + ', ' + e.state);
        for (const e of entries) add(e.stateName);
        for (const e of entries) add(e.name);
        list.replaceChildren(...options);
      });
    };
    input.addEventListener('focus', fill, { once: true });
    input.addEventListener('input', fill, { once: true });
  }

  document.addEventListener('DOMContentLoaded', async function() {
    const input = one('#search');
    if (!input) return;
    suggest(input);
    input.addEventListener('input', () => input.setCustomValidity(''));
    input.form.addEventListener('submit', event => {
      input.value = input.value.trim();
      if (!normalize(input.value)) {
        event.preventDefault();
        input.setCustomValidity('Enter a city, ZIP code, business name or state.');
        input.reportValidity();
      }
    });

    const query = (new URLSearchParams(location.search).get('q') || '').trim().slice(0, 100);
    if (!query) return;

    document.body.classList.add('searching');
    input.value = query;
    one('.hero h1').textContent = 'Search the directory';
    const section = one('.results');
    section.hidden = false;
    const primary = (section.dataset.primary || '').toLowerCase();
    const title = one('#result-title');
    title.textContent = 'Results for “' + query + '”';
    document.title = title.textContent + ' | ' + one('.brand').textContent.trim();
    const pane = one('#matches');
    const status = one('#result-count');
    const links = one('#result-links');
    const more = one('#more');

    const entries = await window.directoryIndex();
    if (entries === null) {
      status.textContent = 'The search index could not load. Refresh the page or browse by state.';
      return;
    }
    if (!entries.length) {
      status.textContent = 'No listings are published yet. Check back soon.';
      return;
    }

    const states = [];
    for (const e of entries) {
      if (!states.some(s => s.code === e.state)) states.push({ code: e.state, name: e.stateName || e.state });
    }
    let q = normalize(query);
    const stateMatch = states.find(s => normalize(s.code) === q || normalize(s.name) === q);
    let scope = stateMatch || null;
    if (!scope) {
      for (const s of states) {
        for (const label of [s.name, s.code]) {
          const suffix = ' ' + normalize(label);
          if (q.endsWith(suffix) && q.length > suffix.length) {
            scope = s;
            q = q.slice(0, -suffix.length).trim();
            break;
          }
        }
        if (scope) break;
      }
    }

    const pool = scope ? entries.filter(e => e.state === scope.code) : entries;
    const serviceNames = [...new Set(entries.flatMap(serviceList))];
    const service = serviceNames.find(name => normalize(name) === q);
    const cityHits = pool.filter(e => normalize(e.city) === q);
    let matches;
    if (stateMatch) matches = pool;
    else if (service) matches = pool.filter(e => serviceList(e).includes(service));
    else if (cityHits.length) matches = cityHits;
    else {
      const words = q.split(' ');
      matches = pool.filter(e => {
        const text = normalize([e.name, e.city, e.state, e.stateName, e.zip, e.services].join(' '));
        return words.every(word => text.includes(word));
      });
    }
    const matchName = (service || primary).toLowerCase();
    const relevant = e => serviceList(e).some(s => s.toLowerCase() === matchName);
    const oneCity = !service && cityHits.length && new Set(cityHits.map(e => e.state + '|' + e.citySlug)).size === 1;
    const locatedCity = oneCity ? cityHits[0] : null;
    let found = null;
    if (locatedCity) found = locatedCity;
    else if (!service && !stateMatch && /^\d{5}$/.test(q) && matches.length) {
      const same = matches.every(e => e.citySlug === matches[0].citySlug && e.state === matches[0].state);
      if (same) found = matches[0];
    } else if (stateMatch) found = { state: stateMatch.code, stateName: stateMatch.name, city: '' };
    const nameSearch = !service && !found && matches.some(e => normalize(e.name).includes(q));
    matches.sort((a, b) => {
      const nameRank = nameSearch ? (normalize(b.name).includes(q) - normalize(a.name).includes(q)) : 0;
      return nameRank || (b.featured - a.featured) || (relevant(b) - relevant(a)) || a.name.localeCompare(b.name, 'en');
    });

    if (stateMatch) {
      links.append(link(basePath + '/' + stateMatch.code.toLowerCase() + '/', 'Open the ' + stateMatch.name + ' directory by city'));
    } else if (cityHits.length && !service) {
      const seen = new Set();
      for (const e of cityHits) {
        const key = e.state + '|' + e.city;
        if (seen.has(key)) continue;
        seen.add(key);
        links.append(link(basePath + '/' + e.state.toLowerCase() + '/' + e.citySlug + '/', 'See the ' + e.city + ', ' + e.state + ' page'));
      }
    }

    const where = found && found.city ? ' in ' + found.city + ', ' + found.state : (scope ? ' in ' + scope.name : '');
    const grouped = Boolean(found) && !nameSearch;
    const featuredFirst = matches.some(m => m.featured);
    const byService = !grouped && matchName && !service && matches.some(relevant) && !matches.every(relevant);
    const sorted = (featuredFirst ? 'Featured first, then ' : '') +
      (byService ? (featuredFirst ? 'businesses' : 'Businesses') + ' that list ' + matchName + ', then alphabetical' : (featuredFirst ? 'alphabetical' : 'Alphabetical order'));
    if (!matches.length) {
      status.textContent = 'We don’t have listings matching “' + query + '”' + where + ' yet. Try a nearby city, a ZIP code, a business name or a shorter search.';
      // Point to real coverage: the state named in the search, or the busiest cities overall.
      const counts = new Map();
      for (const e of (scope ? pool : entries)) {
        const key = e.state + '|' + e.city;
        counts.set(key, (counts.get(key) || { e, n: 0 }));
        counts.get(key).n++;
      }
      const top = [...counts.values()].sort((a, b) => b.n - a.n).slice(0, 4);
      if (scope) links.append(link(basePath + '/' + scope.code.toLowerCase() + '/', 'Browse all ' + scope.name + ' cities'));
      const label = document.createElement('span');
      label.className = 'muted';
      label.textContent = scope ? 'Most listings in ' + scope.name + ':' : 'Cities with the most listings:';
      if (top.length) links.append(label);
      for (const { e, n } of top) {
        links.append(link(basePath + '/' + e.state.toLowerCase() + '/' + e.citySlug + '/', e.city + ', ' + e.state + ' (' + plural(n, 'listing') + ')'));
      }
      links.hidden = !links.children.length;
      return;
    }
    links.hidden = !links.children.length;
    status.textContent = plural(matches.length, 'listing') + where + (grouped ? '' : ' · ' + sorted);

    if (grouped) {
      document.body.classList.add('located');
      const sidebar = one('.search-sidebar');
      const noun = section.dataset.noun || 'contractor';
      const placeName = found.city || found.stateName || found.state;
      one('[data-local-title]').textContent = 'Explore ' + placeName;
      one('[data-local-text]').textContent = found.city
        ? 'Browse local ' + noun + 's and filter by the services you need.'
        : 'Browse every listed city in ' + placeName + ' and filter by service.';
      const local = one('[data-local-link]');
      local.href = basePath + '/' + found.state.toLowerCase() + '/' + (found.city ? found.citySlug + '/' : '');
      local.textContent = 'View ' + placeName + ' directory';
      sidebar.hidden = false;
      const altLinks = one('[data-alt-links]');
      one('[data-alt-title]').textContent = found.city ? 'Looking outside ' + found.city + '?' : 'Looking in a different state?';
      const counts = new Map();
      for (const e of entries) {
        if (e.state !== found.state || (found.city && e.citySlug === found.citySlug)) continue;
        if (!counts.has(e.citySlug)) counts.set(e.citySlug, { e, n: 0 });
        counts.get(e.citySlug).n++;
      }
      for (const { e, n } of [...counts.values()].sort((a, b) => b.n - a.n).slice(0, 6)) {
        altLinks.append(link(basePath + '/' + e.state.toLowerCase() + '/' + e.citySlug + '/', e.city + ' (' + plural(n, 'listing') + ')'));
      }
      if (found.city) altLinks.append(link(basePath + '/' + found.state.toLowerCase() + '/', 'Browse all ' + (found.stateName || found.state) + ' cities'));
      altLinks.append(link(basePath + '/#states', 'Browse all states'));
      one('.search-alternatives').hidden = false;
      const other = one('.other-states');
      if (other) other.hidden = true;
    }

    const buckets = {};
    if (grouped) {
      const headingFor = (text, n) => (n === 1 ? String(text).replace(/\bcontractors\b/g, 'contractor') : text) + ' (' + n + ')';
      const make = (key, title, note) => {
        const group = document.createElement('div');
        group.className = 'group';
        group.hidden = true;
        const head = document.createElement('div');
        head.className = 'group-head';
        const h = document.createElement('h3');
        h.textContent = title;
        head.append(h);
        if (note) {
          const p = document.createElement('p');
          p.textContent = note;
          head.append(p);
        }
        const cards = document.createElement('div');
        cards.className = 'cards';
        group.append(head, cards);
        pane.append(group);
        return { group, cards };
      };
      const primaryCount = matches.filter(e => e.primary).length;
      const relatedCount = matches.length - primaryCount;
      if (primaryCount) buckets.primary = make('primary', headingFor(section.dataset.primaryHeading || 'Matching contractors', primaryCount), '');
      const relatedNote = relatedCount === 1
        ? String(section.dataset.relatedNote || '').replace('These businesses list', 'This business lists')
        : (section.dataset.relatedNote || '');
      if (relatedCount) buckets.related = make('related', headingFor(section.dataset.relatedHeading || 'Other contractors', relatedCount), relatedNote);
    }

    let displayed = 0;
    function renderBatch() {
      const batch = matches.slice(displayed, displayed + 8);
      const previous = displayed;
      for (const entry of batch) {
        const item = one('#hit').content.cloneNode(true);
        const url = basePath + '/listing/' + entry.id + '/';
        const name = one('[data-name]', item);
        name.href = url;
        name.textContent = entry.name;
        one('[data-initials]', item).textContent = initials(entry.name);
        one('.card', item).dataset.listing = entry.id;
        if (entry.licenseVerified) one('[data-license]', item).hidden = false;
        else one('[data-license]', item).remove();
        if (entry.featured) {
          one('[data-featured]', item).hidden = false;
          one('.card', item).classList.add('is-featured');
          if (entry.description) {
            const intro = one('[data-intro]', item);
            intro.textContent = entry.description.length > 220 ? entry.description.slice(0, 217) + '…' : entry.description;
            intro.hidden = false;
          }
        }
        const profile = one('[data-profile]', item);
        profile.href = url;
        profile.setAttribute('aria-label', 'View profile for ' + entry.name);
        one('[data-address]', item).textContent = entry.city + ', ' + entry.state + (entry.zip ? ' ' + entry.zip : '');
        const tags = one('.tags', item);
        for (const s of serviceList(entry)) {
          const tag = document.createElement('li');
          tag.textContent = s;
          if (s.toLowerCase() === matchName) tag.className = 'is-match';
          tags.append(tag);
        }
        if (!tags.children.length) tags.remove();
        const phone = one('[data-phone]', item);
        if (entry.phone) {
          phone.href = telHref(entry.phone);
          one('span', phone).textContent = 'Call ' + entry.phone;
          phone.setAttribute('aria-label', 'Call ' + entry.name + ' at ' + entry.phone);
        } else phone.remove();
        const site = one('[data-website]', item);
        if (entry.website) {
          site.href = entry.website;
          site.setAttribute('aria-label', 'Website for ' + entry.name);
        } else site.remove();
        const bucket = grouped ? (entry.primary ? buckets.primary : buckets.related) : null;
        if (bucket) {
          bucket.group.hidden = false;
          bucket.cards.append(item);
        } else pane.append(item);
      }
      displayed += batch.length;
      more.hidden = displayed >= matches.length;
      if (!more.hidden) more.textContent = 'Show more (' + (matches.length - displayed) + ' remaining)';
      const shown = pane.querySelectorAll('.card');
      if (previous && shown[previous]) one('[data-name]', shown[previous]).focus();
    }
    more.addEventListener('click', renderBatch);
    renderBatch();
  });
})();
