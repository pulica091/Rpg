/* Navegação comum do RPG III. Executado no fim do HTML, antes do DOMContentLoaded. */
(() => {
  const links = [
    ['index.html','Início'],['personagens.html','Personagens'],['dados.html','Dados'],
    ['ficha.html','Fichas'],['mapa.html','Mapa'],['resistencia.html','Resistência'],['memorias.html','Memórias']
  ];
  const nav = document.querySelector('.site-nav');
  if (nav) nav.innerHTML = `<div class="container">
    <a href="index.html" class="brand"><span class="brand-badge"><img src="img/logo-rpg3.jpg" alt="RPG III — Dias de um Passado Esquecido"></span></a>
    <ul class="nav-links">${links.map(([href,label])=>`<li><a href="${href}">${label}</a></li>`).join('')}</ul>
    <div class="nav-actions">
      <div class="campaign-switch" id="campaignSwitch"><button class="campaign-trigger" id="campaignTrigger" aria-haspopup="true" aria-expanded="false">RPG III <span class="chevron">▾</span></button>
        <div class="campaign-panel">
          <a class="campaign-item" href="../rpg1/index.html"><span class="campaign-thumb"><img src="../rpg1/img/logo-rpg1.jpg" alt=""></span><span class="campaign-text"><span class="campaign-name">RPG I — Primeiro Dia</span><span class="campaign-tag">Disponível</span></span></a>
          <a class="campaign-item" href="../rpg2/index.html"><span class="campaign-thumb"><img src="../rpg2/img/logo-rpg2.jpg" alt=""></span><span class="campaign-text"><span class="campaign-name">RPG II — Dia do Julgamento Final</span><span class="campaign-tag">Disponível</span></span></a>
          <a class="campaign-item is-active" href="index.html"><span class="campaign-thumb"><img src="img/logo-rpg3.jpg" alt=""></span><span class="campaign-text"><span class="campaign-name">RPG III — Dias de um Passado Esquecido</span><span class="campaign-tag">Campanha atual</span></span></a>
        </div>
      </div>
      <a href="../downloads.html" class="downloads-link" aria-label="Downloads" title="Downloads">⬇</a>
      <button class="theme-toggle" id="themeToggle" aria-label="Alternar modo claro/escuro"><span class="icon-sun">☀</span><span class="icon-moon">☾</span></button>
      <button class="nav-toggle" aria-label="Abrir menu">☰</button>
    </div>
  </div>`;
  const footer = document.querySelector('.footer-links');
  if (footer) footer.innerHTML = links.map(([href,label])=>`<li><a href="${href}">${label}</a></li>`).join('');
  const here = location.pathname.split('/').pop() || 'index.html';
  const drawerNav = document.querySelector('.acc-nav-list');
  if (drawerNav) drawerNav.innerHTML = links.map(([href,label])=>`<li><a href="${href}"${href===here?' class="active"':''}>${label}</a></li>`).join('');
  // Efeitos de glitch e vitrificação (arquivos próprios, carregados em todas as páginas).
  const fxCss = document.createElement('link'); fxCss.rel = 'stylesheet'; fxCss.href = 'css/rpg3-fx.css'; document.head.appendChild(fxCss);
  const fxJs = document.createElement('script'); fxJs.src = 'js/rpg3-fx.js'; fxJs.defer = true; document.head.appendChild(fxJs);
  document.documentElement.dataset.campaign = 'rpg3';
  document.body.dataset.page = location.pathname.split('/').pop() || 'index.html';
})();

/* Capa de Destino: respeita "reduzir movimento" e pausa a animação SVG quando necessário. */
document.addEventListener('DOMContentLoaded', () => {
  const cloak = document.querySelector('svg.cloak');
  if (!cloak || typeof cloak.pauseAnimations !== 'function') return;
  const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
  const apply = () => mq.matches ? cloak.pauseAnimations() : cloak.unpauseAnimations();
  apply();
  mq.addEventListener && mq.addEventListener('change', apply);
  document.addEventListener('visibilitychange', () => document.hidden ? cloak.pauseAnimations() : apply());
});

/* Fotos de personagens cadastradas como "img/arquivo.jpg": se o arquivo não existir em rpg3/img,
   tenta a mesma foto nas pastas do RPG I e do RPG II antes de desistir. */
document.addEventListener('error', e => {
  const el = e.target;
  if (!el || el.tagName !== 'IMG') return;
  const src = el.getAttribute('src') || '';
  if (!/^img\/[^/]+\.(jpe?g|png|gif|webp)$/i.test(src) && !el.dataset.fb) return;
  const file = (el.dataset.file || src.split('/').pop());
  const step = Number(el.dataset.fb || 0);
  const tries = ['../rpg1/img/', '../rpg2/img/'];
  if (step >= tries.length) return;
  el.dataset.file = file; el.dataset.fb = String(step + 1);
  el.src = tries[step] + file;
}, true);


/* Página inicial: o texto contorna a diagonal da capa (que é estreita no alto e larga embaixo). */
(() => {
  const art = document.querySelector('.rpg3-home-copy');
  const fl = art && art.querySelector('.cape-float');
  const last = art && art.querySelector('p:last-of-type');
  if (!fl || !last) return;
  let raf = 0;
  const need = () => {
    const r = art.getBoundingClientRect(), lr = last.getBoundingClientRect();
    return Math.ceil(lr.bottom - r.top + parseFloat(getComputedStyle(last).marginBottom || 0));
  };
  const fit = () => {
    fl.style.height = '0px';
    let h = need();
    for (let i = 0; i < 6; i++) { fl.style.height = h + 'px'; const n = need(); if (n <= h + 1) break; h = n; }
    fl.style.height = h + 'px';
  };
  const later = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(fit); };
  fit();
  window.addEventListener('load', later);
  window.addEventListener('resize', later);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(later);
})();
