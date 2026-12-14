/* Página secreta: a Fênix (estilo HQ, Força Fênix) ocupa a tela inteira; depois de 10 s você volta. */
(() => {
  const INK = '#3a0a02';
  const defs = `<defs>
    <linearGradient id="fo" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff6c4"/><stop offset=".3" stop-color="#ffc42e"/><stop offset=".68" stop-color="#ff6a12"/><stop offset="1" stop-color="#c81f08"/></linearGradient>
    <linearGradient id="fi" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ffffff"/><stop offset=".45" stop-color="#ffe27a"/><stop offset="1" stop-color="#ff9a1f"/></linearGradient>
    <linearGradient id="fd" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ff8a1c"/><stop offset=".6" stop-color="#c8200a"/><stop offset="1" stop-color="#6e0b05"/></linearGradient>
    <linearGradient id="ft" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff0a0"/><stop offset=".4" stop-color="#ff9a1f"/><stop offset="1" stop-color="#b3180a"/></linearGradient>
    <radialGradient id="fb" cx=".5" cy=".35" r=".7"><stop offset="0" stop-color="#ffffff"/><stop offset=".35" stop-color="#ffe27a"/><stop offset=".75" stop-color="#ff8a1c"/><stop offset="1" stop-color="#d9360b"/></radialGradient>
    <radialGradient id="fg" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff6c8" stop-opacity=".95"/><stop offset=".45" stop-color="#ffa22e" stop-opacity=".5"/><stop offset="1" stop-color="#ff6a00" stop-opacity="0"/></radialGradient>
    <linearGradient id="fr" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe27a"/><stop offset=".5" stop-color="#ff7a14"/><stop offset="1" stop-color="#ffe27a"/></linearGradient>
  </defs>`;
  // lâmina de fogo apontando para +x (curva para cima), usada em asas, crista e cauda
  const blade = (len, curl, w, fill, ink = true, sw = 4) =>
    `<path d="M0 0C${len*.3} ${-w*.9} ${len*.62} ${-curl*.9-w*.8} ${len} ${-curl}C${len*.72} ${-curl*.35+w*.5} ${len*.34} ${w*.95} 0 ${w*.35}Z" fill="url(#${fill})"${ink ? ` stroke="${INK}" stroke-width="${sw}" stroke-linejoin="round"` : ''}/>`;
  function build(svg, W, H, wide) {
    const cx = W / 2, sy = H * (wide ? .41 : .38), sx = W * (wide ? .055 : .08);
    const R = wide ? W * .47 : W * .6, sw = wide ? 4 : 5;
    const hy = H * (wide ? .25 : .23), hr = W * (wide ? .042 : .09);
    let s = defs;
    // clarão atrás de tudo + raios de impacto de HQ + anel de fogo
    s += `<circle cx="${cx}" cy="${H*.45}" r="${Math.max(W,H)*.62}" fill="url(#fg)"/>`;
    let rays = '';
    for (let i = 0; i < 44; i++) {
      const a = (i / 44) * Math.PI * 2, a2 = a + Math.PI / 44 * .9, L = Math.max(W, H) * 1.3;
      rays += `<path d="M${cx} ${H*.45}L${cx + Math.cos(a)*L} ${H*.45 + Math.sin(a)*L}L${cx + Math.cos(a2)*L} ${H*.45 + Math.sin(a2)*L}Z" fill="#ffd25a" opacity="${i % 2 ? .1 : .05}"/>`;
    }
    s += `<g class="burst" style="transform-origin:${cx}px ${H*.45}px">${rays}</g>`;
    const rr = Math.min(W, H) * (wide ? .43 : .36);
    s += `<g class="halo" style="transform-origin:${cx}px ${H*.45}px"><circle cx="${cx}" cy="${H*.45}" r="${rr}" fill="none" stroke="url(#fr)" stroke-width="${wide ? 10 : 8}" stroke-dasharray="60 26 14 26" opacity=".85"/><circle cx="${cx}" cy="${H*.45}" r="${rr*1.1}" fill="none" stroke="#ffd25a" stroke-width="2.5" stroke-dasharray="4 14" opacity=".7"/></g>`;
    // cauda: fitas de fogo em "S"
    s += `<g>`;
    [-2, -1, 0, 1, 2].forEach((k, i) => {
      const x0 = cx + k * W * .012, y0 = H * .6, dx = k * W * (wide ? .07 : .12), yE = H * (1.02 - Math.abs(k) * .05), w = W * (wide ? .022 : .04) * (1 - Math.abs(k) * .12);
      s += `<g class="tail-f" style="transform-origin:${x0}px ${y0}px;animation-delay:${-i*.5}s"><path d="M${x0} ${y0}C${x0 - w + dx*.4} ${y0 + H*.14} ${x0 - w*1.4 - dx*.5} ${y0 + H*.26} ${x0 + dx} ${yE}C${x0 + w*1.4 - dx*.5} ${y0 + H*.26} ${x0 + w + dx*.4} ${y0 + H*.14} ${x0} ${y0}Z" fill="url(#ft)" stroke="${INK}" stroke-width="${sw}" stroke-linejoin="round"/></g>`;
    });
    s += `</g>`;
    // asas: lâminas curvas de fogo (fundo escuro, principal e brilho interno)
    const wing = () => {
      const n = 10; let g = '';
      for (let i = n - 1; i >= 0; i--) {
        const ang = -98 + i * 12.4, t = (i + .8) / (n + .6);
        const len = R * (.5 + .5 * Math.sin(Math.PI * t)), w = len * .2;
        const flip = ang < -42;                       // as de cima curvam para fora, as de baixo para cima
        const curl = len * (flip ? .42 : .34);
        const tf = `translate(${cx + sx} ${sy}) rotate(${ang})`;
        const inner = `${blade(len * 1.08, curl * 1.12, w * 1.15, 'fd', true, sw)}${blade(len, curl, w, 'fo', true, sw)}${blade(len * .6, curl * .6, w * .55, 'fi', false)}`;
        g += `<g transform="${tf}"><g class="blade" style="animation-delay:${-i*.23}s">${flip ? `<g transform="scale(1 -1)">${inner}</g>` : inner}</g></g>`;
      }
      return g;
    };
    s += `<g class="wing-r" style="transform-origin:${cx + sx}px ${sy}px">${wing()}</g>`;
    s += `<g class="wing-l" style="transform-origin:${cx - sx}px ${sy}px"><g transform="translate(${W} 0) scale(-1 1)">${wing()}</g></g>`;
    // corpo: peito em chama
    const bw = W * (wide ? .07 : .15), top = H * .3, bot = H * .66;
    s += `<g class="body-g" style="transform-origin:${cx}px ${H*.46}px">`;
    s += `<path d="M${cx} ${top}C${cx + bw} ${H*.36} ${cx + bw*.95} ${H*.52} ${cx} ${bot}C${cx - bw*.95} ${H*.52} ${cx - bw} ${H*.36} ${cx} ${top}Z" fill="url(#fb)" stroke="${INK}" stroke-width="${sw+1}" stroke-linejoin="round"/>`;
    for (let k = 0; k < 6; k++) s += `<path d="M${cx - bw*(.7-k*.06)} ${H*(.37+k*.05)}Q${cx} ${H*(.41+k*.05)} ${cx + bw*(.7-k*.06)} ${H*(.37+k*.05)}" fill="none" stroke="#fff6c8" stroke-opacity=".75" stroke-width="${sw*.8}" stroke-linecap="round"/>`;
    // crista de chamas varridas para trás
    for (const m of [1, -1]) {
      s += `<g transform="${m < 0 ? `translate(${W} 0) scale(-1 1)` : ''}">`;
      [-62, -76, -90, -104, -118].forEach((a, i) => {
        const len = hr * (3.2 - Math.abs(i - 2) * .55), w = len * .2;
        s += `<g transform="translate(${cx + hr*.2} ${hy - hr*.7}) rotate(${a})">${blade(len, len*.32, w, i % 2 ? 'fo' : 'fd', true, sw-1)}</g>`;
      });
      s += `</g>`;
    }
    // cabeça feroz, bico e olhos brancos incandescentes
    s += `<path d="M${cx} ${hy - hr*1.15}C${cx + hr} ${hy - hr*.85} ${cx + hr*1.15} ${hy + hr*.1} ${cx + hr*.38} ${hy + hr*.95}L${cx} ${hy + hr*2}L${cx - hr*.38} ${hy + hr*.95}C${cx - hr*1.15} ${hy + hr*.1} ${cx - hr} ${hy - hr*.85} ${cx} ${hy - hr*1.15}Z" fill="url(#fb)" stroke="${INK}" stroke-width="${sw+1}" stroke-linejoin="round"/>`;
    s += `<path d="M${cx - hr*.38} ${hy + hr*.95}L${cx} ${hy + hr*2}L${cx + hr*.38} ${hy + hr*.95}Q${cx} ${hy + hr*1.2} ${cx - hr*.38} ${hy + hr*.95}Z" fill="#ffc42e" stroke="${INK}" stroke-width="${sw}" stroke-linejoin="round"/>`;
    s += `<path d="M${cx} ${hy + hr*.4}V${hy + hr*1.15}" stroke="${INK}" stroke-width="${sw-1}" stroke-linecap="round"/>`;
    for (const m of [-1, 1]) {
      const ex = cx + m * hr * .5, ey = hy - hr * .05;
      s += `<ellipse class="eye-glow" cx="${ex}" cy="${ey}" rx="${hr*.55}" ry="${hr*.3}" fill="url(#fg)"/><path d="M${ex + m*hr*.54} ${ey - hr*.3}L${ex - m*hr*.42} ${ey + hr*.1}L${ex - m*hr*.38} ${ey + hr*.3}L${ex + m*hr*.48} ${ey - hr*.04}Z" fill="#ffffff" stroke="${INK}" stroke-width="${sw-1}" stroke-linejoin="round"/>`;
    }
    s += `<path d="M${cx - hr*.98} ${hy - hr*.62}L${cx - hr*.06} ${hy - hr*.14}M${cx + hr*.98} ${hy - hr*.62}L${cx + hr*.06} ${hy - hr*.14}" stroke="${INK}" stroke-width="${sw+1.5}" stroke-linecap="round"/>`;
    // juba de chamas no peito/pescoço
    for (const m of [1, -1]) {
      s += `<g transform="${m < 0 ? `translate(${W} 0) scale(-1 1)` : ''}">`;
      [58, 82, 106].forEach((a, i) => { const len = hr * (2.6 - i * .3); s += `<g transform="translate(${cx + bw*.35} ${H*.35}) rotate(${a})">${blade(len, len*.3, len*.2, i % 2 ? 'fo' : 'fd', true, sw-1)}</g>`; });
      s += `</g>`;
    }
    s += `</g>`;
    // línguas de fogo soltas
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * Math.PI * 2, r2 = Math.min(W, H) * (.24 + (i % 4) * .05);
      const x = cx + Math.cos(a) * r2 * (wide ? 1.8 : .95), y = H * .46 + Math.sin(a) * r2;
      s += `<g transform="translate(${x} ${y})"><g class="tongue" style="transform-origin:0 0;animation-delay:${-i*.17}s"><path d="M0 0C${W*.012} ${-H*.025} ${W*.006} ${-H*.05} 0 ${-H*.075}C${-W*.006} ${-H*.05} ${-W*.012} ${-H*.025} 0 0Z" fill="url(#fi)" stroke="${INK}" stroke-width="2.5" opacity=".92"/></g></g>`;
    }
    const sfx = wide ? 'W' : 'T';   // ids únicos por SVG (o escondido não pode roubar os gradientes)
    s = s.replace(/id="(f\w+)"/g, `id="$1${sfx}"`).replace(/url\(#(f\w+)\)/g, `url(#$1${sfx})`);
    svg.innerHTML = s;
  }
  build(document.getElementById('phxWide'), 1600, 1000, true);
  build(document.getElementById('phxTall'), 800, 1300, false);
  const em = document.getElementById('embers');
  for (let i = 0; i < 70; i++) {
    const e = document.createElement('i'), sz = 2 + Math.random() * 6;
    e.style.cssText = `left:${Math.random()*100}%;width:${sz}px;height:${sz}px;--d:${4 + Math.random()*6}s;--s:${-Math.random()*8}s;--x:${(Math.random()-.5)*160}px`;
    em.appendChild(e);
  }
  setTimeout(() => location.replace('personagens.html'), 10000);
})();
