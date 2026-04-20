/* Admin: password gate + student registration + roster. */
(function () {
  const gate    = document.getElementById('gate');
  const panel   = document.getElementById('panel');
  const gateErr = document.getElementById('gate-err');

  // Setup or login mode
  if (!TC.hasAdmin()) {
    document.getElementById('gate-title').textContent = 'Set Admin Password';
    document.getElementById('gate-sub').textContent   = 'First-time setup. Choose a password to protect this panel.';
  } else {
    document.getElementById('gate-title').textContent = 'Admin Login';
    document.getElementById('gate-sub').textContent   = 'Enter your admin password to continue.';
  }

  document.getElementById('gate-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const pwd = document.getElementById('pwd').value;
    if (!TC.hasAdmin()) { TC.setAdmin(pwd); unlock(); return; }
    if (TC.checkAdmin(pwd)) { unlock(); return; }
    gateErr.innerHTML = `<div class="banner error" style="margin-top:12px;">Incorrect password.</div>`;
  });

  function unlock() {
    gate.style.display = 'none';
    panel.style.display = 'block';
    refreshRoster();
  }

  // Live preview score
  const ids = ['f-att','f-marks','f-exp','f-peer'];
  const preview = document.getElementById('preview');
  function recalc() {
    const v = (id) => Number(document.getElementById(id).value) || 0;
    preview.textContent = TC.computeScore({
      attendance: v('f-att'), marks: v('f-marks'),
      expense:    v('f-exp'), peer:  v('f-peer'),
    });
  }
  ids.forEach(id => document.getElementById(id).addEventListener('input', recalc));

  // Save student
  document.getElementById('student-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const v = (id) => Number(document.getElementById(id).value);
    for (const id of ids) {
      const n = v(id);
      if (Number.isNaN(n) || n < 0 || n > 100) {
        TC.toast('Enter values between 0 and 100.'); return;
      }
    }
    const student = TC.saveStudent({
      college:    document.getElementById('f-college').value.trim(),
      roll:       document.getElementById('f-roll').value.trim(),
      name:       document.getElementById('f-name').value.trim(),
      attendance: v('f-att'), marks: v('f-marks'),
      expense:    v('f-exp'), peer:  v('f-peer'),
    });
    TC.toast(`Saved · Cert ${student.certId}`);
    e.target.reset();
    preview.textContent = '0';
    refreshRoster();
  });

  function refreshRoster() {
    const list = TC.getStudents().slice().reverse();
    document.getElementById('count').textContent = list.length;
    const root = document.getElementById('roster');
    if (list.length === 0) {
      root.innerHTML = `<p>No students yet. Add one to issue the first certificate.</p>`; return;
    }
    root.innerHTML = list.map(s => {
      const score = TC.computeScore(s);
      const r = TC.risk(score);
      return `
        <div class="list-item">
          <div class="between">
            <div>
              <div class="title">${escape(s.name)}</div>
              <div class="sub">${escape(s.college)} · ${escape(s.roll)}</div>
            </div>
            <span class="badge ${r.tone}">${r.label}</span>
          </div>
          <div class="between" style="margin-top:10px;">
            <button class="copy-btn" data-cid="${s.certId}">${s.certId} ⧉</button>
            <span style="font-weight:700;">${score}/100</span>
          </div>
        </div>`;
    }).join('');
    root.querySelectorAll('.copy-btn').forEach(b => b.addEventListener('click', () => {
      navigator.clipboard.writeText(b.dataset.cid);
      TC.toast('Copied ' + b.dataset.cid);
    }));
  }
  function escape(s){ return String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])); }
})();
