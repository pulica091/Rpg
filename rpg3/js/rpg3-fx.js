/* RPG III — efeitos ocasionais de glitch e vitrificação.
   - Nada roda em "reduzir movimento", com a aba oculta ou enquanto a pessoa digita.
   - Intervalos longos e aleatórios; cada efeito dura menos de 1,5 s. */
(() => {
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const rnd = (a, b) => a + Math.random() * (b - a);
  const pick = list => list[Math.floor(Math.random() * list.length)];
  const typing = () => { const a = document.activeElement; return a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName); };
  const visible = el => { const r = el.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight && r.width > 0; };

  // Alvos de texto: títulos com data-text (os clones usam o próprio texto).
  const textTargets = [...document.querySelectorAll('h1[data-text], h2[data-text]')];
  textTargets.forEach(el => el.classList.add('fx-glitchable'));

  function glitchText() {
    const list = textTargets.filter(visible);
    if (!list.length) return;
    const el = pick(list);
    el.classList.add('fx-on');
    setTimeout(() => el.classList.remove('fx-on'), 480);
  }

  function tearBlock() {
    const list = [...document.querySelectorAll('.character-card, .rpg3-title .container, .dice-box, .sheet-card, .rpg3-home-copy p, .map-placeholder')].filter(visible);
    if (!list.length) return;
    const el = pick(list);
    el.classList.add('fx-tear');
    setTimeout(() => el.classList.remove('fx-tear'), 400);
  }

  function glint() {
    const list = [...document.querySelectorAll('.character-card, .dice-box, .sheet-card, .rpg3-title, .map-placeholder')].filter(visible);
    if (!list.length) return;
    const el = pick(list);
    el.classList.add('glass-shine', 'fx-glint');
    setTimeout(() => el.classList.remove('fx-glint'), 1150);
  }

  // Rachaduras: camada fixa criada uma vez e reaproveitada.
  const layer = document.createElement('div');
  layer.className = 'fx-shards'; layer.setAttribute('aria-hidden', 'true');
  const NS = 'http://www.w3.org/2000/svg';
  function buildShards() {
    const cx = 300, cy = 200, rays = 9 + Math.floor(rnd(0, 4));
    let cracks = '', facets = '';
    const pts = [];
    for (let i = 0; i < rays; i++) {
      const a = (i / rays) * Math.PI * 2 + rnd(-.18, .18), len = rnd(120, 280);
      let x = cx, y = cy, d = `M${cx} ${cy}`;
      const steps = 3 + Math.floor(rnd(0, 3));
      for (let s = 1; s <= steps; s++) {
        const l = len * s / steps, j = rnd(-.12, .12);
        x = cx + Math.cos(a + j) * l; y = cy + Math.sin(a + j) * l * .72;
        d += ` L${x.toFixed(1)} ${y.toFixed(1)}`;
      }
      pts.push([x, y]);
      cracks += `<path class="crack${i % 3 === 0 ? ' gold' : ''}" style="--len:${Math.round(len * 1.2)}" d="${d}"/>`;
    }
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      facets += `<polygon class="facet" style="--dx:${Math.round(rnd(-5, 5))}px;--dy:${Math.round(rnd(-4, 4))}px" points="${cx},${cy} ${a[0].toFixed(0)},${a[1].toFixed(0)} ${b[0].toFixed(0)},${b[1].toFixed(0)}"/>`;
    }
    return `<svg viewBox="0 0 600 400" xmlns="${NS}"><defs><linearGradient id="fxGlass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e8e2d2" stop-opacity=".22"/><stop offset=".5" stop-color="#9fd6c8" stop-opacity=".08"/><stop offset="1" stop-color="#d5a653" stop-opacity=".2"/></linearGradient></defs>${facets}${cracks}</svg>`;
  }
  document.body.appendChild(layer);
  function shatter(px, py) {
    layer.classList.remove('fx-on');
    layer.innerHTML = buildShards();
    layer.style.setProperty('--fx-x', typeof px === 'number' ? px + 'px' : rnd(18, 82).toFixed(0) + '%');
    layer.style.setProperty('--fx-y', typeof py === 'number' ? py + 'px' : rnd(22, 70).toFixed(0) + '%');
    layer.style.setProperty('--fx-r', rnd(-25, 25).toFixed(0) + 'deg');
    void layer.offsetWidth;
    layer.classList.add('fx-on');
    setTimeout(() => layer.classList.remove('fx-on'), 1550);
  }

  const effects = [
    [glitchText, 3], [tearBlock, 2], [glint, 3], [() => shatter(), 1]
  ];
  const bag = effects.flatMap(([f, w]) => Array(w).fill(f));
  let last = null;
  function schedule(first) {
    setTimeout(() => {
      if (!document.hidden && !typing()) {
        let f = pick(bag); if (f === last && Math.random() < .6) f = pick(bag);
        last = f; f();
        // às vezes um segundo "soluço" logo em seguida
        if (f === glitchText && Math.random() < .3) setTimeout(glitchText, 260);
      }
      schedule(false);
    }, first ? rnd(2200, 4200) : rnd(5500, 12000));
  }
  schedule(true);
  window.RPG3FX = { glitchText, tearBlock, glint, shatter };
})();
