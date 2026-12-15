/* Claim dialog. Every [data-claim] link is a mailto fallback until the browser can show the dialog. */
(function() {
  document.addEventListener('DOMContentLoaded', function() {
    const modal = document.getElementById('claim');
    const triggers = Array.from(document.querySelectorAll('[data-claim]'));
    if (!modal || !triggers.length || typeof modal.showModal !== 'function') return;

    let opener = null;
    window.showClaimForm = function(event) {
      if (event) event.preventDefault();
      opener = event && event.currentTarget ? event.currentTarget : document.activeElement;
      modal.showModal();
      modal.scrollTop = 0;
      const first = modal.querySelector('input:not([type="hidden"]):not([type="checkbox"])');
      if (first) first.focus();
    };
    window.hideClaimForm = function() {
      modal.close();
    };

    for (const trigger of triggers) {
      trigger.setAttribute('aria-controls', 'claim');
      trigger.addEventListener('click', window.showClaimForm);
    }
    modal.querySelector('.close').addEventListener('click', window.hideClaimForm);
    modal.addEventListener('close', function() {
      const target = opener && document.contains(opener) && opener.offsetParent !== null ? opener : triggers.find(t => t.offsetParent !== null);
      if (target) target.focus();
    });
    modal.addEventListener('click', function(event) {
      if (event.target !== modal) return;
      const rect = modal.getBoundingClientRect();
      if (event.clientX < rect.left || event.clientY < rect.top ||
          event.clientX > rect.right || event.clientY > rect.bottom) modal.close();
    });
    if (location.hash === '#claim') window.showClaimForm();
  });
})();
