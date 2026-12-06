/* =======================================================================
   dados.js — só é usado em dados.html
   1) Rola um número aleatório de 1 até N quando o botão do dado é clicado.
   2) Se a pessoa estiver logada (ficha.html) e tiver pelo menos um
      personagem VINCULADO à conta, mostra um botão "Escolher personagem"
      que abre uma gaveta lateral com esses personagens; depois de
      escolher, dá pra somar o valor de uma perícia da ficha dele ao
      resultado do dado.
      Depende de roster-data.js, skills-data.js e auth.js (ordem de
      <script> importa).
   ======================================================================= */

document.addEventListener('DOMContentLoaded', () => {
  const resultado = document.getElementById('dado');
  const sidesLabel = document.getElementById('dado-sides');

  const painel = document.getElementById('diceCharPanel');
  const dica   = document.getElementById('diceLoginHint');
  const selectAttr = document.getElementById('diceAttrSelect');
  const breakdown  = document.getElementById('diceBreakdown');

  const btnEscolher   = document.getElementById('btnEscolherPersonagemDado');
  const pickerAvatar  = document.getElementById('diceCharPickerAvatar');
  const pickerNome    = document.getElementById('diceCharPickerName');
  const drawer        = document.getElementById('diceCharDrawer');
  const overlay       = document.getElementById('diceCharOverlay');
  const btnFecharDrawer = document.getElementById('btnFecharDiceDrawer');
  const drawerGrid     = document.getElementById('diceCharDrawerGrid');

  // roster-data.js / skills-data.js / auth.js só existem em páginas que os
  // carregam — como dados.js agora também é usado ali, checamos antes de
  // usar (defensivo).
  const temContaLocal = typeof Auth !== 'undefined' && typeof Roster !== 'undefined' && typeof SKILLS !== 'undefined';

  let personagemId = null; // id do personagem escolhido pra rodar o dado agora

  /* ---------- Gaveta lateral de escolha de personagem --------------------- */
  function abrirDrawer() {
    drawer.classList.add('open');
    overlay.classList.add('open');
    drawer.setAttribute('aria-hidden', 'false');
  }
  function fecharDrawer() {
    drawer.classList.remove('open');
    overlay.classList.remove('open');
    drawer.setAttribute('aria-hidden', 'true');
  }

  function renderDrawer() {
    drawerGrid.innerHTML = '';
    Auth.meusPersonagens().forEach(p => {
      const id = p.id;
      const item = document.createElement('button');
      item.type = 'button';
      item.className = 'dice-char-drawer-item' + (id === personagemId ? ' is-selected' : '');

      const avatar = document.createElement('span');
      avatar.className = 'dice-char-drawer-avatar';
      const img = document.createElement('img');
      img.src = p.img;
      img.alt = p.nome;
      avatar.appendChild(img);

      const nome = document.createElement('span');
      nome.className = 'dice-char-drawer-name';
      nome.textContent = p.nome;

      item.append(avatar, nome);
      item.addEventListener('click', () => {
        selecionarPersonagem(id);
        fecharDrawer();
      });
      drawerGrid.appendChild(item);
    });
  }

  function selecionarPersonagem(id) {
    personagemId = id;
    const p = Roster.porId(id);
    pickerAvatar.innerHTML = '';
    if (p) {
      const img = document.createElement('img');
      img.src = p.img;
      img.alt = p.nome;
      pickerAvatar.appendChild(img);
    }
    pickerNome.textContent = p ? p.nome : 'Escolher personagem';
    popularAtributos();
  }

  if (btnEscolher) {
    btnEscolher.addEventListener('click', () => { renderDrawer(); abrirDrawer(); });
    btnFecharDrawer.addEventListener('click', fecharDrawer);
    overlay.addEventListener('click', fecharDrawer);
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') fecharDrawer(); });
  }

  /* ---------- Monta o painel de personagem/perícia, se fizer sentido ----- */
  function popularPainel() {
    if (!temContaLocal) return;
    const usuario = Auth.usuarioAtual();
    const meus = usuario ? Auth.meusPersonagens() : [];

    if (!usuario || !meus.length) {
      painel.style.display = 'none';
      dica.style.display = 'block';
      personagemId = null;
      return;
    }
    painel.style.display = 'block';
    dica.style.display = 'none';

    // Se o personagem escolhido não está mais vinculado à conta (ou nada
    // foi escolhido ainda), cai pro primeiro personagem vinculado.
    if (!personagemId || !meus.some(p => p.id === personagemId)) {
      selecionarPersonagem(meus[0].id);
    } else {
      popularAtributos();
    }
  }

  function popularAtributos() {
    selectAttr.innerHTML = '<option value="">Nenhuma perícia</option>';
    if (!personagemId) return;
    const ficha = Auth.ficha(personagemId);
    if (!ficha) return;
    SKILLS.forEach(skill => {
      const opt = document.createElement('option');
      opt.value = skill.id;
      opt.textContent = `${skill.nome} (${ficha.atributos[skill.id] || 0})`;
      selectAttr.appendChild(opt);
    });
  }

  if (temContaLocal) {
    Auth.init().then(popularPainel);
  } else if (painel) {
    painel.style.display = 'none';
  }

  /* ---------- Rolar o dado ------------------------------------------------ */
  document.querySelectorAll('.dice-buttons .btn').forEach(btn => {
    btn.addEventListener('click', async () => {
      const sides = parseInt(btn.getAttribute('data-sides'), 10);

      btn.classList.add('rolling');
      setTimeout(() => btn.classList.remove('rolling'), 400);

      const comPersonagem = temContaLocal && painel.style.display !== 'none' && personagemId;
      const skillId = comPersonagem ? selectAttr.value : '';

      // O dado é sorteado no servidor e entra no histórico. Se estiver sem
      // internet, rola localmente (sem registrar).
      let r = temContaLocal ? await Auth.rolar(sides, comPersonagem ? personagemId : null, skillId) : { ok: false };
      if (!r.ok) {
        const n = Math.floor(Math.random() * sides) + 1;
        r = { ok: true, resultado: n, bonus: 0, total: n, local: true };
      }
      resultado.textContent = r.resultado;
      sidesLabel.textContent = `D${sides}`;

      if (!comPersonagem || r.local) { breakdown.style.display = 'none'; return; }

      const p = Roster.porId(personagemId);
      breakdown.style.display = 'block';
      breakdown.innerHTML = r.pericia
        ? `${p ? p.nome : ''}: ${r.resultado} + ${r.pericia} (${r.bonus}) = <strong>${r.total}</strong>`
        : `${p ? p.nome : ''}: ${r.resultado} + nenhuma perícia = <strong>${r.total}</strong>`;
    });
  });
});
