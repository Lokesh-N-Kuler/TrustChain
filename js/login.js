/* Student login: validates against localStorage and sets session. */
document.getElementById('login-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const college = document.getElementById('college').value;
  const roll    = document.getElementById('roll').value;
  const err     = document.getElementById('err');
  err.innerHTML = '';

  const student = TC.findByLogin(college, roll);
  if (!student) {
    err.innerHTML = `<div class="banner error">No record found. Check College & Roll, or ask admin to register you.</div>`;
    return;
  }
  TC.setSession(student.certId);
  TC.toast(`Welcome, ${student.name}`);
  setTimeout(() => location.href = 'dashboard.html', 400);
});
