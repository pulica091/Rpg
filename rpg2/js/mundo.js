/* mundo.js — contadores/universos (só existem no RPG II: a seção #mundoSection só deve estar na index do rpg2)
   e histórico de rolagens (#historicoRolagens, no dashboard de qualquer campanha).
   Tudo vem do Supabase; quem muda é você, pelo admin.html. */
(function () {
  const esc = (t) => String(t == null ? '' : t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const STATUS = { estavel: 'Estável', em_colisao: 'Em colisão', destruido: 'Destruído' };

  async function mundo() {
    const sec = document.getElementById('mundoSection');
    if (!sec) return;
    try {
      const e = await rpc('estado_publico', { p_campanha: CAMPANHA });
      const contadoresVisiveis = e.contadores.filter(c => c.chave !== 'principal');
      if (!contadoresVisiveis.length && !e.universos.length) return;
      document.getElementById('mundoContadores').innerHTML = contadoresVisiveis.map(c =>
        `<div class="counter-card" title="${esc(c.descricao)}"><span class="counter-value">${c.valor}</span><span class="counter-name">${esc(c.nome)}</span></div>`).join('');
      document.getElementById('mundoUniversos').innerHTML = e.universos.map(u =>
        `<article class="universe-card is-${u.status}">
           <span class="universe-status">${STATUS[u.status]}</span>
           <h3>${esc(u.nome)}</h3>
           ${u.colide_com_nome && u.status === 'em_colisao' ? `<p class="universe-clash">⚡ colidindo com ${esc(u.colide_com_nome)}</p>` : ''}
           ${u.descricao ? `<p>${esc(u.descricao)}</p>` : ''}
         </article>`).join('');
      sec.style.display = '';
    } catch (err) { console.error(err); }
  }

  async function historico() {
    const tb = document.getElementById('historicoRolagens');
    if (!tb) return;
    try {
      const rs = await rpc('historico_rolagens', { p_campanha: CAMPANHA, p_limite: 100 });
      tb.innerHTML = rs.length ? rs.map(r => {
        const quando = new Date(r.criado_em).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
        const quem = esc(r.personagem_nome || r.usuario_nome);
        const pericia = r.pericia_nome ? `${esc(r.pericia_nome)} (+${r.bonus})` : '—';
        return `<tr><td>${quando}</td><td>${quem}</td><td>D${r.lados}: ${r.resultado}</td><td>${pericia}</td><td><strong>${r.total}</strong></td></tr>`;
      }).join('') : '<tr><td colspan="5">Nenhuma rolagem ainda.</td></tr>';
    } catch (err) { tb.innerHTML = '<tr><td colspan="5">Não foi possível carregar o histórico.</td></tr>'; }
  }

  document.addEventListener('DOMContentLoaded', () => { mundo(); historico(); });
})();
