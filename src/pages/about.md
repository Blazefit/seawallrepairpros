---
layout: base.njk
title: About Us
description: Learn more about Seawall Repair Pros, a directory of seawall repair and marine construction companies.
permalink: /about/index.html
---

<section class="page-header">
  <div class="container">
    <h1>About {{ config.siteName }}</h1>
  </div>
</section>

<section class="content-section">
  <div class="container">
    <div class="content-wrapper">
      <h2>Our Mission</h2>
      <p>We help property owners find local seawall repair companies. This directory is built for searches like seawall repair near me, seawall repair companies near me, seawall repair cost questions, and city-specific queries such as seawall repair in Cape Coral, Tampa, or Fort Lauderdale.</p>

      <h2>What We Cover</h2>
      <p>{{ config.siteName }} lists {{ config.servicePlural }} and related work when known, including:</p>
      <ul>
        {% for service in config.serviceTypes %}
        <li>{{ service }}</li>
        {% endfor %}
      </ul>
      <p>We aim to keep contact details and service information current. Each listing shows its source and last-verified date when available. License numbers appear when the data includes them.</p>

      <h2>For Business Owners</h2>
      <p>If you operate a {{ config.serviceName }}, you can:</p>
      <ul>
        <li>Claim and manage your listing</li>
        <li>Request featured placement for increased visibility</li>
        <li>Reach property owners searching for seawall repair near them</li>
        <li>Keep services, phone, website, and license details accurate</li>
      </ul>

      <p><a href="{{ '/get-featured/' | url }}" class="btn btn-primary">Get Featured Today</a></p>

      <h2>Contact Us</h2>
      <p>Questions or feedback are welcome.</p>
      <p>Email: <a href="mailto:{{ config.contactEmail }}">{{ config.contactEmail }}</a></p>
    </div>
  </div>
</section>
