/* roster-data.js — lista de personagens, agora vinda do Supabase
   (carregada por Auth.init() em auth.js). Edite pelo admin.html. */
/* Ajustes de nome e ícone (ficha, dados e vincular). Valem por cima do cadastro do Supabase. */
const ICONES = {
  trystan: '../rpg1/img/trystan-new1.jpg', thorn: '../rpg2/img/icone-thorn.jpg',
  arlecchino: '../rpg2/img/icone-arle.jpg', arlechinno: '../rpg2/img/icone-arle.jpg',
  haku: '../rpg2/img/icone-kartucho.jpg', kartucho: '../rpg2/img/icone-kartucho.jpg', nigihayami: '../rpg2/img/icone-kartucho.jpg',
  pietra: '../rpg2/img/victorie.jpg', victorie: '../rpg2/img/pietra-crianca.jpg',
};
const SEM_MEPHISTO = ['cass', 'cassandra', 'pietra', 'victorie', 'alister', 'victor'];
function ajustarPersonagem(p) {
  const chave = String(p.nome || '').trim().split(/\s+/)[0].toLowerCase();
  const nome = SEM_MEPHISTO.includes(chave) ? p.nome.replace(/\s*\bMephisto\b/gi, '') : p.nome;
  return Object.assign({}, p, { nome, img: ICONES[chave] || p.img });
}

const Roster = {
  todos() { return (typeof Estado !== 'undefined' && Estado.pub) ? Estado.pub.personagens.map(ajustarPersonagem) : []; },
  porId(id) { return this.todos().find(p => p.id === id) || null; },
  async cadastrarNovo(nome, img) {
    const r = await Auth._chamar('cadastrar_personagem', { p_token: Auth._token(), p_campanha: CAMPANHA, p_nome: nome, p_img: img || '' });
    if (r.ok) { await Auth.init(); r.personagem = Roster.porId(r.personagem.id) || r.personagem; }
    return r;
  },
};
