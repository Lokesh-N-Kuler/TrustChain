/* Shared navigation rendered into <div id="nav-root"> on every page. */
(function () {
  const links = [
    { href: 'index.html',          label: 'Home' },
    { href: 'admin.html',          label: 'Admin' },
    { href: 'dashboard.html',      label: 'Dashboard' },
    { href: 'find-lenders.html',   label: 'Find Lenders' },
    { href: 'lender.html',         label: 'Lender' },
    { href: 'borrowers.html',      label: 'Borrowers' },
    { href: 'lender-register.html',label: 'List as Lender' },
    { href: 'verify.html',         label: 'Verify' },
  ];

  function render() {
    const root = document.getElementById('nav-root');
    if (!root) return;
    const here = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
    root.innerHTML = `
      <nav class="nav">
        <div class="nav-inner">
          <a class="brand" href="index.html">
            <span class="brand-mark">T</span>
            <span>TrustChain</span>
          </a>
          <div class="nav-links">
            ${links.map(l => `
              <a href="${l.href}" class="${l.href===here?'active':''}">${l.label}</a>
            `).join('')}
          </div>
        </div>
      </nav>`;
  }

  document.addEventListener('DOMContentLoaded', render);
})();
