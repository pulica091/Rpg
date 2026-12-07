/* =======================================================================
   personagens.js — só é usado em personagens.html
   1) Botões das três famílias (troca o painel visível)
   2) Slider de retrato de cada personagem (setas + pontinhos)
   3) Botão "Ler biografia completa" (expande o texto)
   ======================================================================= */

document.addEventListener('DOMContentLoaded', () => {

  // --- 0) Troca de família ----------------------------------------------
  // Cada botão tem data-family com o id do painel correspondente.
  // A família escolhida fica na URL (#weber-miller), então dá pra mandar
  // o link de uma família específica pra alguém da mesa.
  const botoesFamilia  = document.querySelectorAll('.family-btn');
  const paineisFamilia = document.querySelectorAll('.family-panel');

  function mostrarFamilia(id, rolar) {
    let achou = false;
    paineisFamilia.forEach(p => {
      const ativo = p.id === id;
      if (ativo) achou = true;
      p.classList.toggle('is-active', ativo);
    });
    if (!achou) return false;

    botoesFamilia.forEach(b => {
      b.classList.toggle('is-active', b.dataset.family === id);
    });

    // Os blocos do painel novo entram com .reveal, que só "acende" quando
    // o observador os vê. Como eles estavam escondidos até agora, o
    // observador nunca disparou — então acendemos na mão.
    paineisFamilia.forEach(p => {
      if (p.id === id) p.querySelectorAll('.reveal').forEach(el => el.classList.add('in'));
    });

    if (rolar) {
      const topo = document.getElementById('familias');
      if (topo) window.scrollTo({ top: topo.offsetTop - 70, behavior: 'smooth' });
    }
    return true;
  }

  botoesFamilia.forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.family;
      if (mostrarFamilia(id, true)) history.replaceState(null, '', '#' + id);
    });
  });

  // Abre direto na família pedida pela URL, se houver.
  if (location.hash) mostrarFamilia(location.hash.slice(1), false);

  // --- 1) Sliders de retrato -------------------------------------------
  document.querySelectorAll('.portrait[data-slider]').forEach(portrait => {
    const track  = portrait.querySelector('.portrait-track');
    const images = track.querySelectorAll('img');
    const dotsBox = portrait.querySelector('.portrait-dots');
    let index = 0;

    // Quem tem uma foto só (Charlotte, por exemplo) não recebe setas nem
    // pontinhos no HTML — então aqui não há nada a ligar.
    if (!dotsBox || images.length < 2) return;

    // cria um pontinho para cada foto
    images.forEach((_, i) => {
      const dot = document.createElement('span');
      if (i === 0) dot.classList.add('active');
      dotsBox.appendChild(dot);
    });
    const dots = dotsBox.querySelectorAll('span');

    function goTo(i) {
      index = (i + images.length) % images.length;
      track.style.transform = `translateX(-${index * 100}%)`;
      dots.forEach((d, di) => d.classList.toggle('active', di === index));
    }

    const anterior = portrait.querySelector('.prev');
    const proxima  = portrait.querySelector('.next');
    if (anterior) anterior.addEventListener('click', () => goTo(index - 1));
    if (proxima)  proxima.addEventListener('click', () => goTo(index + 1));
  });

  // Biografias completas abrem em um painel de leitura apenas com o texto.

});


/* =======================================================================
   4) "Ler mais" dos filhos — o card expande na tela só com o texto.
   O texto inteiro já está no HTML do card (escondido por CSS); aqui só
   copiamos pro painel. Abre a partir do lugar do card e volta pra ele.
   ======================================================================= */
