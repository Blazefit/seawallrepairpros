/* Shared progressive enhancements. Core cards, contacts and forms are plain HTML. */
(() => {
  'use strict';
  const one = (selector, scope = document) => scope.querySelector(selector);
  const all = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));
  const { root, domain } = document.body.dataset;
  const local = location.protocol === 'file:';
  const publicSite = new URL(domain);
  const onProduction = location.protocol === 'https:' &&
    [publicSite.hostname, 'www.' + publicSite.hostname].includes(location.hostname);

  function localPath(path) {
    return root + path + (local ? 'index.html' : '');
  }

  // Preserve directory-style production routes while supporting an unzipped file preview.
  if (local) {
    for (const link of all('a[href]')) {
      const url = new URL(link.href);
      if (url.protocol === 'file:' && url.pathname.endsWith('/')) {
        url.pathname += 'index.html';
        link.href = url.href;
      }
    }
    for (const form of all('form[role="search"]')) form.action = localPath('');
  }

  const menu = one('.mobile-nav');
  document.addEventListener('click', event => {
    if (!menu.contains(event.target) || event.target.closest('a')) menu.open = false;
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.open) {
      menu.open = false;
      one('summary', menu).focus();
    }
  });

  // Avoid a duplicate mobile action while its original control is on screen.
  const dock = one('.dock');
  if (dock && 'IntersectionObserver' in window) {
    const visible = new Set();
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting) visible.add(entry.target);
        else visible.delete(entry.target);
      }
      dock.hidden = visible.size > 0;
    });
    all(dock.dataset.watch).forEach(el => observer.observe(el));
  }

  const normalize = value => value.toLowerCase().normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '').replace(/\bft\.?\s+/g, 'fort ')
    .replace(/\bst\.?\s+/g, 'saint ').replace(/\s*&\s*/g, ' and ')
    .replace(/[^a-z0-9]+/g, ' ').trim();
  function plural(n, noun) {
    return n + ' ' + noun + (n === 1 ? '' : 's');
  }

  // A GET search always has a shareable URL. Never insert user input as HTML.
  const input = one('#search');
  const query = (new URLSearchParams(location.search).get('q') || '').trim().slice(0, 100);
  if (input) {
    input.addEventListener('input', () => input.setCustomValidity(''));
    input.form.addEventListener('submit', event => {
      input.value = input.value.trim();
      if (!normalize(input.value)) {
        event.preventDefault();
        input.setCustomValidity('Enter a city, ZIP, business name or service.');
        input.reportValidity();
      }
    });
    if (query) showResults();
  }

  function showResults() {
    document.body.classList.add('searching');
    input.value = query;
    one('.hero h1').textContent = 'Search the directory';
    one('.results').hidden = false;
    one('#result-title').textContent = 'Results for “' + query + '”';
    document.title = one('#result-title').textContent + ' | ' + one('.brand').textContent.trim();
    const pane = one('#matches');
    const status = one('#result-count');
    const more = one('#more');
    const state = all('[data-code]').find(el =>
      [el.dataset.code, el.firstChild.textContent].some(x => normalize(x) === normalize(query)));
    if (state && state.dataset.code !== 'FL') {
      status.textContent = 'Open the state directory to see its listings.';
      pane.append(state.cloneNode(true));
      return;
    }
    if (typeof directoryIndex === 'undefined') {
      status.textContent = 'The search index could not load. Refresh the page or browse by state.';
      return;
    }

    const {entries, services} = directoryIndex;
    const q = normalize(query).replace(/ (?:fl|florida)$/, '');
    const serviceID = services.findIndex(name => normalize(name) === q);
    const words = q.split(' ');
    const exactCity = entries.some(entry => normalize(entry.city) === q);
    const matches = entries.filter(entry => {
      if (!q) return false;
      if (state) return true;
      if (serviceID !== -1) return entry.services.includes(serviceID);
      if (exactCity) return normalize(entry.city) === q;
      const available = entry.services.map(id => services[id]);
      const text = normalize([entry.name, entry.city, entry.zip, ...available].join(' '));
      return words.every(word => text.includes(word));
    });
    matches.sort((a,b) => a.name.localeCompare(b.name, 'en'));
    status.textContent = matches.length ? plural(matches.length, 'Florida listing') + ' · Alphabetical order' :
      'No Florida listings matched. Try a nearby city, a company name or a shorter search.';
    if (!matches.length) {
      const nearby = document.createElement('a');
      nearby.className = 'textlink';
      nearby.href = localPath('fl/');
      nearby.textContent = 'Browse Florida cities';
      pane.append(nearby);
      return;
    }
    let displayed = 0;
    function renderBatch() {
      const batch = matches.slice(displayed, displayed + 8);
      const previous = displayed;
      for (const entry of batch) {
        const item = one('#hit').content.cloneNode(true);
        const url = entry.path === input.dataset.profile ? localPath(entry.path) : publicSite.origin + '/' + entry.path;
        const name = one('[data-name]', item);
        name.href = url;
        name.textContent = entry.name;
        const details = one('[data-profile]', item);
        details.href = url;
        details.setAttribute('aria-label', 'View profile for ' + entry.name);
        one('[data-address]', item).textContent = entry.city + ', FL ' + entry.zip;
        const tags = one('.tags', item);
        for (const id of entry.services) {
          const tag = document.createElement('li');
          tag.textContent = services[id];
          tags.append(tag);
        }
        const phone = one('[data-phone]', item);
        if (entry.phone) {
          const label = entry.phone.replace(/^(\d{3})(\d{3})(\d{4})$/, '($1) $2-$3');
          phone.href = 'tel:+1' + entry.phone;
          one('span', phone).textContent = label;
          phone.setAttribute('aria-label', 'Call ' + entry.name + ' at ' + label);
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
  }

  const cityInput = one('#city-search');
  if (cityInput) {
    const towns = all('[data-town]');
    const filterTowns = () => {
      const q = normalize(cityInput.value);
      let shown = 0;
      for (const town of towns) {
        town.hidden = !/^\d/.test(q) && !normalize(town.dataset.town).includes(q);
        if (!town.hidden) shown++;
      }
      one('#city-count').textContent = shown === 1 ? '1 city' : shown + ' cities';
      one('.empty').hidden = shown > 0;
    };
    cityInput.addEventListener('input', filterTowns);
    window.addEventListener('pageshow', filterTowns);
    cityInput.form.addEventListener('submit', event => {
      const exact = towns.find(el => normalize(el.dataset.town) === normalize(cityInput.value));
      if (exact) {
        event.preventDefault();
        location.assign(exact.href);
      }
    });
  }

  const filter = one('#service-filter');
  if (filter) {
    one('.filter').hidden = false;
    const update = () => {
      let shown = 0;
      for (const card of all('[data-services]')) {
        card.hidden = filter.value !== 'all' && !card.dataset.services.split(' ').includes(filter.value);
        if (!card.hidden) shown++;
      }
      one('#contractors').textContent = plural(shown, 'contractor');
    };
    filter.addEventListener('change', update);
    window.addEventListener('pageshow', update);
  }

  const modal = one('#claim');
  if (modal && typeof modal.showModal === 'function') {
    const trigger = one('[data-claim]');
    one('[data-fallback]').hidden = true;
    trigger.hidden = false;
    trigger.addEventListener('click', () => {
      modal.showModal();
      modal.scrollTop = 0;
    });
    one('.close', modal).addEventListener('click', () => modal.close());
    modal.addEventListener('close', () => trigger.focus());
    modal.addEventListener('click', event => {
      if (event.target !== modal) return;
      const rect = modal.getBoundingClientRect();
      if (event.clientX < rect.left || event.clientY < rect.top ||
          event.clientX > rect.right || event.clientY > rect.bottom) modal.close();
    });
  }

  for (const form of all('.request-form')) {
    const status = one('.form-status', form);
    const submit = one('[type="submit"]', form);
    const website = form.elements.namedItem('website');
    website?.addEventListener('blur', () => {
      const value = website.value.trim();
      if (/^[a-z0-9-]+(\.[a-z0-9-]+)+(?:[/?#]|$)/i.test(value)) website.value = 'https://' + value;
    });
    const copies = all('[data-copy]').map(el => [el, el.textContent, form.elements.namedItem(el.dataset.copy)]);
    const refresh = () => {
      for (const [el, sample, field] of copies) {
        const val = field.value.trim();
        el.textContent = val ? (val.length > 150 ? val.slice(0,147) + '…' : val) : sample;
      }
    };
    refresh();
    form.addEventListener('input', event => {
      event.target.setCustomValidity('');
      if (!onProduction) status.textContent = 'Preview only. Nothing will be sent.';
      refresh();
    });
    window.addEventListener('pageshow', () => { submit.disabled = false; refresh(); });
    submit.disabled = false;
    if (!onProduction) status.textContent = 'Preview mode. Nothing will be sent.';
    form.addEventListener('submit', event => {
      if (!onProduction) event.preventDefault();
      const fields = all('input:not([type="hidden"]), textarea', form);
      for (const field of fields) {
        field.value = field.value.trim();
        if (field.name === 'state') field.value = field.value.toUpperCase();
        if (field.type === 'tel' && field.value.replace(/\D/g,'').length < 10) {
          field.setCustomValidity('Enter a phone number with area code.');
        }
        if (field.type === 'url' && field.value && !/^https?:\/\//i.test(field.value)) {
          field.setCustomValidity('Start the website address with https:// or http://.');
        }
      }
      if (!form.reportValidity()) { event.preventDefault(); return; }
      if (!onProduction) {
        status.textContent = 'Form checks passed. Preview only. No request was sent.';
        status.scrollIntoView({block: 'nearest'});
        return;
      }
      submit.disabled = true;
      status.textContent = 'Sending your request…';
    });
  }
})();

