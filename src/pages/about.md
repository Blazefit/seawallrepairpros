---
layout: base.njk
title: About Us
description: Learn more about Seawall Repair Pros, a directory of seawall repair and marine construction companies.
permalink: /about/index.html
bodyClass: about
templateEngineOverride: njk
---
{% from "icons.njk" import icon %}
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
    <h2>How listings are compiled</h2>
    <p>{{ config.copy.sourcesHtml | safe }} The directory has {{ stats.listings | plural('listing') }} in {{ stats.cities | plural('city', 'cities') }} across {{ stats.states | plural('state') }}{% if stats.lastUpdated %}, last checked {{ stats.lastUpdated | longDate }}{% endif %}.</p>
    <p>Each profile shows its source and the date it was last checked. License numbers appear when the source includes them. We don’t publish reviews or ratings.</p>
    <h2>For business owners</h2>
    <p>If you operate a {{ config.serviceName }}, you can claim your listing to correct contact details and services, or request featured placement above standard listings on your city and state pages.</p>
    <h2>Contact</h2>
    <p>Questions or corrections are welcome at <a href="mailto:{{ config.contactEmail }}">{{ config.contactEmail }}</a>.</p>
  </div>
  <aside class="sidebar">
    <div class="pitch pattern"><p class="kicker">For contractors</p>
      <h2>Want your business seen first?</h2><p>Preview a paid placement above standard listings in your city.</p>
      <a href="{{ '/get-featured/' | url }}" class="btn highlight">{{ icon('briefcase') | safe }}Get featured</a>
    </div>
  </aside>
</div>
