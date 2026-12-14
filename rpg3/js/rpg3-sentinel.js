/* Sentinela da página de Personagens.
   De tempos em tempos, de forma aleatória, ele estende o braço, "atira" em um dos registros
   e o bloco some por cerca de 10 segundos (ficando como "registro apagado") antes de voltar. */
(() => {
  const watch = document.querySelector('.sentinel-watch');
  const body = watch && watch.querySelector('.sentinel-body');
  const armDown = watch && watch.querySelector('.sentinel-arm');
  if (!watch || !body || !armDown) return;
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const rnd = (a, b) => a + Math.random() * (b - a);
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const ERASED_MS = 10000;

  // Braço estendido: 4 peças (braço, cotovelo, antebraço, mão-canhão), as duas longas esticam.
  const NS = 'http://www.w3.org/2000/svg';
  const reach = document.createElement('div');
  reach.className = 'sentinel-reach'; reach.setAttribute('aria-hidden', 'true');
  reach.innerHTML = `
    <svg width="0" height="0" style="position:absolute"><defs>
      <linearGradient id="rcA" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#9560d0"/><stop offset=".55" stop-color="#6a3aa8"/><stop offset="1" stop-color="#34195c"/></linearGradient>
      <linearGradient id="rcB" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#7c4cb8"/><stop offset="1" stop-color="#3f2270"/></linearGradient>
      <linearGradient id="rcP" x1="0" y1="0" x2="1" y2="0"><stop stop-color="#d04fa6"/><stop offset="1" stop-color="#7a2f9c"/></linearGradient>
      <radialGradient id="rcG" cx=".5" cy=".5" r=".5"><stop stop-color="#fff"/><stop offset=".35" stop-color="#ff8cf0"/><stop offset="1" stop-color="#7a2fb5" stop-opacity="0"/></radialGradient>
    </defs></svg>
    <svg class="rc-up" viewBox="0 0 200 80" preserveAspectRatio="none"><polygon points="0,6 200,14 200,66 0,74" fill="url(#rcA)" stroke="#1b1030" stroke-width="3" vector-effect="non-scaling-stroke"/><polygon points="0,30 200,32 200,44 0,46" fill="url(#rcP)" opacity=".85"/></svg>
    <svg class="rc-elbow" viewBox="0 0 70 80"><circle cx="35" cy="40" r="30" fill="url(#rcB)" stroke="#1b1030" stroke-width="3"/><circle cx="35" cy="40" r="12" fill="#1b1030"/><circle cx="35" cy="40" r="7" fill="#d98cff"/></svg>
    <svg class="rc-fore" viewBox="0 0 200 80" preserveAspectRatio="none"><polygon points="0,14 200,10 200,70 0,66" fill="url(#rcB)" stroke="#1b1030" stroke-width="3" vector-effect="non-scaling-stroke"/><polygon points="150,10 200,10 200,70 150,66" fill="url(#rcP)" opacity=".9"/></svg>
    <svg class="rc-hand" viewBox="0 0 110 90"><polygon points="0,10 80,0 110,26 110,64 80,90 0,80" fill="url(#rcA)" stroke="#1b1030" stroke-width="3"/><circle class="rc-port" cx="90" cy="45" r="18" fill="#1b1030"/><circle class="rc-core" cx="90" cy="45" r="30" fill="url(#rcG)" opacity=".15"/><path d="M12 22h40M12 68h40" stroke="#d04fa6" stroke-width="5"/></svg>`;
  const beam = document.createElement('div'); beam.className = 'sentinel-beam'; beam.setAttribute('aria-hidden', 'true');
  const hit = document.createElement('div'); hit.className = 'sentinel-hit'; hit.setAttribute('aria-hidden', 'true');
  document.body.append(reach, beam, hit);

  const pivot = () => {            // ombro direito do Sentinela na tela
    const r = body.getBoundingClientRect();
    return { x: r.left + r.width * (446 / 520), y: r.top + r.height * (292 / 1120) };
  };
  const eligible = () => [...document.querySelectorAll('.rpg3-char')].filter(c => {
    if (c.classList.contains('erased') || c.classList.contains('zap')) return false;
    const r = c.getBoundingClientRect();
    const vis = Math.min(r.bottom, innerHeight) - Math.max(r.top, 0);
    return vis > Math.min(r.height, innerHeight) * 0.45 && r.left < innerWidth - 40;
  });
  function aimAt(card, extend) {
    const p = pivot(), r = card.getBoundingClientRect();
    const tx = r.left + r.width * 0.5, ty = r.top + r.height * 0.5;
    const toLeft = Math.max(r.left + 18, p.x + 160);
    const ang = Math.atan2(ty - p.y, toLeft - p.x);
    const len = extend ? Math.max(260, Math.hypot(toLeft - p.x, ty - p.y)) : 120;
    reach.style.left = p.x + 'px'; reach.style.top = p.y + 'px';
    reach.style.setProperty('--len', len + 'px');
    reach.style.setProperty('--ang', ang + 'rad');
    return { p, ang, len, tx, ty };
  }

  let busy = false;
  async function attack() {
    if (busy || document.hidden) return false;
    const list = eligible();
    if (!list.length) return false;
    busy = true;
    const card = list[Math.floor(Math.random() * list.length)];
    // 1) alerta: olhos acendem
    watch.classList.add('alert'); await wait(750);
    // 2) estende o braço (o braço "caído" some e o braço estendido cresce)
    armDown.style.opacity = '0';
    aimAt(card, false); reach.classList.add('on');
    await wait(60); aimAt(card, true);
    await wait(650);
    // 3) carrega o canhão
    reach.classList.add('charge'); await wait(450);
    // 4) dispara
    const aim = aimAt(card, true);
    const hx = aim.p.x + Math.cos(aim.ang) * aim.len, hy = aim.p.y + Math.sin(aim.ang) * aim.len;
    const cr = card.getBoundingClientRect(), cx = cr.left + cr.width / 2, cy = cr.top + cr.height / 2;
    const dist = Math.hypot(cx - hx, cy - hy), a2 = Math.atan2(cy - hy, cx - hx);
    beam.style.cssText = `left:${hx}px;top:${hy}px;width:${dist}px;transform:rotate(${a2}rad)`;
    beam.classList.remove('fire'); void beam.offsetWidth; beam.classList.add('fire');
    hit.style.cssText = `left:${cx}px;top:${cy}px`; hit.classList.remove('fire'); void hit.offsetWidth; hit.classList.add('fire');
    card.classList.add('zap');
    if (window.RPG3FX && RPG3FX.shatter) RPG3FX.shatter(cx, cy);
    await wait(700);
    // 5) o bloco some
    card.classList.remove('zap'); card.classList.add('erased');
    reach.classList.remove('charge');
    await wait(250);
    // 6) recolhe o braço
    aimAt(card, false); await wait(500);
    reach.classList.remove('on'); armDown.style.opacity = ''; watch.classList.remove('alert');
    busy = false;
    // 7) volta depois de ~10 s
    setTimeout(() => {
      card.classList.remove('erased'); card.classList.add('restoring');
      setTimeout(() => card.classList.remove('restoring'), 900);
    }, ERASED_MS - 1000);
    return true;
  }

  function schedule(first) {
    setTimeout(async () => {
      const ok = await attack();
      schedule(!ok && false);
    }, first ? rnd(9000, 16000) : rnd(26000, 52000));
  }
  schedule(true);
  window.RPG3SENTINEL = { attack };
})();
