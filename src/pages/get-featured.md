---
layout: base.njk
title: Get Featured in Local Contractor Searches
description: Get pricing for featured placement above standard listings in the cities you serve. See a standard and featured listing side by side. No payment required to inquire.
permalink: /get-featured/index.html
bodyClass: featured
templateEngineOverride: njk
---
{% from "icons.njk" import icon %}
{% from "panels.njk" import formMeta, formFoot with context %}
{% from "listing-card.njk" import card with context %}
{% set stats = listingsData.stats %}
{% set top = listingsData.topCities[0] if listingsData.topCities.length else null %}
{% set topMeta = listingsData.cityMeta[top.state + '|' + top.name] if top else null %}
{% set topStateMeta = listingsData.stateMeta[top.state] if top else null %}
{% set exampleState = listingsData.topState.code if listingsData.topState else 'ST' %}
{% set exampleServices = [] %}
{% for s in config.services.slice(0, 3) %}{% if exampleServices.push(s.name) %}{% endif %}{% endfor %}
{% set standardExample = { id: 'example', name: 'Your business name', city: 'Your city', state: exampleState, serviceList: exampleServices, phone: 'your number', website: 'example', primary: true } %}
{% set featuredExample = { id: 'example', name: 'Your business name', city: 'Your city', state: exampleState, serviceList: exampleServices, phone: 'your number', website: 'example', primary: true, featured: true, description: 'Your business introduction: the projects you take on, the waterfronts you work on and the areas you serve.', logoPlaceholder: 'Logo', photoPlaceholder: true } %}
<section class="sell-page pattern" data-primary-service="{{ config.primaryService }}" data-noun="{{ config.copy.contractorNoun }}">
  <div class="wrap feature-layout">
    <div class="offer">
      <p class="kicker overline">{{ config.copy.salesKicker }}</p>
      <h1 data-market-title>{{ config.copy.salesTitle }}</h1>
      <p class="lede" data-market-lede>{{ config.copy.salesLede }}</p>
      <ul class="checklist offer-list">
        {% for b in config.copy.salesBenefits %}<li>{{ icon('check') | safe }}<span>{{ b }}</span></li>{% endfor %}
      </ul>
      <div class="offer-actions">
        <a href="#request" class="btn highlight" data-market-cta>{{ icon('briefcase') | safe }}<span>Get pricing for my city</span></a>
        <a href="#compare" class="textlink">Preview a featured listing</a>
      </div>
      <p class="small reassure">No payment required to inquire.</p>
    </div>
    <section id="request" class="panel form-box" aria-labelledby="form-title">
      <div class="picked" data-picked hidden>
        <p class="kicker">{{ icon('briefcase') | safe }}Your listing</p>
        <p class="picked-name"><strong data-picked-name></strong><span class="muted" data-picked-location></span></p>
        <p>Is this the business you want to feature?</p>
        <div class="actions"><button type="button" class="btn dark" data-picked-continue>Continue with this listing</button><button type="button" class="textlink" data-picked-change>Choose another business</button></div>
      </div>
      <h2 id="form-title" tabindex="-1">Get pricing for your city</h2>
      <p class="muted">Tell us where you work. We’ll email you placement options, availability and pricing. No payment or commitment required.</p>
      <form id="featuredForm" method="POST" action="{{ config.forms.endpoint }}" class="request-form" data-kind="featured">
        {{ formMeta('featured') | safe }}
        <input type="hidden" name="listing_id" value="" disabled>
        <input type="hidden" name="listing_name" value="" disabled>
        <div class="fields">
          <div class="field full"><label for="business_name">Business name</label><input type="text" id="business_name" name="business_name" required autocomplete="organization" maxlength="140"></div>
          <div class="field town"><label for="city">City</label><input type="text" id="city" name="city" required autocomplete="address-level2" maxlength="85" placeholder="{{ top.name if top else '' }}"></div>
          <div class="field state-input"><label for="state">State</label><input type="text" id="state" name="state" required autocomplete="address-level1" placeholder="{{ exampleState }}" autocapitalize="characters" maxlength="2" pattern="[a-zA-Z]{2}" title="Enter a two-letter state abbreviation"></div>
          <div class="field full"><label for="email">Business email</label><input type="email" id="email" name="email" required autocomplete="email" maxlength="254"></div>
          <div class="field full"><label for="phone">Phone <span>(optional)</span></label><input type="tel" id="phone" name="phone" autocomplete="tel" maxlength="32"></div>
        </div>
        <button class="btn highlight submit" type="submit" data-market-submit>Request pricing &amp; availability</button>
        <p class="small muted reassure">No payment required. We’ll contact you about your placement request.</p>
        {{ formFoot() | safe }}
      </form>
    </section>
  </div>
</section>

