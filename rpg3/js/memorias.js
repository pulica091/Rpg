/* Mural e estante do RPG III. Só exibe: quem coloca ou remove é o mestre, pelo admin.html. */
(async () => {
  try {
    for (const item of await rpc('memorias_listar', {})) {
      const el = document.createElement('div');
      el.className = 'mem-item';
      const img = document.createElement('img');
      img.src = item.img; img.alt = item.nome || 'Lembrança';
      el.append(img);
      if (item.nome) { const s = document.createElement('span'); s.textContent = item.nome; el.append(s); }
      document.getElementById(item.lado).append(el);
    }
  } catch (e) { console.error('Não foi possível carregar as memórias:', e); }
})();
