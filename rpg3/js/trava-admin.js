/* Trava do RPG III: a página só aparece com a senha do administrador (conferida no Supabase). */
(function () {
  var trava = document.createElement('style');
  trava.textContent = 'body>*:not(#travaAdmin){display:none!important}';
  document.head.appendChild(trava);

  function config() {
    if (typeof SUPABASE_URL !== 'undefined') return Promise.resolve();
    return new Promise(function (ok, no) {
      var s = document.createElement('script');
      s.src = '../supabase-config.js'; s.onload = ok; s.onerror = no;
      document.head.appendChild(s);
    });
  }
  async function chamar(nome, args) {
    var h = { 'Content-Type': 'application/json', apikey: SUPABASE_ANON_KEY };
    if (SUPABASE_ANON_KEY.startsWith('eyJ')) h.Authorization = 'Bearer ' + SUPABASE_ANON_KEY;
    var r = await fetch(SUPABASE_URL + '/rest/v1/rpc/' + nome, { method: 'POST', headers: h, body: JSON.stringify(args) });
    if (!r.ok) throw new Error('recusado');
    return r.json();
  }

  document.addEventListener('DOMContentLoaded', async function () {
    var tela = document.createElement('div');
    tela.id = 'travaAdmin';
    tela.style.cssText = 'max-width:340px;margin:18vh auto;padding:0 16px;text-align:center;font-family:system-ui,sans-serif';
    tela.innerHTML = '<h2>RPG III — acesso restrito</h2>' +
      '<form><input type="password" placeholder="Senha de administrador" autocomplete="current-password" style="width:100%;padding:10px;font-size:16px;margin:8px 0">' +
      '<button style="width:100%;padding:10px;font-size:16px">Entrar</button></form><p></p><a href="../index.html">Voltar às campanhas</a>';
    document.body.appendChild(tela);
    var msg = tela.querySelector('p');
    function liberar() { tela.remove(); trava.remove(); window.dispatchEvent(new Event('resize')); }

    try {
      await config();
      var tok = sessionStorage.getItem('rpg-admin');
      if (tok) {
        var d = await chamar('admin_dados', { p_token: tok });
        if (d && d.ok !== false) return liberar();
      }
    } catch (e) { sessionStorage.removeItem('rpg-admin'); }

    tela.querySelector('form').onsubmit = async function (ev) {
      ev.preventDefault();
      try {
        var r = await chamar('admin_login', { p_senha: tela.querySelector('input').value });
        if (!r.ok) { msg.textContent = r.erro || 'Senha incorreta.'; return; }
        sessionStorage.setItem('rpg-admin', r.token);
        location.reload();
      } catch (e) { msg.textContent = 'Não foi possível conferir a senha. Verifique a conexão.'; }
    };
  });
})();
