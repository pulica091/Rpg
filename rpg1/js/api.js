/* api.js — chama as funções (RPC) do Supabase. Usado pelo site e pelo admin. */
async function rpc(nome, args) {
  if (/COLE-AQUI/.test(SUPABASE_URL + SUPABASE_ANON_KEY)) throw new Error('Falta preencher o arquivo supabase-config.js (URL e chave do Supabase).');
  const headers = { 'Content-Type': 'application/json', apikey: SUPABASE_ANON_KEY };
  if (SUPABASE_ANON_KEY.startsWith('eyJ')) headers.Authorization = 'Bearer ' + SUPABASE_ANON_KEY;
  const res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/${nome}`, {
    method: 'POST', headers, body: JSON.stringify(args || {}),
  });
  const txt = await res.text();
  let data = null;
  try { data = txt ? JSON.parse(txt) : null; } catch (e) { /* ignora */ }
  if (!res.ok) throw new Error((data && (data.message || data.hint)) || 'Erro ' + res.status);
  return data;
}
