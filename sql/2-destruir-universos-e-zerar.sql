-- Troque SUA_SENHA_DE_ADMIN e rode no SQL Editor do Supabase.
do $$
declare login jsonb; t text; d jsonb; u jsonb; c jsonb;
begin
  login := to_jsonb(public.admin_login(p_senha => 'SUA_SENHA_DE_ADMIN'));
  t := login->>'token';
  if t is null then raise exception 'Senha de administrador incorreta'; end if;
  execute format('select to_jsonb(public.admin_dados(p_token => %L))', t) into d;

  for u in select * from jsonb_array_elements(d->'universos') loop
    execute format('select public.admin_salvar_universo(p_token => %L, p_campanha => %L, p_id => %L, p_nome => %L, p_descricao => %L, p_status => %L, p_colide_com => %L, p_ordem => %L, p_visivel => %L)',
      t, 'rpg2', u->>'id', u->>'nome', u->>'descricao', 'destruido', null, u->>'ordem', u->>'visivel');
  end loop;

  for c in select * from jsonb_array_elements(d->'contadores') loop
    execute format('select public.admin_salvar_contador(p_token => %L, p_campanha => %L, p_chave => %L, p_nome => %L, p_valor => %L, p_descricao => %L, p_visivel => %L)',
      t, 'rpg2', c->>'chave', c->>'nome', '0', c->>'descricao', c->>'visivel');
  end loop;

  execute format('select public.admin_controlar_contagem(p_token => %L, p_acao => %L)', t, 'zerar');
end $$;
