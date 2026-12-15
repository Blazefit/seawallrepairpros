/* Claim This Listing dialog. Without dialog support the mailto fallback stays visible. */
(function() {
  document.addEventListener('DOMContentLoaded', function() {
    const modal = document.getElementById('claim');
    const trigger = document.querySelector('[data-claim]');
    if (!modal || !trigger || typeof modal.showModal !== 'function') return;

    const fallback = document.querySelector('[data-fallback]');
    if (fallback) fallback.hidden = true;
    trigger.hidden = false;

    window.showClaimForm = function() {
      modal.showModal();
      modal.scrollTop = 0;
      const first = modal.querySelector('input:not([type="hidden"])');
      if (first) first.focus();
    };
    window.hideClaimForm = function() {
      modal.close();
    };

    trigger.addEventListener('click', window.showClaimForm);
    modal.querySelector('.close').addEventListener('click', window.hideClaimForm);
    modal.addEventListener('close', function() { trigger.focus(); });
    modal.addEventListener('click', function(event) {
      if (event.target !== modal) return;
      const rect = modal.getBoundingClientRect();
      if (event.clientX < rect.left || event.clientY < rect.top ||
          event.clientX > rect.right || event.clientY > rect.bottom) modal.close();
    });
  });
})();
