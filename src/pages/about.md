---
layout: base.njk
title: About Us
description: Learn more about Seawall Repair Pros, a directory of seawall repair and marine construction companies.
permalink: /about/index.html
bodyClass: about
templateEngineOverride: njk
---
{% from "icons.njk" import icon %}
{% from "panels.njk" import sources, pitch with context %}
{% set stats = listingsData.stats %}
<section class="intro pattern">
  <div class="wrap">
    <nav aria-label="Breadcrumb" class="crumbs"><a href="{{ '/' | url }}">Home</a><span aria-hidden="true">/</span><span aria-current="page">About</span></nav>
    <h1>About {{ config.siteName }}</h1>
    <p class="lede">{{ config.copy.footerTagline }} We help property owners find and contact local {{ config.servicePlural }}.</p>
  </div>
</section>
<div class="wrap block two-col">
  <div class="prose">
    <h2>What we cover</h2>
    <p>{{ config.siteName }} lists {{ config.servicePlural }} and related work when known, including:</p>
    <ul class="tags">{% for s in config.services %}<li>{{ s.name }}</li>{% endfor %}</ul>
    <p>The directory has {{ stats.listings | plural('listing') }} in {{ stats.cities | plural('city', 'cities') }} across {{ stats.states | plural('state') }}. We don’t publish reviews or ratings.</p>
    <h2 id="sources">Where our listings come from</h2>
    {{ sources(stats) | safe }}
    <h2 id="ranking">How listings are ordered</h2>
    <p>On city pages, businesses that list {{ config.primaryService }} appear first. Businesses that list only related services follow in a separate group. Within each group, paid placements appear above standard listings and are labeled Featured. Standard listings are alphabetical. On state pages with many listings, paid placements appear in a separate section labeled Featured. In site search, a featured business that matches the search appears above standard results.</p>
    <p>Featured placement changes visibility only. It doesn’t move a business that doesn’t list {{ config.primaryService }} above one that does, and it says nothing about credentials or the quality of a contractor’s work.</p>
    <h2>For business owners</h2>
    <p>If you operate a {{ config.serviceName }}, you can <a href="{{ '/claim-listing/' | url }}">claim your listing</a> for free to correct contact details and services, or <a href="{{ '/get-featured/' | url }}">request featured placement</a> above standard listings.</p>
    <h2>Contact</h2>
    <p>Questions or corrections are welcome at <a href="mailto:{{ config.contactEmail }}">{{ config.contactEmail }}</a>.</p>
  </div>
  <aside class="sidebar">
    {{ pitch('Work in this industry?', 'See how your business could appear above standard listings in the cities you serve.', '/get-featured/', 'Explore featured placement') | safe }}
  </aside>
</div>
