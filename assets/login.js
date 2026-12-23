/* Sessão fictícia para demonstração em uma página pública. */
(() => {
  const key = 'auditoriatiss.demo.sessao';
  const byId = id => document.getElementById(id);
  const form = byId('loginForm');
  function showTool(active) {
    byId('demoLogin').hidden = active;
    byId('toolShell').hidden = !active;
  }
  function restore() {
    let active = false;
    try { active = sessionStorage.getItem(key) === 'turma'; } catch {}
    showTool(active);
  }
  restore();
  window.addEventListener('pageshow', event => { if (event.persisted) restore(); });
  form.addEventListener('submit', event => {
    event.preventDefault();
    if (byId('loginUser').value.trim() !== 'turma' || byId('loginPass').value !== 'guia123') {
      byId('loginError').textContent = 'Confira o usuário e a senha indicados na conta de teste.';
      byId('loginPass').focus();
      return;
    }
    try { sessionStorage.setItem(key, 'turma'); } catch {}
    form.reset();
    byId('loginError').textContent = '';
    showTool(true);
    document.querySelector('.toolsnav [aria-selected="true"]').focus();
  });
  byId('demoLogout').addEventListener('click', () => {
    try { sessionStorage.removeItem(key); } catch {}
    location.reload();
  });
})();
