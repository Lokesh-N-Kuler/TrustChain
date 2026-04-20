/* Student dashboard: shows score, risk, certificate, and loan offers. */
(function () {
  const root = document.getElementById('root');
  const student = TC.currentStudent();
  if (!student) {
    root.innerHTML = `
      <section class="card" style="max-width:480px;margin:40px auto;text-align:center;">
        <h2>Not signed in</h2>
        <p>Please sign in to access your dashboard.</p>
        <a class="btn" href="index.html" style="margin-top:14px;">Go to Login</a>
      </section>`;
    return;
  }

  const score = TC.computeScore(student);
  const r = TC.risk(score);

  root.innerHTML = `
    <div class="between" style="margin-bottom:22px;">
      <div>
        <h1>Welcome, <span class="gradient-text">${esc(student.name)}</span></h1>
        <p>${esc(student.college)} · Roll ${esc(student.roll)}</p>
      </div>
      <button id="logout" class="btn ghost">Sign out</button>
    </div>

    <div class="grid-2">
      <section class="card glow" style="text-align:center;">
        <h2>Your TrustScore</h2>
        <div id="gauge"></div>
        <div style="margin-top:10px;">
          <span class="badge ${r.tone}">${r.trust} · ${r.label}</span>
        </div>
        <div class="row" style="justify-content:center;margin-top:18px;">
          <button class="copy-btn" id="copy-cert">${student.certId} ⧉</button>
        </div>
        <div class="row" style="justify-content:center;margin-top:14px;gap:8px;">
          <a class="btn sm" href="find-lenders.html">Find Lenders →</a>
          <a class="btn sm ghost" href="verify.html">Public Verify</a>
        </div>
      </section>

      <section class="card">
        <h2>Score Breakdown</h2>
        ${row('Attendance', student.attendance, 0.4)}
        ${row('Marks',      student.marks,      0.3)}
        ${row('Expense',    student.expense,    0.2)}
        ${row('Peer',       student.peer,       0.1)}
        <p style="margin-top:14px;font-size:.85rem;">
          Formula: <code>0.4·att + 0.3·marks + 0.2·exp + 0.1·peer</code>
        </p>
      </section>
    </div>

    <section class="card" style="margin-top:20px;">
      <div class="between">
        <h2 style="margin:0;">Loan Offers</h2>
        <a href="find-lenders.html" class="btn sm ghost">Browse lenders</a>
      </div>
      <div id="offers" style="margin-top:14px;"></div>
    </section>
  `;

  TC.renderGauge(document.getElementById('gauge'), score);
  document.getElementById('copy-cert').addEventListener('click', () => {
    navigator.clipboard.writeText(student.certId); TC.toast('Copied ' + student.certId);
  });
  document.getElementById('logout').addEventListener('click', () => {
    TC.clearSession(); location.href = 'index.html';
  });

  renderOffers();

  function renderOffers() {
    const list = TC.offersFor(student.certId).slice().reverse();
    const el = document.getElementById('offers');
    if (!list.length) {
      el.innerHTML = `<p>No offers yet. Publish a request from <a href="find-lenders.html">Find Lenders</a>.</p>`;
      return;
    }
    el.innerHTML = `<div class="list">${list.map(o => `
      <div class="list-item">
        <div class="between">
          <div>
            <div class="title">${esc(o.lender)} · ₹${Number(o.amount).toLocaleString()}</div>
            <div class="sub">${o.rate?`${o.rate}% interest · `:''}${esc(o.message||'')}</div>
          </div>
          <span class="badge ${o.status==='accepted'?'green':o.status==='declined'?'red':'amber'}">${o.status}</span>
        </div>
        ${o.status==='pending' ? `
          <div class="row" style="margin-top:10px;">
            <button class="btn sm" data-act="accept" data-id="${o.id}">Accept</button>
            <button class="btn sm ghost" data-act="decline" data-id="${o.id}">Decline</button>
          </div>` : ''}
      </div>`).join('')}</div>`;

    el.querySelectorAll('button[data-act]').forEach(b => b.addEventListener('click', () => {
      TC.setOfferStatus(b.dataset.id, b.dataset.act === 'accept' ? 'accepted' : 'declined');
      TC.toast(`Offer ${b.dataset.act}ed`);
      renderOffers();
    }));
  }

  function row(label, val, weight) {
    return `
      <div style="margin:10px 0;">
        <div class="between" style="margin-bottom:6px;">
          <span style="font-size:.9rem;color:var(--muted);">${label} <span style="opacity:.6">×${weight}</span></span>
          <span style="font-weight:600;">${val}%</span>
        </div>
        <div style="height:8px;background:var(--surface-2);border-radius:99px;overflow:hidden;">
          <div style="height:100%;width:${val}%;background:linear-gradient(90deg,var(--primary),var(--primary-glow));"></div>
        </div>
      </div>`;
  }
  function esc(s){ return String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])); }
})();
