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

  async function loadIndex() {
    try {
      const response = await fetch(basePath + '/search-index.json');
      if (!response.ok) return null;
      const data = await response.json();
      return Array.isArray(data) ? data : [];
    } catch (error) {
      return null;
    }
  }

  function link(href, text) {
    const a = document.createElement('a');
    a.className = 'textlink';
    a.href = href;
    a.textContent = text;
    return a;
  }

  document.addEventListener('DOMContentLoaded', async function() {
    const input = one('#search');
    if (!input) return;
    input.addEventListener('input', () => input.setCustomValidity(''));
    input.form.addEventListener('submit', event => {
      input.value = input.value.trim();
      if (!normalize(input.value)) {
        event.preventDefault();
        input.setCustomValidity('Enter a city, state, ZIP, business name or service.');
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
    const title = one('#result-title');
    title.textContent = 'Results for “' + query + '”';
    document.title = title.textContent + ' | ' + one('.brand').textContent.trim();
    const pane = one('#matches');
    const status = one('#result-count');
    const links = one('#result-links');
    const more = one('#more');

    const entries = await loadIndex();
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
    const serviceNames = [...new Set(entries.flatMap(e => String(e.services).split(',').map(s => s.trim()).filter(Boolean)))];
    const service = serviceNames.find(name => normalize(name) === q);
    const cityHits = pool.filter(e => normalize(e.city) === q);
    let matches;
    if (stateMatch) matches = pool;
    else if (service) matches = pool.filter(e => String(e.services).split(',').map(s => s.trim()).includes(service));
    else if (cityHits.length) matches = cityHits;
    else {
      const words = q.split(' ');
      matches = pool.filter(e => {
        const text = normalize([e.name, e.city, e.state, e.stateName, e.zip, e.services].join(' '));
        return words.every(word => text.includes(word));
      });
    }
    matches.sort((a, b) => (b.featured - a.featured) || a.name.localeCompare(b.name, 'en'));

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
    links.hidden = !links.children.length;

    const where = scope ? ' in ' + scope.name : '';
    const order = matches.some(m => m.featured) ? 'Featured first, then alphabetical' : 'Alphabetical order';
    status.textContent = matches.length
      ? plural(matches.length, 'listing') + where + ' · ' + order
      : 'No listings matched' + where + '. Try a nearby city, a state, a company name or a shorter search.';
    if (!matches.length) return;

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
        if (entry.featured) {
          one('[data-featured]', item).hidden = false;
          one('.card', item).classList.add('is-featured');
        }
        const profile = one('[data-profile]', item);
        profile.href = url;
        profile.setAttribute('aria-label', 'View profile for ' + entry.name);
        one('[data-address]', item).textContent = entry.city + ', ' + entry.state + (entry.zip ? ' ' + entry.zip : '');
        const tags = one('.tags', item);
        for (const s of String(entry.services).split(',').map(x => x.trim()).filter(Boolean)) {
          const tag = document.createElement('li');
          tag.textContent = s;
          tags.append(tag);
        }
        if (!tags.children.length) tags.remove();
        const phone = one('[data-phone]', item);
        if (entry.phone) {
          phone.href = telHref(entry.phone);
          one('span', phone).textContent = entry.phone;
          phone.setAttribute('aria-label', 'Call ' + entry.name + ' at ' + entry.phone);
        } else phone.remove();
        pane.append(item);
      }
      displayed += batch.length;
      more.hidden = displayed >= matches.length;
      if (!more.hidden) more.textContent = 'Show more (' + (matches.length - displayed) + ' remaining)';
      if (previous) one('[data-name]', pane.children[previous]).focus();
    }
    more.addEventListener('click', renderBatch);
    renderBatch();
  });
})();
