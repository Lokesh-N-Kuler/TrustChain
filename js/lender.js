/* Lender: certificate lookup + send offer. */
(function () {
  const result = document.getElementById('result');

  document.getElementById('lookup-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const cid = document.getElementById('cert').value.trim();
    const s = TC.findByCert(cid);
    if (!s) {
      result.innerHTML = `<div class="card" style="border-color:rgba(239,68,68,.4);">
        <h2>Invalid Certificate</h2><p>No record matches “${escapeHtml(cid)}”.</p></div>`;
      return;
    }
    renderStudent(s);
  });

  function renderStudent(s) {
    const score = TC.computeScore(s);
    const r = TC.risk(score);
    result.innerHTML = `
      <section class="card glow">
        <div class="between">
          <div>
            <h2 style="margin-bottom:4px;">${esc(s.name)}</h2>
            <p>${esc(s.college)} · Roll ${esc(s.roll)} · <span style="font-family:monospace;">${s.certId}</span></p>
          </div>
          <span class="badge ${r.tone}">${r.trust} · ${r.label}</span>
        </div>
        <div class="row" style="margin-top:14px;align-items:center;">
          <div id="gauge"></div>
          <div style="font-size:.9rem;color:var(--muted);">
            <div>Attendance: <b style="color:var(--text)">${s.attendance}%</b></div>
            <div>Marks: <b style="color:var(--text)">${s.marks}%</b></div>
            <div>Expense: <b style="color:var(--text)">${s.expense}%</b></div>
            <div>Peer: <b style="color:var(--text)">${s.peer}%</b></div>
          </div>
        </div>
      </section>

      <section class="card" style="margin-top:18px;">
        <h2>Send Loan Offer</h2>
        <form id="offer-form">
          <div class="field-row">
            <div><label>Lender Name</label><input id="o-lender" required/></div>
            <div><label>Amount (₹)</label><input id="o-amount" type="number" min="100" required/></div>
          </div>
          <div class="field-row">
            <div><label>Interest Rate (%)</label><input id="o-rate" type="number" min="0" step="0.1"/></div>
            <div><label>Note (optional)</label><input id="o-msg"/></div>
          </div>
          <button class="btn">Send Offer</button>
        </form>
      </section>`;

    TC.renderGauge(document.getElementById('gauge'), score, { size: 110, stroke: 10 });
    document.getElementById('offer-form').addEventListener('submit', (e) => {
      e.preventDefault();
      TC.addOffer({
        certId: s.certId,
        lender: document.getElementById('o-lender').value.trim(),
        amount: Number(document.getElementById('o-amount').value),
        rate:   Number(document.getElementById('o-rate').value) || null,
        message: document.getElementById('o-msg').value.trim(),
      });
      TC.toast('Offer sent to ' + s.name);
      e.target.reset();
    });
  }

  function esc(s){ return String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])); }
  const escapeHtml = esc;
})();
