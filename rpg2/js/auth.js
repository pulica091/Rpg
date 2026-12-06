/* =======================================================================
   auth.js — conta, vínculo e ficha, agora no Supabase.
   Mantém a mesma "cara" de antes: as LEITURAS (usuarioAtual, meusPersonagens,
   donoDe, ativos, ficha) são instantâneas, lidas de um cache; as AÇÕES
   (login, vincular, salvarFicha...) são async e atualizam o cache.
   Chame `await Auth.init()` uma vez ao abrir a página.
   Senhas ficam com hash no servidor. Esqueceu? O admin redefine em admin.html.
   ======================================================================= */
const TOKEN_KEY = 'rpg-token';
let LIMITE_PONTOS_FICHA = 25;
const Estado = { pub: null, eu: { usuario: null, vinculos: {}, jogando: [], fichas: {} } };
const SEM_CONEXAO = { ok: false, erro: 'Sem conexão com o servidor. Tente de novo.' };

const Auth = {
  _token() { try { return localStorage.getItem(TOKEN_KEY); } catch (e) { return null; } },
  _setToken(t) { try { t ? localStorage.setItem(TOKEN_KEY, t) : localStorage.removeItem(TOKEN_KEY); } catch (e) {} },
  async _chamar(fn, args) { try { return await rpc(fn, args); } catch (e) { console.error(e); return SEM_CONEXAO; } },

  async init() {
    try {
      Estado.pub = await rpc('estado_publico', { p_campanha: CAMPANHA });
      LIMITE_PONTOS_FICHA = Estado.pub.limite_pontos || 25;
      if (typeof SKILLS !== 'undefined' && Estado.pub.pericias.length) {
        SKILLS.length = 0; Estado.pub.pericias.forEach(p => SKILLS.push(p));
      }
    } catch (e) { console.error(e); if (!Estado.pub) Estado.pub = { personagens: [], universos: [], contadores: [], pericias: [] }; }
    await this.sync();
  },

  async sync() {
    const vazio = { usuario: null, vinculos: {}, jogando: [], fichas: {} };
    const t = this._token();
    if (!t) { Estado.eu = vazio; return; }
    try {
      const me = await rpc('meu_estado', { p_token: t });
      if (!me || !me.usuario) { this._setToken(null); Estado.eu = vazio; } else Estado.eu = me;
    } catch (e) { console.error(e); }
  },

  /* ---------- Conta ---------- */
  usuarioAtual() { return Estado.eu.usuario ? { usuario: Estado.eu.usuario } : null; },

  async _entrar(fn, usuario, senha) {
    const r = await this._chamar(fn, { p_usuario: usuario, p_senha: senha });
    if (r.ok) { this._setToken(r.token); await this.sync(); }
    return r;
  },
  registrar(usuario, senha) { return this._entrar('registrar', usuario, senha); },
  login(usuario, senha)     { return this._entrar('login', usuario, senha); },
  async logout() {
    const t = this._token();
    this._setToken(null); Estado.eu = { usuario: null, vinculos: {}, jogando: [], fichas: {} };
    if (t) { try { await rpc('logout', { p_token: t }); } catch (e) {} }
  },

  /* ---------- Vínculo ---------- */
  meusPersonagens() { return Roster.todos().filter(p => Estado.eu.vinculos[p.id] === 'eu'); },
  donoDe(id) { const v = Estado.eu.vinculos[id]; return v === 'eu' ? 'eu' : (v ? 'outro' : null); },

  async _acao(fn, extra) {
    const r = await this._chamar(fn, Object.assign({ p_token: this._token() }, extra));
    if (r.ok) await this.sync();
    return r;
  },
  vincular(id)    { return this._acao('vincular',    { p_personagem: id }); },
  desvincular(id) { return this._acao('desvincular', { p_personagem: id }); },

  /* ---------- "Jogando agora" ---------- */
  ativos() { return Estado.eu.jogando || []; },
  alternarAtivo(id) { return this._acao('alternar_jogando', { p_personagem: id }); },

  /* ---------- Ficha ---------- */
  ficha(id) {
    if (this.donoDe(id) !== 'eu') return null;
    return { atributos: Object.assign(fichaVazia(), Estado.eu.fichas[id] || {}) };
  },
  salvarFicha(id, atributos) { return this._acao('salvar_ficha', { p_personagem: id, p_atributos: atributos }); },

  /* ---------- Dado (sorteado no servidor e gravado no histórico) ---------- */
  async rolar(lados, personagemId, periciaId) {
    const r = await this._chamar('rolar_dado', {
      p_token: this._token(), p_lados: lados, p_personagem: personagemId || null, p_pericia: periciaId || null, p_campanha: CAMPANHA,
    });
    return r;
  },
};
