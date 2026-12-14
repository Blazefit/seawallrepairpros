---
layout: base.njk
title: Get Featured
description: Get your business featured in our directory and reach more customers
permalink: /get-featured/index.html
---

<section class="page-header">
  <div class="container">
    <h1>Get Featured in Our Directory</h1>
    <p>Increase your visibility and reach more customers</p>
  </div>
</section>

<section class="content-section">
  <div class="container">
    <div class="two-column">
      <div class="content-wrapper">
        <h2>Benefits of Being Featured</h2>
        <ul class="benefits-list">
          <li><strong>Top Placement:</strong> Your listing appears first in search results and location pages</li>
          <li><strong>Featured Badge:</strong> Stand out with a prominent "Featured" badge</li>
          <li><strong>Increased Visibility:</strong> Get more views and customer inquiries</li>
          <li><strong>Priority Support:</strong> Faster updates and dedicated assistance</li>
        </ul>
        
        <h2>How It Works</h2>
        <ol class="steps-list">
          <li>Fill out the form with your business information</li>
          <li>We'll review your submission within 1-2 business days</li>
          <li>Once approved, your listing will be featured immediately</li>
          <li>Start receiving more customer inquiries</li>
        </ol>
      </div>
      
      <div class="form-wrapper">
        <div class="form-card">
          <h2>Request Featured Listing</h2>
          <form id="featuredForm" action="{{ config.formSubmitUrl }}{{ config.contactEmail }}" method="POST">
            <input type="hidden" name="_subject" value="Featured Listing Request">
            <input type="hidden" name="_next" value="{{ '/thank-you/?type=featured' | absoluteUrl }}">
            
            <div class="form-group">
              <label for="business_name">Business Name *</label>
              <input type="text" id="business_name" name="business_name" required>
            </div>
            
            <div class="form-group">
              <label for="contact_name">Contact Name *</label>
              <input type="text" id="contact_name" name="contact_name" required>
            </div>
            
            <div class="form-group">
              <label for="email">Email *</label>
              <input type="email" id="email" name="email" required>
            </div>
            
            <div class="form-group">
              <label for="phone">Phone *</label>
              <input type="tel" id="phone" name="phone" required>
            </div>
            
            <div class="form-group">
              <label for="address">Street Address *</label>
              <input type="text" id="address" name="address" required>
            </div>
            
            <div class="form-row">
              <div class="form-group">
                <label for="city">City *</label>
                <input type="text" id="city" name="city" required>
              </div>
              
              <div class="form-group">
                <label for="state">State *</label>
                <input type="text" id="state" name="state" maxlength="2" placeholder="e.g. CA" required>
              </div>
              
              <div class="form-group">
                <label for="zip">ZIP Code *</label>
                <input type="text" id="zip" name="zip" pattern="[0-9]{5}" placeholder="12345" required>
              </div>
            </div>
            
            <div class="form-group">
              <label for="website">Website</label>
              <input type="url" id="website" name="website" placeholder="https://">
            </div>
            
            <div class="form-group">
              <label for="services">Services Offered *</label>
              <textarea id="services" name="services" rows="3" required placeholder="e.g. Seawall repair, Seawall construction / replacement, Cap repair, Riprap, Bulkheads, Dock work"></textarea>
            </div>
            
            <div class="form-group">
              <label for="description">Business Description *</label>
              <textarea id="description" name="description" rows="4" required placeholder="Tell us about your business..."></textarea>
            </div>
            
            <button type="submit" class="btn btn-primary btn-block">Submit Request</button>
          </form>
        </div>
      </div>
    </div>
  </div>
</section>
