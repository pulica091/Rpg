-- Relógio regressivo do RPG II: compartilha semanas, dias, horas e minutos.
-- Rode este arquivo no SQL Editor depois da instalação anterior do Supabase.

create table if not exists public.contador_relogio (
  id text primary key check (id = 'rpg2'),
  rotulo text not null default 'Colisão da Terra-616',
  total_inicial bigint not null default 2419200 check (total_inicial >= 0),
  restante bigint not null default 2419200 check (restante >= 0),
  multiplicador numeric not null default 1 check (multiplicador > 0),
  status text not null default 'parado' check (status in ('parado','rodando','pausado','zerado')),
  iniciado_em timestamptz,
  atualizado_em timestamptz not null default now()
);

alter table public.contador_relogio enable row level security;
revoke all on public.contador_relogio from anon, authenticated;

insert into public.contador_relogio (id, rotulo, total_inicial, restante, multiplicador, status)
values ('rpg2', 'Colisão da Terra-616', 2419200, 2419200, 1, 'parado')
on conflict (id) do nothing;

create or replace function public.estado_contagem() returns jsonb
language sql security definer stable set search_path = public as $$
  select jsonb_build_object(
    'rotulo', rotulo,
    'total_inicial', total_inicial,
    'restante', case when status = 'rodando'
      then greatest(0, floor(restante::numeric - extract(epoch from (now() - atualizado_em)) * multiplicador)::bigint)
      else restante end,
    'multiplicador', multiplicador,
    'status', case when status = 'rodando'
      and restante::numeric - extract(epoch from (now() - atualizado_em)) * multiplicador <= 0
      then 'zerado' else status end,
    'iniciado_em', iniciado_em,
    'atualizado_em', atualizado_em
  )
  from public.contador_relogio where id = 'rpg2';
$$;

create or replace function public.admin_controlar_contagem(
  p_token text,
  p_acao text,
  p_semanas int default null,
  p_dias int default null,
  p_horas int default null,
  p_minutos int default null,
  p_multiplicador numeric default null,
  p_rotulo text default null,
  p_segundos bigint default null,
  p_aplicar boolean default false
) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  c public.contador_relogio%rowtype;
  v_agora timestamptz := now();
  v_restante bigint;
  v_total bigint;
  v_status text;
  v_mult numeric;
  v_rotulo text;
  v_segundos bigint;
begin
  perform public._exige_admin(p_token);
  select * into c from public.contador_relogio where id = 'rpg2' for update;
  if not found then raise exception 'Relógio do RPG II não foi inicializado.'; end if;

  v_total := c.total_inicial;
  v_restante := c.restante;
  v_status := c.status;
  v_mult := c.multiplicador;
  v_rotulo := c.rotulo;
  if c.status = 'rodando' then
    v_restante := greatest(0, floor(c.restante::numeric - extract(epoch from (v_agora - c.atualizado_em)) * c.multiplicador)::bigint);
    if v_restante = 0 then v_status := 'zerado'; end if;
  end if;

  case p_acao
    when 'definir' then
      v_segundos := greatest(0, coalesce(p_semanas,0)::bigint * 604800
        + coalesce(p_dias,0)::bigint * 86400
        + coalesce(p_horas,0)::bigint * 3600
        + coalesce(p_minutos,0)::bigint * 60);
      if v_segundos = 0 then return jsonb_build_object('ok', false, 'erro', 'Defina um tempo maior que zero.'); end if;
      v_total := v_segundos;
      v_restante := v_segundos;
      v_status := 'pausado';
      c.iniciado_em := null;
    when 'iniciar' then
      if v_restante <= 0 then v_restante := v_total; end if;
      v_status := 'rodando';
      c.iniciado_em := coalesce(c.iniciado_em, v_agora);
    when 'pausar' then
      if v_status = 'rodando' then v_status := 'pausado'; end if;
    when 'continuar' then
      if v_restante > 0 then v_status := 'rodando'; end if;
    when 'reiniciar' then
      v_restante := v_total;
      v_status := 'rodando';
      c.iniciado_em := v_agora;
    when 'zerar' then
      v_restante := 0;
      v_status := 'zerado';
    when 'definir_tempo' then
      v_restante := greatest(0, coalesce(p_segundos, 0));
      if v_restante = 0 then v_status := 'zerado'; end if;
    when 'definir_inicial' then
      v_total := greatest(0, coalesce(p_segundos, v_total));
      if p_aplicar then
        v_restante := v_total;
        v_status := 'pausado';
        c.iniciado_em := null;
      end if;
    when 'multiplicador' then
      if p_multiplicador is null or p_multiplicador <= 0 or p_multiplicador > 100 then
        return jsonb_build_object('ok', false, 'erro', 'A velocidade deve ficar entre 0 e 100.');
      end if;
      v_mult := p_multiplicador;
    when 'rotulo' then
      if btrim(coalesce(p_rotulo,'')) = '' then return jsonb_build_object('ok', false, 'erro', 'Informe o nome do contador.'); end if;
      v_rotulo := btrim(p_rotulo);
    else
      return jsonb_build_object('ok', false, 'erro', 'Ação de contador inválida.');
  end case;

  update public.contador_relogio set
    rotulo = v_rotulo,
    total_inicial = v_total,
    restante = v_restante,
    multiplicador = v_mult,
    status = v_status,
    iniciado_em = c.iniciado_em,
    atualizado_em = v_agora
  where id = 'rpg2';
  return public.estado_contagem();
end $$;

revoke all on function public.estado_contagem() from public, anon, authenticated;
revoke all on function public.admin_controlar_contagem(text,text,int,int,int,int,numeric,text,bigint,boolean) from public, anon, authenticated;
grant execute on function public.estado_contagem() to anon, authenticated;
grant execute on function public.admin_controlar_contagem(text,text,int,int,int,int,numeric,text,bigint,boolean) to anon, authenticated;
