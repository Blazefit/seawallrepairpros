---
layout: base.njk
title: Terms of Use
description: Terms for using the Seawall Repair Pros contractor directory, including how listings and featured placements work.
permalink: /terms/index.html
bodyClass: legal
templateEngineOverride: njk
---
<section class="intro pattern">
  <div class="wrap">
    <nav aria-label="Breadcrumb" class="crumbs"><a href="{{ '/' | url }}">Home</a><span aria-hidden="true">/</span><span aria-current="page">Terms of use</span></nav>
    <h1>Terms of use</h1>
    <p class="lede">How the directory works and what it does and doesn’t promise.</p>
  </div>
</section>
<div class="wrap block">
  <div class="prose">
    <h2>An independent directory</h2>
    <p>{{ config.copy.disclosure | replace('{site}', config.siteName) }}</p>
    <h2>Listing information</h2>
    <p>Listings are compiled from public sources and may be incomplete or out of date. Each profile shows its source and the date it was last checked. Confirm licensing, insurance, permits and pricing directly with any contractor before you hire them.</p>
    <h2>No endorsement</h2>
    <p>Inclusion in the directory, a claimed listing or a featured placement does not mean a business is licensed, endorsed, vetted or recommended by {{ config.siteName }}, and is not an endorsement by any organization named as a source.</p>
    <h2>Featured placements</h2>
    <p>Featured listings are paid placements and are always labeled Featured. Placement affects visibility only. We do not guarantee calls, inquiries or jobs. Pricing and terms are agreed by email before any placement goes live.</p>
    <h2>Corrections and removal</h2>
    <p>Business owners can <a href="{{ '/claim-listing/' | url }}">claim a listing</a> or email <a href="mailto:{{ config.contactEmail }}?subject=Listing%20correction">{{ config.contactEmail }}</a> to request a correction or removal.</p>
    <h2>Using the site</h2>
    <p>The directory is provided as is. Don’t submit false information through our forms or copy the directory in bulk.</p>
  </div>
</div>