document.addEventListener('DOMContentLoaded', () => {
  const reduzir = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let aberto = null;   // { overlay, painel, card, botao }

  function deslocamento(card, painel) {
    const a = card.getBoundingClientRect();
    const b = painel.getBoundingClientRect();
    return {
      dx: a.left - b.left, dy: a.top - b.top,
      sx: a.width / b.width, sy: Math.min(a.height / b.height, 1)
    };
  }

  function abrir(card, botao) {
    if (aberto) return;
    const nome   = card.querySelector('h4').textContent;
    const idade  = (card.querySelector('.kid-idade') || {}).textContent || '';
    const linhas = card.querySelector('.kid-linhas');
    const blocos = card.querySelector('.kid-blocos');

    const overlay = document.createElement('div');
    overlay.className = 'kid-overlay';
    const painel = document.createElement('div');
    painel.className = 'kid-painel';
    painel.setAttribute('role', 'dialog');
    painel.setAttribute('aria-modal', 'true');
    painel.setAttribute('aria-label', nome);
    // herda a cor da família do card
    const cor = getComputedStyle(card).getPropertyValue('--fam-color');
    if (cor) painel.style.setProperty('--fam-color', cor.trim());

    painel.innerHTML =
      '<button type="button" class="kid-fechar" aria-label="Fechar">✕</button>' +
      (idade ? '<p class="kid-painel-idade"></p>' : '') +
      '<h3></h3>';
    if (idade) painel.querySelector('.kid-painel-idade').textContent = idade;
    painel.querySelector('h3').textContent = nome;
    if (linhas) painel.appendChild(linhas.cloneNode(true));
    if (blocos) painel.appendChild(blocos.cloneNode(true));

    overlay.appendChild(painel);
    document.body.appendChild(overlay);
    document.body.classList.add('kid-aberto');
    aberto = { overlay, painel, card, botao };

    if (!reduzir && painel.animate) {
      const d = deslocamento(card, painel);
      painel.animate([
        { transform: 'translate(' + d.dx + 'px,' + d.dy + 'px) scale(' + d.sx + ',' + d.sy + ')', opacity: 0.3 },
        { transform: 'none', opacity: 1 }
      ], { duration: 320, easing: 'cubic-bezier(.2,.8,.2,1)' });
      overlay.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 240 });
    }
    painel.querySelector('.kid-fechar').focus({ preventScroll: true });

    overlay.addEventListener('click', ev => { if (ev.target === overlay) fechar(); });
    painel.querySelector('.kid-fechar').addEventListener('click', fechar);
  }

  function fechar() {
    if (!aberto) return;
    const { overlay, painel, card, botao } = aberto;
    aberto = null;
    function limpar() {
      overlay.remove();
      document.body.classList.remove('kid-aberto');
      if (botao) botao.focus({ preventScroll: true });
    }
    if (!reduzir && painel.animate && document.body.contains(card)) {
      const d = deslocamento(card, painel);
      painel.animate([
        { transform: 'none', opacity: 1 },
        { transform: 'translate(' + d.dx + 'px,' + d.dy + 'px) scale(' + d.sx + ',' + d.sy + ')', opacity: 0 }
      ], { duration: 240, easing: 'ease-in', fill: 'forwards' });
      overlay.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 240, fill: 'forwards' }).onfinish = limpar;
    } else limpar();
  }

  document.querySelectorAll('.kid-mais').forEach(btn => {
    btn.addEventListener('click', () => abrir(btn.closest('.kid'), btn));
  });
  document.addEventListener('keydown', ev => { if (ev.key === 'Escape') fechar(); });
});


document.addEventListener('DOMContentLoaded', () => {
  let aberto;
  function fechar() {
    if (!aberto) return;
    aberto.remove();
    document.body.classList.remove('kid-aberto');
    aberto = null;
  }
  document.querySelectorAll('.bio-toggle').forEach(botao => botao.addEventListener('click', () => {
    if (aberto) return;
    const dossier = botao.closest('.dossier');
    const bio = dossier && dossier.querySelector('.bio');
    if (!bio) return;
    const overlay = document.createElement('div');
    overlay.className = 'kid-overlay';
    const painel = document.createElement('div');
    painel.className = 'kid-painel';
    painel.setAttribute('role', 'dialog');
    painel.setAttribute('aria-modal', 'true');
    const fecharBtn = document.createElement('button');
    fecharBtn.type = 'button';
    fecharBtn.className = 'kid-fechar';
    fecharBtn.setAttribute('aria-label', 'Fechar');
    fecharBtn.textContent = '✕';
    const titulo = document.createElement('h3');
    titulo.textContent = dossier.querySelector('h3').textContent;
    const texto = document.createElement('div');
    texto.className = 'kid-blocos';
    const bloco = document.createElement('div');
    bloco.className = 'kid-bloco';
    const cabecalho = document.createElement('h5');
    cabecalho.textContent = 'Registro';
    const paragrafo = document.createElement('p');
    paragrafo.innerHTML = bio.innerHTML;
    bloco.append(cabecalho, paragrafo);
    texto.appendChild(bloco);
    painel.append(fecharBtn, titulo, texto);
    overlay.appendChild(painel);
    document.body.appendChild(overlay);
    document.body.classList.add('kid-aberto');
    aberto = overlay;
    fecharBtn.addEventListener('click', fechar);
    overlay.addEventListener('click', ev => { if (ev.target === overlay) fechar(); });
    fecharBtn.focus({preventScroll: true});
  }));
  document.addEventListener('keydown', ev => { if (ev.key === 'Escape') fechar(); });
});
