---
layout: base.njk
title: Get Featured in Local Contractor Searches
description: Preview a featured listing for your marine construction business and request pricing for the cities you serve. No payment or commitment required to inquire.
permalink: /get-featured/index.html
bodyClass: featured
templateEngineOverride: njk
---
{% from "icons.njk" import icon %}
{% from "panels.njk" import formMeta, formFoot, stateSelect with context %}
{% from "listing-card.njk" import card with context %}
{% set stats = listingsData.stats %}
{% set top = listingsData.topCities[0] if listingsData.topCities.length else null %}
{% set topMeta = listingsData.cityMeta[top.state + '|' + top.name] if top else null %}
{% set topStateMeta = listingsData.stateMeta[top.state] if top else null %}
{% set exampleState = top.state if top else (listingsData.topState.code if listingsData.topState else 'ST') %}
{% set exampleCity = top.name if top else 'Your city' %}
{% set exampleServices = [] %}
{% for s in config.services.slice(0, 2).concat(config.services.slice(-1)) %}{% if s.name not in exampleServices and exampleServices.push(s.name) %}{% endif %}{% endfor %}
{% set example = { id: 'example', name: config.copy.previewName, city: exampleCity, state: exampleState, serviceList: exampleServices, phone: 'business', website: 'example', primary: true, mine: true } %}
{% set featuredExample = { id: 'example', name: config.copy.previewName, city: exampleCity, state: exampleState, serviceList: exampleServices, phone: 'business', website: 'example', primary: true, mine: true, featured: true, description: config.copy.previewIntro, photo: '/assets/shore-sm.webp' | url, photo_alt: 'Illustrative waterfront image' } %}
{% set otherExample = { id: 'other', name: 'Business name', city: exampleCity, state: exampleState, serviceList: exampleServices, phone: 'number', website: 'example', primary: true } %}
{% set cta %}{{ icon('briefcase') | safe }}<span>Request pricing for my city</span>{% endset %}
{% set exampleNote = 'Example listing using an illustrative image. No contractor has purchased this placement.' %}
<section class="sell-page pattern" data-primary-service="{{ config.primaryService }}" data-noun="{{ config.copy.contractorNoun }}" data-note="{{ exampleNote }}">
  <div class="wrap feature-hero">
    <div class="offer">
      <p class="kicker overline">{{ config.copy.salesKicker }}</p>
      <h1 data-market-title>{{ config.copy.salesTitle }}</h1>
      <p class="lede" data-market-lede>{{ config.copy.salesLede }}</p>
      <ul class="checklist offer-list">
        {% for b in config.copy.salesBenefits %}<li>{{ icon('check') | safe }}<span>{{ b }}</span></li>{% endfor %}
      </ul>
      <div class="offer-actions">
        <a href="#request" class="btn highlight" data-market-cta>{{ cta | safe }}</a>
        <a href="#preview" class="textlink">See a featured listing{{ icon('arrow') | safe }}</a>
      </div>
    </div>
    <div class="preview-box" id="preview" aria-labelledby="preview-title">
      <p class="preview-label" id="preview-title">Illustrative preview</p>
      {{ card(featuredExample, 2, '', true) | safe }}
      <p class="example-note small" data-example-note>{{ exampleNote }}</p>
      <details class="customize">
        <summary>Try your own logo and project photo</summary>
        <div class="customize-fields">
          <label class="file"><span>Logo</span><input type="file" accept="image/jpeg,image/png,image/webp" data-upload="logo"></label>
          <label class="file"><span>Project photo</span><input type="file" accept="image/jpeg,image/png,image/webp" data-upload="photo"></label>
        </div>
        <p class="small muted">Your images stay on this device during the preview. They aren’t uploaded or sent with the form.</p>
      </details>
    </div>
  </div>
</section>

