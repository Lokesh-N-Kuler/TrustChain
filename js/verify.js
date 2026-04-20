/* Verify: public certificate lookup. */
document.getElementById('verify-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const cid = document.getElementById('cert').value.trim();
  const s = TC.findByCert(cid);
  const out = document.getElementById('result');
  if (!s) {
    out.innerHTML = `<div class="card" style="border-color:rgba(239,68,68,.4);">
      <h2 style="color:#fca5a5;">Invalid Certificate</h2>
      <p>No record matches that ID.</p></div>`;
    return;
  }
  const score = TC.computeScore(s);
  const r = TC.risk(score);
  out.innerHTML = `
    <div class="card" style="border-color:rgba(16,185,129,.4);">
      <span class="badge green">✓ Verified</span>
      <h2 style="margin-top:10px;">${esc(s.name)}</h2>
      <p>${esc(s.college)} · Roll ${esc(s.roll)}</p>
      <div class="row" style="margin-top:14px;">
        <span>TrustScore: <b>${score}/100</b></span>
        <span class="badge ${r.tone}">${r.trust}</span>
      </div>
    </div>`;
  function esc(s){ return String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])); }
});
