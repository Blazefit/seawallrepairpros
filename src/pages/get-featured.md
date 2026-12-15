---
layout: base.njk
title: Get Featured in Local Contractor Searches
description: Preview a featured listing for your business and request placement above standard listings on your city and state pages. No payment is collected on this form.
permalink: /get-featured/index.html
bodyClass: featured
templateEngineOverride: njk
---
{% from "icons.njk" import icon %}
{% set stats = listingsData.stats %}
<section class="sell-page pattern">
  <div class="wrap feature-layout">
    <div class="offer">
      <p class="kicker overline">For contractors</p>
      <h1>Show up first in your city.</h1>
      <p class="lede">Put your business above standard listings on your city and state pages. Homeowners can see what you do and call you directly.</p>
      <ul class="checklist offer-list">
        <li>{{ icon('check') | safe }}<span>Listed first on your city and state pages</span></li>
        <li>{{ icon('check') | safe }}<span>Shown first when your listing matches a site search</span></li>
        <li>{{ icon('check') | safe }}<span>Clearly labeled Featured, with your phone one tap away</span></li>
      </ul>
      <a href="#request" class="btn highlight">{{ icon('briefcase') | safe }}Request placement</a>
      <div class="sample" id="sample" role="group" aria-label="Illustration of a featured listing">
        <div class="sample-head"><strong>Placement preview</strong><span>Example only</span></div>
        <div class="sample-card">
          <span class="paid">Featured · Paid placement</span>
          <h2 data-copy="business_name">Your business name</h2>
          <p class="address">{{ icon('pin') | safe }}<span><span data-copy="city">Your city</span>, <span data-copy="state">{{ listingsData.topState.code if listingsData.topState else 'ST' }}</span></span></p>
          <p data-copy="services">Your listed services</p>
          <div class="sample-actions">{{ icon('phone') | safe }}<span data-copy="phone">Your phone number</span></div>
        </div>
      </div>
      <div class="how-paid">
        <h2>What happens next?</h2>
        <p>Send your details for review. We reply by email with availability and pricing for your city, so you can decide before anything goes live. Submitting the form doesn’t purchase anything.</p>
        <p>Only need to change a listing? <a href="{{ '/#search' | url }}">Find your business</a> and choose “Claim This Listing” on its profile.</p>
      </div>
    </div>
    <section id="request" class="panel form-box" aria-labelledby="form-title">
      <h2 id="form-title" tabindex="-1">Request featured placement</h2>
      <p class="muted small">All fields are required except the website. No payment is collected here.</p>
      <form id="featuredForm" method="POST" action="{{ config.formSubmitUrl }}{{ config.contactEmail }}" class="request-form">
        <input type="hidden" name="_subject" value="Featured Listing Request">
        <input type="hidden" name="_next" value="{{ '/thank-you/?type=featured' | absoluteUrl }}">
        <fieldset><legend>Business contact</legend>
          <div class="fields">
            <div class="field full"><label for="business_name">Business name</label><input type="text" id="business_name" name="business_name" required autocomplete="organization" maxlength="140"></div>
            <div class="field full"><label for="contact_name">Contact name</label><input type="text" id="contact_name" name="contact_name" required autocomplete="name" maxlength="100"></div>
            <div class="field half"><label for="email">Email</label><input type="email" id="email" name="email" required autocomplete="email" maxlength="254"></div>
            <div class="field half"><label for="phone">Business phone</label><input type="tel" id="phone" name="phone" required autocomplete="tel" maxlength="32"></div>
          </div>
        </fieldset>
        <fieldset><legend>Business location</legend>
          <div class="fields">
            <div class="field full"><label for="address">Street address</label><input type="text" id="address" name="address" required autocomplete="address-line1" maxlength="200"></div>
            <div class="field town"><label for="city">City</label><input type="text" id="city" name="city" required autocomplete="address-level2" maxlength="85"></div>
            <div class="field state-input"><label for="state">State</label><input type="text" id="state" name="state" required autocomplete="address-level1" placeholder="{{ listingsData.topState.code if listingsData.topState else 'ST' }}" autocapitalize="characters" maxlength="2" pattern="[a-zA-Z]{2}" title="Enter a two-letter state abbreviation"></div>
            <div class="field zip"><label for="zip">ZIP code</label><input type="text" id="zip" name="zip" required autocomplete="postal-code" inputmode="numeric" maxlength="10" pattern="[0-9]{5}(-[0-9]{4})?" placeholder="12345" title="Use 5 digits or ZIP+4"></div>
          </div>
        </fieldset>
        <fieldset><legend>Services and website</legend>
          <div class="fields">
            <div class="field full"><label for="website">Website <span>(optional)</span></label><input type="url" id="website" name="website" autocomplete="url" placeholder="https://" maxlength="500"></div>
            <div class="field full"><label for="services">Services offered</label><textarea id="services" name="services" required placeholder="{{ config.copy.servicesPlaceholder }}" rows="2" maxlength="500"></textarea></div>
            <div class="field full"><label for="description">Business description</label><textarea id="description" name="description" required placeholder="Describe your typical projects and service area." rows="4" maxlength="1500"></textarea></div>
          </div>
        </fieldset>
        <a class="textlink return-preview" href="#sample">Review my placement preview</a>
        <p class="small muted">Sent via FormSubmit to <a href="mailto:{{ config.contactEmail }}">{{ config.contactEmail }}</a>.</p>
        <button class="btn highlight submit" type="submit">Submit placement request</button>
        <p class="form-status small" role="status"></p>
      </form>
    </section>
  </div>
</section>
<section class="wrap block split">
  <div><p class="kicker">Contractor FAQ</p><h2>Before you apply</h2></div>
  <div>
    <details class="question"><summary>How is a featured placement different?</summary><p>Standard listings stay in the directory for free. A featured listing appears above standard listings on its city and state pages and first among matching site search results, clearly marked Featured.</p></details>
    <details class="question"><summary>Where would my listing appear?</summary><p>On the city page for your business, your state page, its own profile page and in site search. The directory currently covers {{ stats.cities | plural('city', 'cities') }} in {{ stats.states | plural('state') }}.</p></details>
    <details class="question"><summary>How much does it cost?</summary><p>We send current pricing for your city when we reply to your request. Nothing is charged through this form.</p></details>
    <details class="question"><summary>Will my business be listed immediately?</summary><p>Submitting a request starts a review. No placement goes live from this form alone, and there is no guarantee of calls or jobs.</p></details>
    <details class="question"><summary>Can I update an existing listing instead?</summary><p>Yes. <a href="{{ '/#search' | url }}">Search for your company</a> and open its profile to request a claim. Paid placement is separate.</p></details>
  </div>
</section>
<nav class="dock" aria-label="Quick actions" data-watch="#request, .offer > .btn"><a href="#request" class="btn highlight">{{ icon('briefcase') | safe }}Request featured placement</a></nav>
