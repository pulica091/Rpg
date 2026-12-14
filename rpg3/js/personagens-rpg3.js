/* Página de personagens do RPG III.
   Fonte principal: Supabase (Estado.pub.personagens). Reserva: RPG3_ROSTER (js/rpg3-roster.js).
   Cada cartão mostra só: retrato, nome, IDENTIFICAÇÃO (idade), HABILIDADES e HISTÓRIA. */
document.addEventListener('DOMContentLoaded', async () => {
  const grid = document.getElementById('characterGrid');
  const note = document.getElementById('characterNote');
  if (!grid) return;

  // Nomes de exibição do RPG III (não mexe no cadastro do banco).
  const displayNames = {
    natasha: 'Natasha Clifford Weber', joel: 'Joel Miller',
    cassandra: "Cassandra d'Ia Fontaine Lancaster", thorn: 'Thorn Leocadio Mephisto Volkov',
    trystan: 'Trystan Maverine', haku: 'Nigihayami Haku de La Croix Ravnos',
    arlecchino: 'Arlecchino Fontenelle Ravencour', charlotte: 'Charlotte Campbell'
  };
  const keyFor = p => String(p.id || '').replace(/^rpg3_/, '').toLowerCase();

  let db = [];
  try { await Auth.init(); db = Roster.todos() || []; } catch (e) { db = []; }
  const dbByKey = {}; db.forEach(p => { dbByKey[keyFor(p)] = p; });

  // Reserva primeiro (ordem do RPG III); depois qualquer personagem extra que venha do banco.
  const people = RPG3_ROSTER.map(r => ({ key: r.id, base: r, row: dbByKey[r.id] || null }));
  db.forEach(p => { if (!RPG3_ROSTER.some(r => r.id === keyFor(p))) people.push({ key: keyFor(p), base: null, row: p }); });

  const pick = (a, b) => (a != null && String(a).trim() !== '' && !(Array.isArray(a) && !a.length)) ? a : b;

  grid.innerHTML = people.map(({ key, base, row }, i) => {
    const name = displayNames[key] || (row && row.nome) || (base && base.nome) || 'Sem nome';
    const idadeRaw = pick(row && row.idade, base && base.idade);
    const idade = idadeRaw ? String(idadeRaw) : '';
    const habRaw = pick(row && row.habilidades, base ? base.habilidades : []);
    const habilidades = Array.isArray(habRaw) ? habRaw : String(habRaw || '').split(/\n+/).filter(Boolean);
    const historia = String(pick(row && row.historia, base && base.historia) || '');
    let imgs = base ? base.imgs.slice() : [];
    if (!imgs.length && row && row.img && !/logo-rpg3\.jpg$/i.test(row.img)) imgs = [row.img];
    const multi = imgs.length > 1;
    const blocks = [];
    if (idade) blocks.push(`<div class="stat-block"><h4>Identificação</h4><p>Idade: ${escHtml(idade)}</p></div>`);
    if (habilidades.length) blocks.push(`<div class="stat-block"><h4>Habilidades</h4>${habilidades.map(h => `<p>${escHtml(h)}</p>`).join('')}</div>`);
    return `<article class="character rpg3-char" data-key="${escHtml(key)}">
      <span class="cc-corner tl"></span><span class="cc-corner tr"></span><span class="cc-corner bl"></span><span class="cc-corner br"></span>
      <div class="portrait" data-i="0">
        <div class="portrait-track">${imgs.map(src => `<img src="${escHtml(src)}" alt="Retrato de ${escHtml(name)}" loading="lazy" onerror="this.style.visibility='hidden'">`).join('')}</div>
        ${multi ? `<button type="button" class="portrait-btn prev" aria-label="Foto anterior">&#10094;</button><button type="button" class="portrait-btn next" aria-label="Próxima foto">&#10095;</button><div class="portrait-dots">${imgs.map((_, k) => `<span class="${k ? '' : 'active'}"></span>`).join('')}</div>` : ''}
      </div>
      <div class="dossier">
        <h3>${escHtml(name)}</h3>
        ${blocks.length ? `<div class="stat-grid${blocks.length === 1 ? ' one' : ''}">${blocks.join('')}</div>` : ''}
        ${historia ? `<h4 class="bio-label">História</h4><div class="bio collapsed" id="bio-${i}">${historia.split(/\n\s*\n/).map(t => `<p>${escHtml(t)}</p>`).join('')}</div><button class="bio-toggle" type="button" aria-expanded="false" aria-controls="bio-${i}">Ler biografia completa</button>` : ''}
      </div>
    </article>`;
  }).join('');

  grid.querySelectorAll('.bio-toggle').forEach(btn => {
    const bio = document.getElementById(btn.getAttribute('aria-controls'));
    btn.addEventListener('click', () => {
      const open = bio.classList.toggle('collapsed') === false;
      btn.setAttribute('aria-expanded', String(open));
      btn.textContent = open ? 'Recolher biografia' : 'Ler biografia completa';
    });
  });
  grid.querySelectorAll('.portrait').forEach(box => {
    const track = box.querySelector('.portrait-track');
    const n = track.children.length;
    if (n < 2) return;
    const dots = box.querySelectorAll('.portrait-dots span');
    const go = d => {
      const k = (Number(box.dataset.i) + d + n) % n;
      box.dataset.i = k; track.style.transform = `translateX(-${k * 100}%)`;
      dots.forEach((el, j) => el.classList.toggle('active', j === k));
    };
    box.querySelector('.prev').addEventListener('click', () => go(-1));
    box.querySelector('.next').addEventListener('click', () => go(1));
  });
  if (note) note.hidden = true;
});

function escHtml(value) {
  return String(value == null ? '' : value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}
