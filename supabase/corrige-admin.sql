-- Correção para o Supabase aceitar os DELETEs das funções administrativas.
-- Execute no SQL Editor do mesmo projeto usado pelo site.

create or replace function public.admin_login(p_senha text) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare h text; t text;
begin
  if (select count(*) from admin_tentativas where em > now() - interval '15 minutes') >= 5 then
    return jsonb_build_object('ok', false, 'erro', 'Muitas tentativas. Espere 15 minutos.');
  end if;
  select valor into h from config where chave = 'admin_hash';
  if h is null or h <> extensions.crypt(coalesce(p_senha, ''), h) then
    insert into admin_tentativas default values;
    return jsonb_build_object('ok', false, 'erro', 'Senha de administrador incorreta.');
  end if;
  delete from admin_tentativas where true;
  delete from admin_sessoes where expira_em < now();
  t := encode(extensions.gen_random_bytes(32), 'hex');
  insert into admin_sessoes (token) values (t);
  return jsonb_build_object('ok', true, 'token', t);
end $$;

create or replace function public.admin_apagar_rolagens(p_token text, p_id bigint default null) returns jsonb
language plpgsql security definer set search_path = public as $$
begin
  perform _exige_admin(p_token);
  if p_id is null then delete from rolagens where true;
  else delete from rolagens where id = p_id;
  end if;
  return jsonb_build_object('ok', true);
end $$;
