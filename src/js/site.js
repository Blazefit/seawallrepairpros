/* Shared progressive enhancements. Cards, contacts and forms work as plain HTML. */
(() => {
  'use strict';
  const one = (selector, scope = document) => scope.querySelector(selector);
  const all = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));
  const plural = (n, noun, nouns) => n + ' ' + (n === 1 ? noun : (nouns || noun + 's'));
  const normalize = value => String(value || '').toLowerCase().normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '').replace(/\bft\.?\s+/g, 'fort ')
    .replace(/\bst\.?\s+/g, 'saint ').replace(/\s*&\s*/g, ' and ')
    .replace(/[^a-z0-9]+/g, ' ').trim();
  window.directoryNormalize = normalize;

  document.addEventListener('DOMContentLoaded', () => {
    const menu = one('.mobile-nav');
    if (menu) {
      document.addEventListener('click', event => {
        if (!menu.contains(event.target) || event.target.closest('a')) menu.open = false;
      });
      document.addEventListener('keydown', event => {
        if (event.key === 'Escape' && menu.open) {
          menu.open = false;
          one('summary', menu).focus();
        }
      });
    }

    // Hide the mobile action bar while the control it duplicates is on screen.
    const dock = one('.dock');
    if (dock && dock.dataset.watch && 'IntersectionObserver' in window) {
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

    const cityInput = one('#city-search');
    if (cityInput) {
      const towns = all('[data-town]');
      const count = one('#city-count');
      const empty = one('.city-directory ~ .empty');
      const filterTowns = () => {
        const q = normalize(cityInput.value);
        let shown = 0;
        for (const town of towns) {
          town.hidden = !/^\d/.test(q) && !normalize(town.dataset.town).includes(q);
          if (!town.hidden) shown++;
        }
        if (count) count.textContent = plural(shown, 'city', 'cities');
        if (empty) empty.hidden = shown > 0;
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
      filter.closest('.filter').hidden = false;
      const heading = one('#contractors');
      const update = () => {
        let shown = 0;
        for (const card of all('[data-services]')) {
          card.hidden = filter.value !== 'all' && !card.dataset.services.split(' ').includes(filter.value);
          if (!card.hidden) shown++;
        }
        heading.textContent = plural(shown, filter.dataset.noun || 'listing', filter.dataset.nouns);
      };
      filter.addEventListener('change', update);
      window.addEventListener('pageshow', update);
    }

    for (const form of all('.request-form')) {
      const status = one('.form-status', form);
      const submit = one('[type="submit"]', form);
      const website = form.elements.namedItem('website');
      if (website) {
        website.addEventListener('blur', () => {
          const value = website.value.trim();
          if (/^[a-z0-9-]+(\.[a-z0-9-]+)+(?:[/?#]|$)/i.test(value)) website.value = 'https://' + value;
        });
      }
      const copies = all('[data-copy]')
        .map(el => [el, el.textContent, form.elements.namedItem(el.dataset.copy)])
        .filter(([, , field]) => field);
      const refresh = () => {
        for (const [el, sample, field] of copies) {
          const val = field.value.trim();
          el.textContent = val ? (val.length > 150 ? val.slice(0, 147) + '…' : val) : sample;
        }
      };
      refresh();
      form.addEventListener('input', event => {
        event.target.setCustomValidity('');
        refresh();
      });
      window.addEventListener('pageshow', () => {
        submit.disabled = false;
        status.textContent = '';
        refresh();
      });
      form.addEventListener('submit', event => {
        for (const field of all('input:not([type="hidden"], [type="checkbox"]), textarea', form)) {
          field.value = field.value.trim();
          if (field.name === 'state') field.value = field.value.toUpperCase();
          if (field.type === 'tel' && field.value.replace(/\D/g, '').length < 10) {
            field.setCustomValidity('Enter a phone number with area code.');
          }
          if (field.type === 'url' && field.value && !/^https?:\/\//i.test(field.value)) {
            field.setCustomValidity('Start the website address with https:// or http://.');
          }
        }
        if (!form.reportValidity()) {
          event.preventDefault();
          return;
        }
        submit.disabled = true;
        status.textContent = 'Sending your request…';
      });
    }

    const type = new URLSearchParams(location.search).get('type');
    const typed = all('[data-type]');
    if (type && typed.some(el => el.dataset.type === type)) {
      for (const el of typed) el.hidden = el.dataset.type !== type;
    }
  });
})();
