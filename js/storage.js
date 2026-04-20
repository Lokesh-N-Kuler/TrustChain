/* TrustChain — localStorage data layer
   Global namespace: TC
   Collections:
     trustchain.students   -> [{ certId, college, roll, name, attendance, marks, expense, peer, createdAt }]
     trustchain.offers     -> [{ id, certId, lender, amount, rate, message, status, createdAt }]
     trustchain.lenders    -> [{ id, name, contact, minScore, rate, maxAmount, note, createdAt }]
     trustchain.requests   -> [{ id, certId, amount, purpose, createdAt }]
     trustchain.adminPwd   -> string (sha-like simple hash; demo only)
     trustchain.session    -> certId of logged-in student
*/
(function (global) {
  const KEYS = {
    students: 'trustchain.students',
    offers:   'trustchain.offers',
    lenders:  'trustchain.lenders',
    requests: 'trustchain.requests',
    adminPwd: 'trustchain.adminPwd',
    session:  'trustchain.session',
  };

  // ---------- helpers ----------
  const read  = (k, fallback) => {
    try { return JSON.parse(localStorage.getItem(k)) ?? fallback; }
    catch { return fallback; }
  };
  const write = (k, v) => localStorage.setItem(k, JSON.stringify(v));

  function uid(prefix='ID') {
    return prefix + '_' + Math.random().toString(36).slice(2, 6).toUpperCase() +
           Math.random().toString(36).slice(2, 4).toUpperCase();
  }

  // ---------- score / risk ----------
  function computeScore(s) {
    const score = (s.attendance * 0.4) + (s.marks * 0.3) + (s.expense * 0.2) + (s.peer * 0.1);
    return Math.max(0, Math.min(100, Math.round(score)));
  }
  function risk(score) {
    if (score >= 75) return { label: 'Low Risk',    tone: 'green', trust: 'High Trust' };
    if (score >= 50) return { label: 'Medium Risk', tone: 'amber', trust: 'Medium Trust' };
    return                { label: 'High Risk',    tone: 'red',   trust: 'Low Trust' };
  }

  // ---------- students ----------
  const getStudents = () => read(KEYS.students, []);
  function saveStudent(input) {
    const students = getStudents();
    const certId = uid('CERT');
    const student = { ...input, certId, createdAt: Date.now() };
    students.push(student);
    write(KEYS.students, students);
    return student;
  }
  const findByCert  = (cid) => getStudents().find(s => s.certId === (cid||'').trim());
  const findByLogin = (college, roll) => getStudents()
    .find(s => s.college.toLowerCase() === (college||'').trim().toLowerCase()
            && s.roll.toLowerCase()    === (roll||'').trim().toLowerCase());

  // ---------- offers ----------
  const getOffers = () => read(KEYS.offers, []);
  function addOffer(o) {
    const offers = getOffers();
    const offer = { id: uid('OFFER'), status: 'pending', createdAt: Date.now(), ...o };
    offers.push(offer);
    write(KEYS.offers, offers);
    return offer;
  }
  const offersFor = (certId) => getOffers().filter(o => o.certId === certId);
  function setOfferStatus(id, status) {
    const offers = getOffers().map(o => o.id === id ? { ...o, status } : o);
    write(KEYS.offers, offers);
  }

  // ---------- lenders ----------
  const getLenders = () => read(KEYS.lenders, []);
  function saveLender(l) {
    const lenders = getLenders();
    const lender = { id: uid('LEND'), createdAt: Date.now(), ...l };
    lenders.push(lender);
    write(KEYS.lenders, lenders);
    return lender;
  }
  const matchingLenders = (score) => getLenders()
    .filter(l => Number(l.minScore || 0) <= score)
    .sort((a,b) => Number(a.rate||0) - Number(b.rate||0));

  // ---------- loan requests (students broadcast a need) ----------
  const getRequests = () => read(KEYS.requests, []);
  function upsertRequest(certId, payload) {
    const reqs = getRequests();
    const idx  = reqs.findIndex(r => r.certId === certId);
    const data = { id: idx >= 0 ? reqs[idx].id : uid('REQ'),
                   certId, createdAt: Date.now(), ...payload };
    if (idx >= 0) reqs[idx] = data; else reqs.push(data);
    write(KEYS.requests, reqs);
    return data;
  }
  function removeRequest(certId) {
    write(KEYS.requests, getRequests().filter(r => r.certId !== certId));
  }
  const requestFor = (certId) => getRequests().find(r => r.certId === certId);

  // ---------- admin password ----------
  const hasAdmin   = () => !!localStorage.getItem(KEYS.adminPwd);
  const setAdmin   = (pwd) => write(KEYS.adminPwd, btoa(pwd));   // demo-only obfuscation
  const checkAdmin = (pwd) => read(KEYS.adminPwd, null) === btoa(pwd);

  // ---------- session ----------
  const setSession   = (certId) => localStorage.setItem(KEYS.session, certId);
  const clearSession = () => localStorage.removeItem(KEYS.session);
  const currentStudent = () => {
    const cid = localStorage.getItem(KEYS.session);
    return cid ? findByCert(cid) : null;
  };

  // ---------- toast ----------
  function toast(msg) {
    let el = document.getElementById('toast');
    if (!el) { el = document.createElement('div'); el.id = 'toast'; document.body.appendChild(el); }
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(el._t);
    el._t = setTimeout(() => el.classList.remove('show'), 2200);
  }

  // ---------- gauge renderer ----------
  function renderGauge(el, score, opts={}) {
    const size = opts.size || 200;
    const stroke = opts.stroke || 14;
    const r = (size/2) - stroke;
    const c = 2 * Math.PI * r;
    const offset = c - (score/100) * c;
    el.classList.add('gauge');
    if (opts.mini) el.classList.add('gauge-mini');
    el.style.width = size+'px'; el.style.height = size+'px';
    el.innerHTML = `
      <svg width="${size}" height="${size}">
        <defs>
          <linearGradient id="gaugeGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%"  stop-color="#10b981"/>
            <stop offset="100%" stop-color="#34d399"/>
          </linearGradient>
        </defs>
        <circle class="gauge-track" cx="${size/2}" cy="${size/2}" r="${r}" fill="none" stroke-width="${stroke}"/>
        <circle class="gauge-fill"  cx="${size/2}" cy="${size/2}" r="${r}" fill="none" stroke-width="${stroke}"
                stroke-dasharray="${c}" stroke-dashoffset="${offset}"/>
      </svg>
      <div class="gauge-center">
        <div>
          <div class="gauge-num">${score}</div>
          <div class="gauge-label">/ 100</div>
        </div>
      </div>`;
  }

  global.TC = {
    KEYS, uid,
    computeScore, risk,
    getStudents, saveStudent, findByCert, findByLogin,
    getOffers, addOffer, offersFor, setOfferStatus,
    getLenders, saveLender, matchingLenders,
    getRequests, upsertRequest, removeRequest, requestFor,
    hasAdmin, setAdmin, checkAdmin,
    setSession, clearSession, currentStudent,
    toast, renderGauge,
  };
})(window);
