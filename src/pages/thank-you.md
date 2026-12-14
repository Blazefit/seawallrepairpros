---
layout: base.njk
title: Thank You
description: Thank you for your submission
permalink: /thank-you/index.html
---

<section class="page-header">
  <div class="container">
    <h1>Thank You!</h1>
  </div>
</section>

<section class="content-section">
  <div class="container">
    <div class="content-wrapper centered">
      <div class="success-message">
        <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
          <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
          <polyline points="22 4 12 14.01 9 11.01"></polyline>
        </svg>
        <h2>We've received your submission</h2>
      </div>
      
      <p class="lead">Thank you for reaching out. We'll review your submission and get back to you within 1-2 business days.</p>
      
      <div class="thank-you-actions">
        <a href="{{ '/' | url }}" class="btn btn-primary">Return to Homepage</a>
        <a href="{{ '/about/' | url }}" class="btn btn-secondary">Learn More About Us</a>
      </div>
      
      <p class="text-muted">If you have any urgent questions, please email us at <a href="mailto:{{ config.contactEmail }}">{{ config.contactEmail }}</a></p>
    </div>
  </div>
</section>