<div class="wrap block feature-main">
  <section id="request" class="panel form-box" aria-labelledby="form-title">
    <div class="picked" data-picked hidden>
      <p class="kicker">{{ icon('briefcase') | safe }}Your listing</p>
      <p class="picked-name"><strong data-picked-name></strong><span class="muted" data-picked-location></span></p>
      <p>Is this the business you want to feature?</p>
      <div class="actions"><button type="button" class="btn dark" data-picked-continue>Continue with this listing</button><button type="button" class="textlink" data-picked-change>Choose another business</button></div>
    </div>
    <h2 id="form-title" tabindex="-1">Request pricing for your city</h2>
    <p class="muted">Tell us where you work and how to reach you.</p>
    <form id="featuredForm" method="POST" action="{{ config.forms.endpoint }}" class="request-form" data-kind="featured">
      {{ formMeta('featured') | safe }}
      <input type="hidden" name="listing_id" value="" disabled>
      <input type="hidden" name="listing_name" value="" disabled>
      <div class="fields">
        <div class="field full"><label for="business_name">Business name</label><input type="text" id="business_name" name="business_name" required autocomplete="organization" maxlength="140"></div>
        <div class="field town"><label for="city">City</label><input type="text" id="city" name="city" required autocomplete="address-level2" maxlength="85" placeholder="Enter your city"></div>
        <div class="field state-input"><label for="state">State</label>{{ stateSelect('state', 'State') | safe }}</div>
        <div class="field full"><label for="email">Business email</label><input type="email" id="email" name="email" required autocomplete="email" maxlength="254"></div>
        <div class="field full"><label for="phone">Phone <span>(optional)</span></label><input type="tel" id="phone" name="phone" autocomplete="tel" maxlength="32"></div>
      </div>
      <button class="btn highlight submit" type="submit">Email me pricing &amp; availability</button>
      <p class="small muted reassure">No payment or commitment required. We’ll email your placement options.</p>
      {{ formFoot() | safe }}
    </form>
    <p class="small muted form-aside">Only need to correct a listing? <a href="{{ '/claim-listing/' | url }}">Find your listing</a> and claim it for free.</p>
  </section>

  <section id="compare" aria-labelledby="compare-title">
    <div class="compare-head"><p class="kicker">Standard vs featured</p><h2 id="compare-title">What changes when you get featured?</h2>
    <p class="lede">Every contractor can have a free standard listing. Featured placement adds your logo, a project photo and an introduction, and places your business above standard listings.</p></div>
    <details class="compare-details" open>
      <summary>Compare standard and featured listings</summary>
      {% if top %}
      <div class="view-toggle" role="group" aria-label="Preview type" hidden>
        <button type="button" aria-pressed="true" data-show="compare">Compare listings</button>
        <button type="button" aria-pressed="false" data-show="search">Preview search results</button>
      </div>
      {% endif %}
      <div class="placement-comparison" role="group" aria-label="Example listing layouts" data-view="compare">
        <div class="compare-col"><h3>Standard listing <span class="pill">Free</span></h3>{{ card(example, 4, '', true) | safe }}</div>
        <div class="compare-col"><h3>Featured listing <span class="pill paid-pill">Paid placement</span></h3>{{ card(featuredExample, 4, '', true) | safe }}</div>
      </div>
      {% if top %}
      <div class="search-preview" data-view="search" data-city="{{ top.name }}" data-city-slug="{{ top.slug }}" data-state="{{ top.state }}" hidden>
        <p class="preview-notice small">Preview only. Actual ordering depends on the selected location, service and placement agreement.</p>
        <div class="search-frame">
          <p class="kicker">Example search results</p>
          <h3><span>{{ config.primaryService | capitalize }}</span> in <span data-search-place>{{ exampleCity }}, {{ exampleState }}</span></h3>
          <div class="cards">
            {{ card(featuredExample, 4, '', true) | safe }}
            <div data-search-others class="cards"></div>
          </div>
        </div>
      </div>
      <template id="standard-card">{{ card(otherExample, 4, '', true) | safe }}</template>
      {% endif %}
    </details>
  </section>

  {% if topMeta %}
  <section id="market" aria-labelledby="market-title">
    <p class="kicker">Directory coverage</p>
    <h2 id="market-title">See where your business would appear</h2>
    <p class="description" data-market-sentence>{{ top.name }} has {{ topMeta.count | plural('directory listing') }}{% if topMeta.primaryCount %}, including {{ topMeta.primaryCount | plural('business', 'businesses') }} that {{ 'lists' if topMeta.primaryCount == 1 else 'list' }} {{ config.primaryService }}{% endif %}. Explore the current results to see the placement opportunity.</p>
    <div class="market-grid">
      <div>
        <table class="coverage">
          <caption class="sr-only">Directory coverage for <span data-market-name>{{ top.name }}, {{ top.state }}</span></caption>
          <tbody>
            <tr data-row="city"><th scope="row"><span data-market-city>{{ top.name }}</span> {{ config.copy.contractorNoun }} listings</th><td data-value="city">{{ topMeta.count }}</td></tr>
            <tr data-row="city"><th scope="row"><span data-market-city>{{ top.name }}</span> listings offering {{ config.primaryService }}</th><td data-value="cityPrimary">{{ topMeta.primaryCount }}</td></tr>
            <tr><th scope="row"><span data-market-state>{{ topStateMeta.name }}</span> {{ config.copy.contractorNoun }} listings</th><td data-value="state">{{ topStateMeta.count }}</td></tr>
            <tr><th scope="row"><span data-market-state>{{ topStateMeta.name }}</span> cities represented</th><td data-value="stateCities">{{ topStateMeta.cities.length }}</td></tr>
          </tbody>
        </table>
        <p class="small muted">These figures describe directory coverage. They do not represent visitor traffic or customer inquiries.</p>
        <a class="btn dark" data-market-link href="{{ ('/' + top.state.toLowerCase() + '/' + top.slug + '/') | url }}">View {{ top.name }} results</a>
      </div>
      <ul class="placements" aria-label="Where featured listings appear">
        <li><span class="symbol">{{ icon('pin') | safe }}</span><div><strong>City pages</strong><p>Above standard listings within the relevant service group on eligible city pages.</p></div></li>
        <li><span class="symbol">{{ icon('map') | safe }}</span><div><strong>State pages</strong><p>In a clearly labeled Featured section on eligible state pages.</p></div></li>
        <li><span class="symbol">{{ icon('search') | safe }}</span><div><strong>Site search</strong><p>Above standard results when your business matches the selected search.</p></div></li>
        <li><span class="symbol">{{ icon('briefcase') | safe }}</span><div><strong>Your profile</strong><p>A highlighted profile with your supplied logo, project photograph and business introduction.</p></div></li>
      </ul>
    </div>
  </section>
  {% endif %}
</div>

<section class="soft" id="faq">
  <div class="wrap block split">
    <div><p class="kicker">Featured placement</p><h2>Questions about advertising</h2></div>
    <div>
      {% for item in config.copy.featuredFaq %}
      <details class="question"><summary>{{ item.q }}</summary><p>{{ item.a | safe }}</p></details>
      {% endfor %}
    </div>
  </div>
</section>

<section class="sell pattern"><div class="wrap flex">
  <div><p class="kicker">Featured placement</p><h2>See pricing for the cities you serve.</h2>
  <p>A short inquiry. No payment or commitment required.</p></div>
  <div class="actions"><a href="#request" class="btn highlight" data-market-cta>{{ cta | safe }}</a></div>
</div></section>
<nav class="dock" aria-label="Quick actions" data-watch="#request, .offer-actions, .sell .actions"><a href="#request" class="btn highlight" data-market-cta>{{ cta | safe }}</a></nav>
<script src="{{ '/js/featured.js' | url }}" defer></script>
