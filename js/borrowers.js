/* Borrowers marketplace: lenders browse student loan requests & send offers. */
(function () {
  const minEl = document.getElementById('f-min');
  const qEl   = document.getElementById('f-q');
  const out   = document.getElementById('results');
  [minEl, qEl].forEach(el => el.addEventListener('input', render));
  render();

  function render() {
    const min = Number(minEl.value) || 0;
    const q   = qEl.value.trim().toLowerCase();
    const reqs = TC.getRequests().slice().reverse()
      .map(r => {
        const s = TC.findByCert(r.certId);
        if (!s) return null;
        const score = TC.computeScore(s);
        return { ...r, student: s, score };
      })
      .filter(Boolean)
      .filter(r => r.score >= min)
      .filter(r => !q || r.student.name.toLowerCase().includes(q) || r.student.college.toLowerCase().includes(q));

    if (!reqs.length) {
      out.innerHTML = `<p>No matching borrowers. Adjust filters or wait for students
        to publish requests on <a href="find-lenders.html">Find Lenders</a>.</p>`;
      return;
    }
    out.innerHTML = reqs.map(r => {
      const risk = TC.risk(r.score);
      const safeId = 'gauge-' + r.id;
      return `
        <div class="card">
          <div class="between" style="align-items:flex-start;">
            <div>
              <div class="title" style="font-weight:700;">${esc(r.student.name)}</div>
              <div class="sub" style="color:var(--muted);font-size:.85rem;">${esc(r.student.college)} · ${esc(r.student.roll)}</div>
            </div>
            <span class="badge ${risk.tone}">${risk.trust}</span>
          </div>
          <div class="row" style="margin-top:12px;align-items:center;">
            <div id="${safeId}"></div>
            <div style="font-size:.9rem;">
              <div>Needs <b>₹${Number(r.amount).toLocaleString()}</b></div>
              <div style="color:var(--muted);">${esc(r.purpose)}</div>
            </div>
          </div>
          <form data-cid="${r.student.certId}" class="offer-mini" style="margin-top:12px;">
            <div class="field-row">
              <div><input placeholder="Lender name" name="lender" required/></div>
              <div><input placeholder="Amount ₹" name="amount" type="number" min="100" required/></div>
            </div>
            <div class="field-row">
              <div><input placeholder="Rate %" name="rate" type="number" min="0" step="0.1"/></div>
              <div><input placeholder="Note" name="message"/></div>
            </div>
            <button class="btn sm">Send Offer</button>
          </form>
        </div>`;
    }).join('');

    reqs.forEach(r => TC.renderGauge(document.getElementById('gauge-' + r.id), r.score, { size: 64, stroke: 7, mini: true }));

    out.querySelectorAll('form.offer-mini').forEach(f => f.addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(f);
      TC.addOffer({
        certId:  f.dataset.cid,
        lender:  fd.get('lender').trim(),
        amount:  Number(fd.get('amount')),
        rate:    Number(fd.get('rate')) || null,
        message: (fd.get('message')||'').trim(),
      });
      TC.toast('Offer sent');
      f.reset();
    }));
  }
  function esc(s){ return String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])); }
})();
