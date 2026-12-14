-- Rode UMA vez no SQL Editor do Supabase.
create table if not exists public.memorias (
  id bigint generated always as identity primary key,
  lado text not null check (lado in ('mural','estante')),
  nome text not null default '',
  img text not null check (img like 'data:image/%' and length(img) < 3000000),
  criado_em timestamptz not null default now()
);
alter table public.memorias enable row level security;  -- sem policies: acesso só pelas funções

create or replace function public.memorias_listar()
returns jsonb language sql security definer set search_path = public as $$
  select coalesce(jsonb_agg(jsonb_build_object('id',id,'lado',lado,'nome',nome,'img',img) order by id), '[]'::jsonb)
  from public.memorias;
$$;

-- Confere o token usando a mesma função do painel do mestre.
create or replace function public.exigir_admin(p_token text)
returns void language plpgsql security definer set search_path = public as $$
declare d jsonb;
begin
  execute format('select to_jsonb(public.admin_dados(p_token => %L))', p_token) into d;
  if d is null or d->>'ok' = 'false' or not (d ? 'usuarios') then
    raise exception 'Sessão de administrador inválida';
  end if;
end $$;
revoke all on function public.exigir_admin(text) from public, anon, authenticated;

create or replace function public.admin_memoria_add(p_token text, p_lado text, p_nome text, p_img text)
returns jsonb language plpgsql security definer set search_path = public as $$
begin
  perform public.exigir_admin(p_token);
  insert into public.memorias (lado, nome, img) values (p_lado, left(coalesce(p_nome,''),40), p_img);
  return '{"ok":true}'::jsonb;
end $$;

create or replace function public.admin_memoria_apagar(p_token text, p_id bigint)
returns jsonb language plpgsql security definer set search_path = public as $$
begin
  perform public.exigir_admin(p_token);
  delete from public.memorias where id = p_id;
  return '{"ok":true}'::jsonb;
end $$;

grant execute on function public.memorias_listar() to anon, authenticated;
grant execute on function public.admin_memoria_add(text,text,text,text) to anon, authenticated;
grant execute on function public.admin_memoria_apagar(text,bigint) to anon, authenticated;
