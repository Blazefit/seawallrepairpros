(function() {
  window.showClaimForm = function() {
    const modal = document.getElementById('claimModal');
    if (modal) {
      modal.style.display = 'flex';
      document.body.style.overflow = 'hidden';
    }
  };
  
  window.hideClaimForm = function() {
    const modal = document.getElementById('claimModal');
    if (modal) {
      modal.style.display = 'none';
      document.body.style.overflow = '';
    }
  };
  
  document.addEventListener('DOMContentLoaded', function() {
    const modal = document.getElementById('claimModal');
    
    if (modal) {
      modal.addEventListener('click', function(e) {
        if (e.target === modal) {
          hideClaimForm();
        }
      });
      
      document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') {
          hideClaimForm();
        }
      });
    }
  });
})();
