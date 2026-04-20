/* Lender registration: institutions list themselves for student discovery. */
(function () {
  document.getElementById('lender-form').addEventListener('submit', (e) => {
    e.preventDefault();
    TC.saveLender({
      name:      document.getElementById('l-name').value.trim(),
      contact:   document.getElementById('l-contact').value.trim(),
      minScore:  Number(document.getElementById('l-min').value),
      rate:      Number(document.getElementById('l-rate').value),
      maxAmount: Number(document.getElementById('l-max').value),
      note:      document.getElementById('l-note').value.trim(),
    });
    TC.toast('Lender listing saved');
    e.target.reset();
    document.getElementById('l-min').value  = 60;
    document.getElementById('l-rate').value = 9;
    document.getElementById('l-max').value  = 100000;
    refresh();
  });

  function refresh() {
    const list = TC.getLenders().slice().reverse();
    document.getElementById('count').textContent = list.length;
    const root = document.getElementById('list');
    if (!list.length) { root.innerHTML = `<p>No lenders listed yet.</p>`; return; }
    root.innerHTML = list.map(l => `
      <div class="list-item">
        <div class="between">
          <div>
            <div class="title">${esc(l.name)}</div>
            <div class="sub">Min ${l.minScore}+ · ₹${Number(l.maxAmount).toLocaleString()} · ${l.rate}% APR</div>
          </div>
          <span class="badge green">${l.rate}%</span>
        </div>
        ${l.contact?`<div class="sub" style="margin-top:6px;">📞 ${esc(l.contact)}</div>`:''}
        ${l.note?`<div class="sub" style="margin-top:4px;">${esc(l.note)}</div>`:''}
      </div>`).join('');
  }
  refresh();
  function esc(s){ return String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])); }
})();
