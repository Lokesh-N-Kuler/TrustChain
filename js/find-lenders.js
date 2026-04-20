/* Find Lenders: students see matched lenders & broadcast loan requests. */
(function () {
  const root = document.getElementById('root');
  const student = TC.currentStudent();
  if (!student) {
    root.innerHTML = `<section class="card" style="max-width:460px;margin:40px auto;text-align:center;">
      <h2>Sign in required</h2><p>Log in as a student to find lenders matching your TrustScore.</p>
      <a href="index.html" class="btn" style="margin-top:14px;">Go to Login</a></section>`;
    return;
  }
  const score = TC.computeScore(student);

  root.innerHTML = `
    <div class="between" style="margin-bottom:18px;">
      <div>
        <h1>Find Lenders</h1>
        <p>Lenders ranked by interest rate, filtered to your score of <b style="color:var(--text)">${score}</b>.</p>
      </div>
      <a class="btn ghost" href="dashboard.html">← Dashboard</a>
    </div>

    <section class="card" style="margin-bottom:18px;">
      <h2>Publish a Loan Request</h2>
      <p>Let lenders find you on the Borrowers marketplace.</p>
      <form id="req-form" class="field-row" style="margin-top:14px;">
        <div><label>Amount (₹)</label><input id="r-amount" type="number" min="100" required/></div>
        <div><label>Purpose</label><input id="r-purpose" placeholder="e.g. Tuition fees" required/></div>
        <div style="grid-column:1/-1;" class="row">
          <button class="btn" type="submit">Publish</button>
          <button class="btn ghost" type="button" id="r-remove">Withdraw</button>
          <span id="req-status" style="font-size:.85rem;color:var(--muted);"></span>
        </div>
      </form>
    </section>

    <h2 style="margin-bottom:10px;">Matching Lenders</h2>
    <div id="matches" class="grid-3"></div>
  `;

  // Hydrate request form if exists
  const existing = TC.requestFor(student.certId);
  if (existing) {
    document.getElementById('r-amount').value  = existing.amount;
    document.getElementById('r-purpose').value = existing.purpose;
    document.getElementById('req-status').textContent = '✓ Currently published';
  }

  document.getElementById('req-form').addEventListener('submit', (e) => {
    e.preventDefault();
    TC.upsertRequest(student.certId, {
      amount:  Number(document.getElementById('r-amount').value),
      purpose: document.getElementById('r-purpose').value.trim(),
      score, name: student.name, college: student.college, roll: student.roll,
    });
    document.getElementById('req-status').textContent = '✓ Published';
    TC.toast('Request published');
  });
  document.getElementById('r-remove').addEventListener('click', () => {
    TC.removeRequest(student.certId);
    document.getElementById('req-status').textContent = 'Withdrawn';
    TC.toast('Request withdrawn');
  });

  // Render matches
  const matches = TC.matchingLenders(score);
  const wrap = document.getElementById('matches');
  if (!matches.length) {
    wrap.innerHTML = `<p>No lenders match yet. Encourage lenders to list themselves
      on <a href="lender-register.html">List as Lender</a>.</p>`;
    return;
  }
  wrap.innerHTML = matches.map(l => `
    <div class="card">
      <div class="between">
        <h2 style="margin:0;font-size:1.1rem;">${esc(l.name)}</h2>
        <span class="badge green">${l.rate||0}% APR</span>
      </div>
      <p style="margin-top:6px;">Up to ₹${Number(l.maxAmount||0).toLocaleString()}</p>
      <p style="font-size:.85rem;">Min score required: <b style="color:var(--text)">${l.minScore||0}</b></p>
      ${l.note?`<p style="font-size:.85rem;">${esc(l.note)}</p>`:''}
      ${l.contact?`<p style="font-size:.85rem;">Contact: <b style="color:var(--text)">${esc(l.contact)}</b></p>`:''}
    </div>`).join('');
  function esc(s){ return String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])); }
})();