<section class="block wrap" id="compare" aria-labelledby="compare-title">
  <div class="compare-head"><p class="kicker">Standard vs featured</p><h2 id="compare-title">What changes when you get featured?</h2>
  <p class="lede">Every contractor can have a standard listing. Featured placement gives your business more visibility and more room to showcase your work.</p></div>
  <div class="placement-comparison" role="group" aria-label="Example listing layouts">
    <div class="compare-col"><h3>Standard listing <span class="pill">Free</span></h3>{{ card(standardExample, 4, '', true) | safe }}</div>
    <div class="compare-col"><h3>Featured listing <span class="pill paid-pill">Paid placement</span></h3>{{ card(featuredExample, 4, '', true) | safe }}</div>
  </div>
  <p class="example-note small" data-example-note>Example layouts only. No businesses shown here have purchased placement.</p>
</section>

{% if topMeta %}
<section class="soft" id="market" aria-labelledby="market-title">
  <div class="wrap block split">
    <div><p class="kicker">Directory coverage</p><h2 id="market-title">See your local market</h2>
    <p class="description">Figures for <strong data-market-name>{{ top.name }}, {{ top.state }}</strong>, generated from the current directory.</p>
    <a class="btn dark" data-market-link href="{{ ('/' + top.state.toLowerCase() + '/' + top.slug + '/') | url }}">View {{ top.name }} results</a></div>
    <div>
      <table class="coverage">
        <caption class="sr-only">Directory coverage</caption>
        <tbody>
          <tr data-row="city"><th scope="row"><span data-market-city>{{ top.name }}</span> {{ config.copy.contractorNoun }} listings</th><td data-value="city">{{ topMeta.count }}</td></tr>
          <tr data-row="city"><th scope="row"><span data-market-city>{{ top.name }}</span> listings offering {{ config.primaryService }}</th><td data-value="cityPrimary">{{ topMeta.primaryCount }}</td></tr>
          <tr><th scope="row"><span data-market-state>{{ topStateMeta.name }}</span> {{ config.copy.contractorNoun }} listings</th><td data-value="state">{{ topStateMeta.count }}</td></tr>
          <tr><th scope="row"><span data-market-state>{{ topStateMeta.name }}</span> cities represented</th><td data-value="stateCities">{{ topStateMeta.cities.length }}</td></tr>
        </tbody>
      </table>
      <p class="small muted">These figures describe directory coverage. They do not represent visitor traffic or customer inquiries.</p>
    </div>
  </div>
</section>
{% endif %}

<section class="block wrap" aria-labelledby="where-title">
  <div class="section-head"><h2 id="where-title">Where featured listings appear</h2></div>
  <ul class="placements">
    <li><span class="symbol">{{ icon('pin') | safe }}</span><div><strong>Your city page</strong><p>First in its group. Businesses that list {{ config.primaryService }} come first, then related services.</p></div></li>
    <li><span class="symbol">{{ icon('map') | safe }}</span><div><strong>Your state page</strong><p>In a Featured section at the top of the page.</p></div></li>
    <li><span class="symbol">{{ icon('search') | safe }}</span><div><strong>Site search</strong><p>First among results that match your listing.</p></div></li>
    <li><span class="symbol">{{ icon('briefcase') | safe }}</span><div><strong>Your profile</strong><p>Labeled Featured, with room for your logo, a project photo and an introduction.</p></div></li>
  </ul>
  <div class="how-paid">
    <h3>How pricing works</h3>
    <p>Send your business name, city and email. We reply by email with placement options, availability and pricing for your city, so you can decide before anything goes live. Submitting the form doesn’t purchase anything.</p>
    <p>Only need to correct a listing? <a href="{{ '/claim-listing/' | url }}">Find your business</a> and claim it for free.</p>
  </div>
</section>

<section class="soft" id="faq">
  <div class="wrap block split">
    <div><p class="kicker">Contractor FAQ</p><h2>Before you apply</h2></div>
    <div>
      {% for item in config.copy.featuredFaq %}
      <details class="question"><summary>{{ item.q }}</summary><p>{{ item.a | safe }}</p></details>
      {% endfor %}
    </div>
  </div>
</section>

<section class="sell pattern"><div class="wrap flex">
  <div><p class="kicker">Featured placement</p><h2>See pricing for the cities you serve.</h2>
  <p>Three quick questions. No payment or commitment required.</p></div>
  <div class="actions"><a href="#request" class="btn highlight" data-market-cta>{{ icon('briefcase') | safe }}<span>Get pricing for my city</span></a></div>
</div></section>
<nav class="dock" aria-label="Quick actions" data-watch="#request, .offer-actions, .sell .actions"><a href="#request" class="btn highlight" data-market-cta>{{ icon('briefcase') | safe }}<span>Get pricing for my city</span></a></nav>
<script src="{{ '/js/featured.js' | url }}" defer></script>
