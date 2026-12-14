/* Adapter for the legacy RPG II results dashboard, backed by Supabase RPC. */
window.DB = { ligado: () => !/COLE-AQUI/.test(SUPABASE_URL + SUPABASE_ANON_KEY) };
Auth.carregar = () => Auth.init();
async function buscarRolagens(limite) {
  const rows = await rpc('historico_rolagens', { p_campanha: CAMPANHA, p_limite: limite || 500 });
  return (rows || []).map(r => ({
    slug: r.personagem_id, personagem_id: r.personagem_id, personagem_nome: r.personagem_nome,
    usuario_nome: r.usuario_nome, dado_lados: r.lados, valor_dado: r.resultado,
    valor_atributo: r.bonus, resultado: r.total, atributo_usado: r.pericia_id,
    rolado_em: r.criado_em, dificuldade: null, sucesso: null
  }));
}
window.Rolagens = {
  async daMesa(limite) { return buscarRolagens(limite); },
  async minhas() {
    const user = Auth.usuarioAtual();
    const rows = await buscarRolagens(500);
    const nomeConta = String(user && user.usuario || '').trim().toLocaleLowerCase('pt-BR');
    return rows.filter(r => String(r.usuario_nome || '').trim().toLocaleLowerCase('pt-BR') === nomeConta);
  }
};
