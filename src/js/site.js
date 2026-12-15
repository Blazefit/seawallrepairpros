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

  let indexPromise = null;
  window.directoryIndex = () => {
    if (!indexPromise) {
      const basePath = (document.body && document.body.dataset.basePath) || '';
      indexPromise = fetch(basePath + '/search-index.json')
        .then(response => (response.ok ? response.json() : null))
        .then(data => (Array.isArray(data) ? data : null))
        .catch(() => null);
    }
    return indexPromise;
  };

  document.addEventListener('DOMContentLoaded', () => {
    const basePath = document.body.dataset.basePath || '';
    const contact = document.body.dataset.contact || '';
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

    // State pages: live city filter plus service buttons that recount each city.
    const cityInput = one('#city-search');
    if (cityInput) {
      const towns = all('[data-town]');
      const count = one('#city-count');
      const empty = one('.city-directory ~ .empty');
      const pills = all('.service-filters [data-service]');
      const stateCards = all('.cards [data-services]');
      let service = 'all';
      const filterTowns = () => {
        const q = normalize(cityInput.value);
        let shown = 0;
        for (const town of towns) {
          const counts = service === 'all' ? null : JSON.parse(town.dataset.counts || '{}');
          const n = counts ? (counts[service] || 0) : Number(town.dataset.count);
          const badge = one('span', town);
          if (badge) badge.textContent = n;
          town.hidden = n === 0 || (!/^\d/.test(q) && !normalize(town.dataset.town).includes(q));
          if (!town.hidden) shown++;
        }
        for (const card of stateCards) {
          card.hidden = service !== 'all' && !card.dataset.services.split(' ').includes(service);
        }
        if (count) count.textContent = plural(shown, 'city', 'cities');
        if (empty) empty.hidden = shown > 0;
      };
      if (pills.length) {
        pills[0].parentElement.hidden = false;
        for (const pill of pills) {
          pill.addEventListener('click', () => {
            service = pill.dataset.service;
            for (const p of pills) p.setAttribute('aria-pressed', String(p === pill));
            filterTowns();
          });
        }
      }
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

    // City pages: service filter across the matching and related groups.
    const filter = one('#service-filter');
    if (filter) {
      filter.closest('.filter').hidden = false;
      const heading = one('#contractors');
      const update = () => {
        let shown = 0;
        for (const card of all('#listings [data-services]')) {
          card.hidden = filter.value !== 'all' && !card.dataset.services.split(' ').includes(filter.value);
          if (!card.hidden) shown++;
        }
        for (const group of all('[data-group]')) {
          group.hidden = !all('[data-services]', group).some(card => !card.hidden);
        }
        heading.textContent = plural(shown, filter.dataset.noun || 'listing', filter.dataset.nouns);
      };
      filter.addEventListener('change', update);
      window.addEventListener('pageshow', update);
    }

    const messages = {
      email: 'Enter a valid email address.',
      location: 'Enter the city and state you want to advertise in.',
      phone: 'Enter a phone number with area code.',
      url: 'Start the website address with https:// or http://.',
      failure: 'We couldn’t send your request. Please try again' + (contact ? ' or email ' + contact + '.' : '.')
    };

    for (const form of all('.request-form')) {
      const status = one('.form-status', form);
      const submit = one('[type="submit"]', form);
      const website = form.elements.namedItem('website');
      const say = (text, error) => {
        status.textContent = text;
        status.classList.toggle('is-error', !!error);
      };
      if (website) {
        website.addEventListener('blur', () => {
          const value = website.value.trim();
          if (/^[a-z0-9-]+(\.[a-z0-9-]+)+(?:[/?#]|$)/i.test(value)) website.value = 'https://' + value;
        });
      }
      form.addEventListener('input', event => {
        event.target.setCustomValidity('');
        if (status.classList.contains('is-error')) say('');
      });
      window.addEventListener('pageshow', () => {
        submit.disabled = false;
        delete form.dataset.sending;
        say('');
      });
      form.addEventListener('submit', async event => {
        if (form.dataset.sending) {
          event.preventDefault();
          return;
        }
        for (const field of all('input:not([type="hidden"], [type="checkbox"]), textarea', form)) {
          field.value = field.value.trim();
          if (field.name === 'state') field.value = field.value.toUpperCase();
          if (field.type === 'email' && field.value && field.validity.typeMismatch) field.setCustomValidity(messages.email);
          if (field.type === 'tel' && field.value && field.value.replace(/\D/g, '').length < 10) field.setCustomValidity(messages.phone);
          if (field.type === 'url' && field.value && !/^https?:\/\//i.test(field.value)) field.setCustomValidity(messages.url);
          if (form.dataset.kind === 'featured' && (field.name === 'city' || field.name === 'state') && !field.value) field.setCustomValidity(messages.location);
        }
        if (!form.reportValidity()) {
          event.preventDefault();
          return;
        }
        form.dataset.sending = '1';
        submit.disabled = true;
        say('Sending your request…');
        if (!window.fetch || !window.FormData) return;

        // JSON first so a rejected submission can be shown here with every field kept.
        event.preventDefault();
        const data = Object.fromEntries(new FormData(form));
        const redirect = data.redirect;
        delete data.redirect;
        data.botcheck = !!(form.elements.namedItem('botcheck') || {}).checked;
        const fail = () => {
          delete form.dataset.sending;
          submit.disabled = false;
          say(messages.failure, true);
        };
        const fallback = () => {
          // A challenge page or blocked response: let the browser post the form normally.
          if (navigator.onLine === false) return fail();
          HTMLFormElement.prototype.submit.call(form);
        };
        try {
          const response = await fetch(form.action, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
            body: JSON.stringify(data)
          });
          let result = null;
          try { result = await response.json(); } catch (error) { result = null; }
          if (result && result.success) location.assign(redirect);
          else if (result) fail();
          else fallback();
        } catch (error) {
          fallback();
        }
      });
    }

    // Thank-you page: show the message for ?type= and personalize the claim follow-up.
    const params = new URLSearchParams(location.search);
    const type = params.get('type');
    const typed = all('[data-type]');
    const types = el => el.dataset.type.split(' ');
    if (type && typed.some(el => types(el).includes(type))) {
      for (const el of typed) el.hidden = !types(el).includes(type);
    }
    const claimed = params.get('listing');
    if (type === 'claim' && claimed && one('[data-thanks-name]')) {
      window.directoryIndex().then(index => {
        const entry = index && index.find(e => e.id === claimed);
        if (!entry) return;
        one('[data-thanks-name]').textContent = entry.name;
        all('[data-thanks-city]').forEach(el => { el.textContent = entry.city; });
        one('[data-thanks-feature]').href = basePath + '/get-featured/?listing=' + encodeURIComponent(entry.id);
        const profile = one('[data-thanks-profile]');
        profile.href = basePath + '/listing/' + entry.id + '/';
        profile.hidden = false;
      });
    }
  });
})();
