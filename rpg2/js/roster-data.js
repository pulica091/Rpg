/* roster-data.js — lista de personagens, agora vinda do Supabase
   (carregada por Auth.init() em auth.js). Edite pelo admin.html. */
const Roster = {
  todos() { return (typeof Estado !== 'undefined' && Estado.pub) ? Estado.pub.personagens : []; },
  porId(id) { return this.todos().find(p => p.id === id) || null; },
  async cadastrarNovo(nome, img) {
    const r = await Auth._chamar('cadastrar_personagem', { p_token: Auth._token(), p_campanha: CAMPANHA, p_nome: nome, p_img: img || '' });
    if (r.ok) { await Auth.init(); r.personagem = Roster.porId(r.personagem.id) || r.personagem; }
    return r;
  },
};
