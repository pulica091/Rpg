-- =====================================================================
-- RPG — banco de dados Supabase (RPG I, II e III no MESMO banco)
-- Cole TUDO no Supabase: SQL Editor > New query > Run.
-- Pode rodar de novo sem medo (usa "if not exists" / "or replace").
--
-- ANTES DE RODAR: troque 'TROQUE_ESTA_SENHA' (linha do admin) pela senha
-- que você vai usar no admin.html. (Depois dá pra trocar pelo painel.)
--
-- Como funciona a segurança:
--  * Todas as tabelas têm RLS ligado e NENHUMA permissão pro público.
--  * O site só fala com o banco por funções (RPC) — as de jogador
--    exigem o token de login; as admin_* exigem o token do admin.
--  * Senhas ficam com hash (bcrypt). Ninguém consegue "ver" a senha,
--    nem você: quando esquecerem, você REDEFINE no painel admin.
-- =====================================================================

create extension if not exists pgcrypto with schema extensions;

-- Contas (usuário/senha) são ÚNICAS: a mesma conta entra nos 3 RPGs.
-- Personagens, fichas e rolagens são separados por campanha (rpg1/rpg2/rpg3).
-- Contador e universos (em colisão/destruídos) são EXCLUSIVOS do RPG II.
-- Pode rodar por cima de uma versão anterior sem perder dados.

-- ---------------------------------------------------------------------
-- TABELAS
-- ---------------------------------------------------------------------
create table if not exists campanhas (
  id            text primary key,              -- 'rpg1', 'rpg2', 'rpg3'
  nome          text not null,
  limite_pontos int  not null default 25,      -- pontos de ficha nessa campanha
  ordem         int  not null default 0
);
create table if not exists config (
  chave text primary key,
  valor text not null
);

create table if not exists usuarios (
  id           uuid primary key default gen_random_uuid(),
  usuario      text not null,                 -- como a pessoa digitou
  usuario_key  text not null unique,          -- minúsculo, pra não duplicar
  hash         text not null,
  criado_em    timestamptz not null default now(),
  ultimo_login timestamptz
);

create table if not exists sessoes (
  token      text primary key,
  usuario_id uuid not null references usuarios(id) on delete cascade,
  criado_em  timestamptz not null default now(),
  expira_em  timestamptz not null default now() + interval '60 days'
);

create table if not exists pericias (
  id    text primary key,
  nome  text not null,
  ordem int  not null default 0
);

create table if not exists personagens (
  id         text primary key,
  nome       text not null,
  img        text not null default 'img/logo-rpg1.jpg',
  ordem      int  not null default 0,
  ativo      boolean not null default true,   -- false = some da lista do site
  criado_por uuid references usuarios(id) on delete set null,
  criado_em  timestamptz not null default now()
);

-- um personagem só pode ter UM dono
create table if not exists vinculos (
  personagem_id text primary key references personagens(id) on delete cascade,
  usuario_id    uuid not null references usuarios(id) on delete cascade,
  jogando       boolean not null default false,
  vinculado_em  timestamptz not null default now()
);

create table if not exists fichas (
  personagem_id text primary key references personagens(id) on delete cascade,
  atributos     jsonb not null default '{}'::jsonb,   -- { "acrobacia": 2, ... }
  atualizado_em timestamptz not null default now()
);

create table if not exists rolagens (
  id              bigint generated always as identity primary key,
  criado_em       timestamptz not null default now(),
  usuario_id      uuid references usuarios(id) on delete set null,
  usuario_nome    text,
  personagem_id   text,
  personagem_nome text,
  lados           int  not null,
  resultado       int  not null,
  pericia_id      text,
  pericia_nome    text,
  bonus           int  not null default 0,
  total           int  not null
);
create index if not exists rolagens_criado_idx on rolagens (criado_em desc);

create table if not exists contadores (
  chave         text primary key,
  nome          text not null,
  valor         int  not null default 0,
  descricao     text,
  visivel       boolean not null default true,
  atualizado_em timestamptz not null default now()
);

create table if not exists universos (
  id            uuid primary key default gen_random_uuid(),
  nome          text not null,
  descricao     text,
  status        text not null default 'estavel'
                check (status in ('estavel','em_colisao','destruido')),
  colide_com    uuid references universos(id) on delete set null,
  ordem         int  not null default 0,
  visivel       boolean not null default true,
  atualizado_em timestamptz not null default now()
);

create table if not exists universo_historico (
  id            bigint generated always as identity primary key,
  em            timestamptz not null default now(),
  universo_id   uuid,
  universo_nome text,
  status_antigo text,
  status_novo   text
);

create table if not exists admin_sessoes (
  token     text primary key,
  expira_em timestamptz not null default now() + interval '12 hours'
);

create table if not exists admin_tentativas (
  em timestamptz not null default now()
);

insert into campanhas (id, nome, ordem) values
  ('rpg1','RPG I — Primeiro Dia',1),
  ('rpg2','RPG II — Dia do Julgamento Final',2),
  ('rpg3','RPG III — Dias de um Passado Esquecido',3)
  on conflict (id) do nothing;

alter table personagens add column if not exists campanha text not null default 'rpg1' references campanhas(id);
alter table rolagens    add column if not exists campanha text not null default 'rpg1' references campanhas(id);
alter table contadores  add column if not exists campanha text not null default 'rpg2' references campanhas(id);
alter table universos   add column if not exists campanha text not null default 'rpg2' references campanhas(id);
create index if not exists rolagens_camp_idx on rolagens (campanha, criado_em desc);

-- ---------------------------------------------------------------------
-- RPG II roster, IDs prefixed for uniqueness across campaigns.
insert into personagens (id, nome, img, ordem, campanha) values
('rpg2_natasha','Natasha Clifford Weber Miller','img/natasha-rpg2-1.jpg',1,'rpg2'),('rpg2_joel','Joel Clifford Weber Miller','../rpg1/img/joel1.jpg',2,'rpg2'),('rpg2_chloe','Chloe Clifford Weber','../rpg1/img/chloe1.jpg',3,'rpg2'),('rpg2_charlotte','Charlotte Campbell Miller','img/charlotte.jpg',4,'rpg2'),('rpg2_lara','Lara Clifford Weber Miller','img/lara.jpg',5,'rpg2'),('rpg2_nathalia','Nathalia Clifford Weber Miller','img/nathalia.jpg',6,'rpg2'),('rpg2_rebeca','Rebeca Clifford Weber Miller','img/rebeca.jpg',7,'rpg2'),('rpg2_theo','Theo Clifford Weber Miller','img/theo.jpg',8,'rpg2'),('rpg2_cassandra','Cassandra d''la Fountaine Lancaster Volkov','../rpg1/img/cass1.jpg',9,'rpg2'),('rpg2_thorn','Thorn Leocadio Mephisto Volkov d''la Fountaine','../rpg1/img/mago1.jpg',10,'rpg2'),('rpg2_trystan','Trystan Maverine Lancaster','../rpg1/img/trystan1.jpg',11,'rpg2'),('rpg2_pietra','Pietra d''la Fountaine Mephisto','img/pietra-crianca.jpg',12,'rpg2'),('rpg2_victor','Victor d''la Fountaine Mephisto','img/victor.jpg',13,'rpg2'),('rpg2_victorie','Victorie d''la Fountaine Mephisto','img/victorie.jpg',14,'rpg2'),('rpg2_alister','Alister d''la Fountaine Mephisto','img/alister.jpg',15,'rpg2'),('rpg2_haku','Nigihayami Haku de La Croix Ravnos','../rpg1/img/kartucho1.jpg',16,'rpg2'),('rpg2_arlecchino','Arlecchino Fontenelle Ravencour de La Croix','../rpg1/img/arle2.jpg',17,'rpg2'),('rpg2_caelly','Caelly Ravencour de La Croix','img/caelly.jpg',18,'rpg2'),('rpg2_ashriel','Ashriel Ravencour de La Croix','img/ashriel.jpg',19,'rpg2')
on conflict (id) do nothing;
-- TRAVA TOTAL: RLS ligado, sem permissão direta pro público
-- ---------------------------------------------------------------------
alter table config             enable row level security;
alter table campanhas          enable row level security;
alter table usuarios           enable row level security;
alter table sessoes            enable row level security;
alter table pericias           enable row level security;
alter table personagens        enable row level security;
alter table vinculos           enable row level security;
alter table fichas             enable row level security;
alter table rolagens           enable row level security;
alter table contadores         enable row level security;
alter table universos          enable row level security;
alter table universo_historico enable row level security;
alter table admin_sessoes      enable row level security;
alter table admin_tentativas   enable row level security;

revoke all on all tables    in schema public from anon, authenticated;
revoke all on all sequences in schema public from anon, authenticated;

-- ---------------------------------------------------------------------
-- DADOS INICIAIS
-- ---------------------------------------------------------------------
insert into config (chave, valor) values
  ('admin_hash', extensions.crypt('TROQUE_ESTA_SENHA', extensions.gen_salt('bf')))
  on conflict (chave) do nothing;

insert into pericias (id, nome, ordem) values
  ('acrobacia','Acrobacia',1),('arcanismo','Arcanismo',2),('atletismo','Atletismo',3),
  ('atuacao','Atuação',4),('blefar','Blefar',5),('furtividade','Furtividade',6),
  ('historia','História',7),('intimidacao','Intimidação',8),('intuicao','Intuição',9),
  ('investigacao','Investigação',10),('lidar_com_animais','Lidar com Animais',11),
  ('medicina','Medicina',12),('natureza','Natureza',13),('percepcao','Percepção',14),
  ('persuasao','Persuasão',15),('prestidigitacao','Prestidigitação',16),
  ('religiao','Religião',17),('sobrevivencia','Sobrevivência',18)
  on conflict (id) do nothing;

insert into personagens (id, nome, img, ordem) values
  ('natasha','Natasha Clifford Weber Miller','img/natasha1.jpg',1),
  ('joel','Joel Clifford Weber Miller','img/joel1.jpg',2),
  ('chloe','Chloe Clifford Weber','img/chloe1.jpg',3),
  ('cassandra','Cassandra d''la Fountaine Lancaster Volkov','img/cass1.jpg',4),
  ('thorn','Thorn Leocadio Mephisto Volkov d''la Fountaine','img/mago1.jpg',5),
  ('pietra','Pietra d''la Fountaine Mephisto','img/pietra1.jpg',6),
  ('trystan','Trystan Maverine Lancaster','img/trystan1.jpg',7),
  ('haku','Nigihayami Haku de La Croix Ravnos','img/kartucho1.jpg',8),
  ('arlecchino','Arlecchino Fontenelle Ravencour de La Croix','img/arle2.jpg',9)
  on conflict (id) do nothing;

insert into contadores (campanha, chave, nome, valor, descricao) values
  ('rpg2','principal','Contador',0,'Contador principal do RPG II (renomeie no painel admin)')
  on conflict (chave) do nothing;

-- ---------------------------------------------------------------------
-- TRIGGERS dos universos (data de atualização + histórico de mudanças)
-- ---------------------------------------------------------------------
create or replace function _universo_trg() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  new.atualizado_em := now();
  if tg_op = 'INSERT' then
    insert into universo_historico (universo_id, universo_nome, status_antigo, status_novo)
      values (new.id, new.nome, null, new.status);
  elsif new.status is distinct from old.status then
    insert into universo_historico (universo_id, universo_nome, status_antigo, status_novo)
      values (new.id, new.nome, old.status, new.status);
  end if;
  return new;
end $$;

drop trigger if exists universo_trg on universos;
create trigger universo_trg before insert or update on universos
  for each row execute function _universo_trg();

-- remove versões antigas das funções que mudaram de assinatura
drop function if exists estado_publico();
drop function if exists cadastrar_personagem(text, text, text);
drop function if exists rolar_dado(text, int, text, text);
drop function if exists historico_rolagens(int);
drop function if exists admin_config(text, int);
drop function if exists admin_salvar_personagem(text, text, text, text, int, boolean);
drop function if exists admin_salvar_contador(text, text, text, int, text, boolean);
drop function if exists admin_salvar_universo(text, uuid, text, text, text, uuid, int, boolean);

-- ---------------------------------------------------------------------
-- FUNÇÕES INTERNAS (ninguém de fora chama)
-- ---------------------------------------------------------------------
create or replace function _uid(p_token text) returns uuid
language sql security definer stable set search_path = public as $$
  select usuario_id from sessoes where token = p_token and expira_em > now();
$$;

create or replace function _exige_admin(p_token text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if p_token is null or not exists
     (select 1 from admin_sessoes where token = p_token and expira_em > now()) then
    raise exception 'Sessão de administrador inválida ou expirada.';
  end if;
end $$;

create or replace function _nova_sessao(p_uid uuid) returns text
language plpgsql security definer set search_path = public, extensions as $$
declare t text := encode(extensions.gen_random_bytes(32), 'hex');
begin
  insert into sessoes (token, usuario_id) values (t, p_uid);
  update usuarios set ultimo_login = now() where id = p_uid;
  return t;
end $$;

create or replace function _limpa_ficha(p_atributos jsonb, p_limite int) returns jsonb
language plpgsql security definer set search_path = public as $$
declare r jsonb := '{}'::jsonb; p record; v int; soma int := 0;
begin
  for p in select id from pericias order by ordem loop
    v := greatest(0, floor(coalesce((p_atributos ->> p.id)::numeric, 0))::int);
    r := r || jsonb_build_object(p.id, v);
    soma := soma + v;
  end loop;
  if p_limite is not null and soma > p_limite then
    raise exception 'A soma dos pontos não pode passar de % (está em %).', p_limite, soma;
  end if;
  return r;
end $$;

-- ---------------------------------------------------------------------
-- FUNÇÕES PÚBLICAS DO SITE
-- ---------------------------------------------------------------------
create or replace function estado_publico(p_campanha text default 'rpg1') returns jsonb
language sql security definer stable set search_path = public as $$
  select jsonb_build_object(
    'campanha', p_campanha,
    'limite_pontos', coalesce((select limite_pontos from campanhas where id = p_campanha), 25),
    'pericias', coalesce((select jsonb_agg(jsonb_build_object('id', id, 'nome', nome) order by ordem) from pericias), '[]'),
    'personagens', coalesce((select jsonb_agg(jsonb_build_object('id', id, 'nome', nome, 'img', img) order by ordem, nome)
                             from personagens where ativo and campanha = p_campanha), '[]'),
    'contadores', coalesce((select jsonb_agg(jsonb_build_object('chave', chave, 'nome', nome, 'valor', valor, 'descricao', descricao) order by nome)
                            from contadores where visivel and campanha = p_campanha and chave <> 'principal'), '[]'),
    'universos', coalesce((select jsonb_agg(jsonb_build_object(
        'id', u.id, 'nome', u.nome, 'descricao', u.descricao, 'status', u.status,
        'colide_com', u.colide_com,
        'colide_com_nome', (select nome from universos x where x.id = u.colide_com)) order by u.ordem, u.nome)
      from universos u where u.visivel and u.campanha = p_campanha), '[]')
  );
$$;

create or replace function registrar(p_usuario text, p_senha text) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare u text := btrim(coalesce(p_usuario, '')); id_novo uuid;
begin
  if length(u) < 3 then return jsonb_build_object('ok', false, 'erro', 'O nome de usuário precisa ter pelo menos 3 letras.'); end if;
  if length(coalesce(p_senha, '')) < 4 then return jsonb_build_object('ok', false, 'erro', 'A senha precisa ter pelo menos 4 caracteres.'); end if;
  if exists (select 1 from usuarios where usuario_key = lower(u)) then
    return jsonb_build_object('ok', false, 'erro', 'Esse nome de usuário já existe.');
  end if;
  insert into usuarios (usuario, usuario_key, hash)
    values (u, lower(u), extensions.crypt(p_senha, extensions.gen_salt('bf')))
    returning id into id_novo;
  return jsonb_build_object('ok', true, 'token', _nova_sessao(id_novo));
end $$;

create or replace function login(p_usuario text, p_senha text) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare r usuarios;
begin
  select * into r from usuarios where usuario_key = lower(btrim(coalesce(p_usuario, '')));
  if r.id is null or r.hash <> extensions.crypt(coalesce(p_senha, ''), r.hash) then
    return jsonb_build_object('ok', false, 'erro', 'Usuário ou senha incorretos.');
  end if;
  return jsonb_build_object('ok', true, 'token', _nova_sessao(r.id));
end $$;

create or replace function logout(p_token text) returns void
language sql security definer set search_path = public as $$
  delete from sessoes where token = p_token;
$$;

create or replace function meu_estado(p_token text) returns jsonb
language plpgsql security definer stable set search_path = public as $$
declare v uuid := _uid(p_token); nome text;
begin
  if v is null then return jsonb_build_object('usuario', null); end if;
  select usuario into nome from usuarios where id = v;
  return jsonb_build_object(
    'usuario', nome,
    'vinculos', coalesce((select jsonb_object_agg(personagem_id, case when usuario_id = v then 'eu' else 'outro' end) from vinculos), '{}'),
    'jogando',  coalesce((select jsonb_agg(personagem_id) from vinculos where usuario_id = v and jogando), '[]'),
    'fichas',   coalesce((select jsonb_object_agg(f.personagem_id, f.atributos)
                          from fichas f join vinculos x on x.personagem_id = f.personagem_id
                          where x.usuario_id = v), '{}')
  );
end $$;

create or replace function vincular(p_token text, p_personagem text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare v uuid := _uid(p_token); dono uuid;
begin
  if v is null then return jsonb_build_object('ok', false, 'erro', 'Faça login primeiro.'); end if;
  if not exists (select 1 from personagens where id = p_personagem and ativo) then
    return jsonb_build_object('ok', false, 'erro', 'Personagem não encontrado.');
  end if;
  select usuario_id into dono from vinculos where personagem_id = p_personagem;
  if dono is not null and dono <> v then
    return jsonb_build_object('ok', false, 'erro', 'Esse personagem já está vinculado a outra conta.');
  end if;
  insert into vinculos (personagem_id, usuario_id) values (p_personagem, v) on conflict do nothing;
  return jsonb_build_object('ok', true);
end $$;

create or replace function desvincular(p_token text, p_personagem text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare v uuid := _uid(p_token);
begin
  if v is null then return jsonb_build_object('ok', false, 'erro', 'Faça login primeiro.'); end if;
  delete from vinculos where personagem_id = p_personagem and usuario_id = v;
  return jsonb_build_object('ok', true);
end $$;

create or replace function alternar_jogando(p_token text, p_personagem text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare v uuid := _uid(p_token);
begin
  if v is null then return jsonb_build_object('ok', false, 'erro', 'Faça login primeiro.'); end if;
  update vinculos set jogando = not jogando where personagem_id = p_personagem and usuario_id = v;
  if not found then return jsonb_build_object('ok', false, 'erro', 'Esse personagem não é seu.'); end if;
  return jsonb_build_object('ok', true);
end $$;

create or replace function salvar_ficha(p_token text, p_personagem text, p_atributos jsonb) returns jsonb
language plpgsql security definer set search_path = public as $$
declare v uuid := _uid(p_token); limpa jsonb; lim int;
begin
  if v is null then return jsonb_build_object('ok', false, 'erro', 'Faça login primeiro.'); end if;
  if not exists (select 1 from vinculos where personagem_id = p_personagem and usuario_id = v) then
    return jsonb_build_object('ok', false, 'erro', 'Você só pode editar a ficha dos seus personagens.');
  end if;
  select c.limite_pontos into lim from personagens p join campanhas c on c.id = p.campanha where p.id = p_personagem;
  begin
    limpa := _limpa_ficha(p_atributos, lim);
  exception when others then
    return jsonb_build_object('ok', false, 'erro', sqlerrm);
  end;
  insert into fichas (personagem_id, atributos) values (p_personagem, limpa)
    on conflict (personagem_id) do update set atributos = excluded.atributos, atualizado_em = now();
  return jsonb_build_object('ok', true, 'atributos', limpa);
end $$;

create or replace function cadastrar_personagem(p_token text, p_campanha text, p_nome text, p_img text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare v uuid := _uid(p_token); base text; novo text; n int := 2; nm text := btrim(coalesce(p_nome, ''));
begin
  if v is null then return jsonb_build_object('ok', false, 'erro', 'Faça login primeiro.'); end if;
  if not exists (select 1 from campanhas where id = p_campanha) then return jsonb_build_object('ok', false, 'erro', 'Campanha inválida.'); end if;
  if nm = '' then return jsonb_build_object('ok', false, 'erro', 'Digite um nome para o personagem.'); end if;
  base := trim(both '-' from regexp_replace(
            lower(translate(nm, 'áàâãäéèêëíìîïóòôõöúùûüçñ', 'aaaaaeeeeiiiiooooouuuucn')),
            '[^a-z0-9]+', '-', 'g'));
  if base = '' then base := 'personagem'; end if;
  novo := base;
  while exists (select 1 from personagens where id = novo) loop novo := base || '-' || n; n := n + 1; end loop;
  insert into personagens (id, nome, img, ordem, criado_por, campanha)
    values (novo, nm, coalesce(nullif(btrim(p_img), ''), 'img/logo-' || p_campanha || '.jpg'),
            coalesce((select max(ordem) from personagens), 0) + 1, v, p_campanha);
  return jsonb_build_object('ok', true, 'personagem', jsonb_build_object('id', novo, 'nome', nm));
end $$;

-- A rolagem é sorteada AQUI no servidor (ninguém consegue forjar resultado)
-- e grava no histórico. Funciona logado ou não.
create or replace function rolar_dado(p_token text, p_lados int, p_personagem text default null, p_pericia text default null, p_campanha text default 'rpg1')
returns jsonb language plpgsql security definer set search_path = public as $$
declare v uuid := _uid(p_token); n int; b int := 0; un text; pn text; pid text; pe text; peid text; camp text := p_campanha;
begin
  if p_lados is null or p_lados < 2 or p_lados > 1000 then
    return jsonb_build_object('ok', false, 'erro', 'Dado inválido.');
  end if;
  if not exists (select 1 from campanhas where id = camp) then camp := 'rpg1'; end if;
  n := 1 + floor(random() * p_lados)::int;
  if v is not null then
    select usuario into un from usuarios where id = v;
    if p_personagem is not null and exists (select 1 from vinculos where personagem_id = p_personagem and usuario_id = v) then
      select id, nome, campanha into pid, pn, camp from personagens where id = p_personagem;
      if p_pericia is not null then
        select id, nome into peid, pe from pericias where id = p_pericia;
        if peid is not null then
          select coalesce((atributos ->> peid)::int, 0) into b from fichas where personagem_id = pid;
          b := coalesce(b, 0);
        end if;
      end if;
    end if;
  end if;
  insert into rolagens (campanha, usuario_id, usuario_nome, personagem_id, personagem_nome, lados, resultado, pericia_id, pericia_nome, bonus, total)
    values (camp, v, un, pid, pn, p_lados, n, peid, pe, b, n + b);
  return jsonb_build_object('ok', true, 'lados', p_lados, 'resultado', n, 'bonus', b, 'total', n + b,
                            'personagem', pn, 'pericia', pe);
end $$;

create or replace function historico_rolagens(p_campanha text default 'rpg1', p_limite int default 100) returns jsonb
language sql security definer stable set search_path = public as $$
  select coalesce(jsonb_agg(to_jsonb(r) order by r.criado_em desc), '[]'::jsonb)
  from (select criado_em, coalesce(usuario_nome, 'Visitante') as usuario_nome, personagem_id, personagem_nome,
               lados, resultado, pericia_id, pericia_nome, bonus, total
        from rolagens where campanha = p_campanha
        order by criado_em desc limit least(greatest(coalesce(p_limite, 100), 1), 500)) r;
$$;

-- ---------------------------------------------------------------------
-- FUNÇÕES DO ADMINISTRADOR (admin.html)
-- ---------------------------------------------------------------------
create or replace function admin_login(p_senha text) returns jsonb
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

create or replace function admin_dados(p_token text) returns jsonb
language plpgsql security definer set search_path = public as $$
begin
  perform _exige_admin(p_token);
  return jsonb_build_object(
    'campanhas', (select coalesce(jsonb_agg(to_jsonb(c) order by c.ordem), '[]') from campanhas c),
    'pericias', (select coalesce(jsonb_agg(to_jsonb(p) order by ordem), '[]') from pericias p),
    'usuarios', (select coalesce(jsonb_agg(jsonb_build_object(
        'id', u.id, 'usuario', u.usuario, 'criado_em', u.criado_em, 'ultimo_login', u.ultimo_login,
        'personagens', (select coalesce(jsonb_agg(jsonb_build_object('id', v.personagem_id, 'nome', p.nome, 'campanha', p.campanha, 'jogando', v.jogando) order by p.campanha, p.ordem), '[]')
                        from vinculos v join personagens p on p.id = v.personagem_id where v.usuario_id = u.id),
        'rolagens', (select count(*) from rolagens r where r.usuario_id = u.id)
      ) order by u.criado_em), '[]') from usuarios u),
    'personagens', (select coalesce(jsonb_agg(jsonb_build_object(
        'id', p.id, 'nome', p.nome, 'img', p.img, 'ordem', p.ordem, 'ativo', p.ativo, 'campanha', p.campanha,
        'dono_id', v.usuario_id, 'dono', (select usuario from usuarios where id = v.usuario_id),
        'jogando', coalesce(v.jogando, false),
        'ficha', coalesce(f.atributos, '{}'::jsonb)
      ) order by p.campanha, p.ordem, p.nome), '[]')
      from personagens p left join vinculos v on v.personagem_id = p.id left join fichas f on f.personagem_id = p.id),
    'rolagens', (select coalesce(jsonb_agg(to_jsonb(r) order by r.criado_em desc), '[]')
                 from (select * from rolagens order by criado_em desc limit 1000) r),
    'contadores', (select coalesce(jsonb_agg(to_jsonb(c) order by c.nome), '[]') from contadores c),
    'universos', (select coalesce(jsonb_agg(to_jsonb(u) order by u.ordem, u.nome), '[]') from universos u),
    'universo_historico', (select coalesce(jsonb_agg(to_jsonb(h) order by h.em desc), '[]')
                           from (select * from universo_historico order by em desc limit 100) h)
  );
end $$;

create or replace function admin_trocar_senha(p_token text, p_nova text) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
begin
  perform _exige_admin(p_token);
  if length(coalesce(p_nova, '')) < 6 then return jsonb_build_object('ok', false, 'erro', 'Use pelo menos 6 caracteres.'); end if;
  update config set valor = extensions.crypt(p_nova, extensions.gen_salt('bf')) where chave = 'admin_hash';
  return jsonb_build_object('ok', true);
end $$;

create or replace function admin_config(p_token text, p_campanha text, p_limite_pontos int) returns jsonb
language plpgsql security definer set search_path = public as $$
begin
  perform _exige_admin(p_token);
  if p_limite_pontos is null or p_limite_pontos < 0 then return jsonb_build_object('ok', false, 'erro', 'Valor inválido.'); end if;
  update campanhas set limite_pontos = p_limite_pontos where id = p_campanha;
  return jsonb_build_object('ok', true);
end $$;

-- Contas ---------------------------------------------------------------
create or replace function admin_criar_usuario(p_token text, p_usuario text, p_senha text) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare u text := btrim(coalesce(p_usuario, ''));
begin
  perform _exige_admin(p_token);
  if length(u) < 3 or length(coalesce(p_senha, '')) < 4 then
    return jsonb_build_object('ok', false, 'erro', 'Usuário: mín. 3 letras. Senha: mín. 4 caracteres.');
  end if;
  if exists (select 1 from usuarios where usuario_key = lower(u)) then
    return jsonb_build_object('ok', false, 'erro', 'Esse nome de usuário já existe.');
  end if;
  insert into usuarios (usuario, usuario_key, hash) values (u, lower(u), extensions.crypt(p_senha, extensions.gen_salt('bf')));
  return jsonb_build_object('ok', true);
end $$;

create or replace function admin_reset_senha(p_token text, p_usuario uuid, p_nova text) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
begin
  perform _exige_admin(p_token);
  if length(coalesce(p_nova, '')) < 4 then return jsonb_build_object('ok', false, 'erro', 'A senha precisa ter pelo menos 4 caracteres.'); end if;
  update usuarios set hash = extensions.crypt(p_nova, extensions.gen_salt('bf')) where id = p_usuario;
  delete from sessoes where usuario_id = p_usuario;   -- derruba o login antigo
  return jsonb_build_object('ok', true);
end $$;

create or replace function admin_renomear_usuario(p_token text, p_usuario uuid, p_novo text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare u text := btrim(coalesce(p_novo, ''));
begin
  perform _exige_admin(p_token);
  if length(u) < 3 then return jsonb_build_object('ok', false, 'erro', 'Mínimo 3 letras.'); end if;
  if exists (select 1 from usuarios where usuario_key = lower(u) and id <> p_usuario) then
    return jsonb_build_object('ok', false, 'erro', 'Esse nome já existe.');
  end if;
  update usuarios set usuario = u, usuario_key = lower(u) where id = p_usuario;
  return jsonb_build_object('ok', true);
end $$;

create or replace function admin_excluir_usuario(p_token text, p_usuario uuid) returns jsonb
language plpgsql security definer set search_path = public as $$
begin
  perform _exige_admin(p_token);
  delete from usuarios where id = p_usuario;   -- vínculos e sessões saem junto; rolagens ficam
  return jsonb_build_object('ok', true);
end $$;

-- Personagens / vínculos / fichas --------------------------------------
create or replace function admin_vincular(p_token text, p_personagem text, p_usuario uuid) returns jsonb
language plpgsql security definer set search_path = public as $$
begin
  perform _exige_admin(p_token);
  if p_usuario is null then
    delete from vinculos where personagem_id = p_personagem;
  else
    insert into vinculos (personagem_id, usuario_id) values (p_personagem, p_usuario)
      on conflict (personagem_id) do update set usuario_id = excluded.usuario_id, jogando = false, vinculado_em = now();
  end if;
  return jsonb_build_object('ok', true);
end $$;

create or replace function admin_salvar_personagem(p_token text, p_id text, p_campanha text, p_nome text, p_img text, p_ordem int, p_ativo boolean)
returns jsonb language plpgsql security definer set search_path = public as $$
begin
  perform _exige_admin(p_token);
  if btrim(coalesce(p_id, '')) = '' or btrim(coalesce(p_nome, '')) = '' then
    return jsonb_build_object('ok', false, 'erro', 'Informe id e nome.');
  end if;
  if not exists (select 1 from campanhas where id = p_campanha) then return jsonb_build_object('ok', false, 'erro', 'Campanha inválida.'); end if;
  insert into personagens (id, nome, img, ordem, ativo, campanha)
    values (btrim(p_id), btrim(p_nome), coalesce(nullif(btrim(p_img), ''), 'img/logo-' || p_campanha || '.jpg'), coalesce(p_ordem, 0), coalesce(p_ativo, true), p_campanha)
  on conflict (id) do update set nome = excluded.nome, img = excluded.img, ordem = excluded.ordem,
    ativo = excluded.ativo, campanha = excluded.campanha;
  return jsonb_build_object('ok', true);
end $$;

create or replace function admin_excluir_personagem(p_token text, p_id text) returns jsonb
language plpgsql security definer set search_path = public as $$
begin
  perform _exige_admin(p_token);
  delete from personagens where id = p_id;
  return jsonb_build_object('ok', true);
end $$;

create or replace function admin_salvar_ficha(p_token text, p_personagem text, p_atributos jsonb) returns jsonb
language plpgsql security definer set search_path = public as $$
begin
  perform _exige_admin(p_token);   -- admin NÃO tem o limite de pontos
  insert into fichas (personagem_id, atributos) values (p_personagem, _limpa_ficha(p_atributos, null))
    on conflict (personagem_id) do update set atributos = excluded.atributos, atualizado_em = now();
  return jsonb_build_object('ok', true);
end $$;

-- Rolagens ---------------------------------------------------------------
create or replace function admin_apagar_rolagens(p_token text, p_id bigint default null) returns jsonb
language plpgsql security definer set search_path = public as $$
begin
  perform _exige_admin(p_token);
  if p_id is null then delete from rolagens where true; else delete from rolagens where id = p_id; end if;
  return jsonb_build_object('ok', true);
end $$;

create or replace function admin_inserir_rolagem(p_token text, p_personagem text, p_lados int, p_resultado int, p_bonus int default 0)
returns jsonb language plpgsql security definer set search_path = public as $$
declare pn text; un text; camp text;
begin
  perform _exige_admin(p_token);
  select p.nome, p.campanha, (select usuario from usuarios where id = v.usuario_id) into pn, camp, un
    from personagens p left join vinculos v on v.personagem_id = p.id where p.id = p_personagem;
  insert into rolagens (campanha, usuario_nome, personagem_id, personagem_nome, lados, resultado, bonus, total)
    values (coalesce(camp, 'rpg1'), coalesce(un, 'Mestre'), p_personagem, pn, p_lados, p_resultado, coalesce(p_bonus, 0), p_resultado + coalesce(p_bonus, 0));
  return jsonb_build_object('ok', true);
end $$;

-- Contadores -------------------------------------------------------------
create or replace function admin_salvar_contador(p_token text, p_campanha text, p_chave text, p_nome text, p_valor int, p_descricao text, p_visivel boolean)
returns jsonb language plpgsql security definer set search_path = public as $$
begin
  perform _exige_admin(p_token);
  if btrim(coalesce(p_chave, '')) = '' or btrim(coalesce(p_nome, '')) = '' then
    return jsonb_build_object('ok', false, 'erro', 'Informe chave e nome.');
  end if;
  insert into contadores (campanha, chave, nome, valor, descricao, visivel)
    values (coalesce(p_campanha, 'rpg2'), btrim(p_chave), btrim(p_nome), coalesce(p_valor, 0), p_descricao, coalesce(p_visivel, true))
  on conflict (chave) do update set nome = excluded.nome, valor = excluded.valor,
    descricao = excluded.descricao, visivel = excluded.visivel, atualizado_em = now();
  return jsonb_build_object('ok', true);
end $$;

create or replace function admin_ajustar_contador(p_token text, p_chave text, p_delta int) returns jsonb
language plpgsql security definer set search_path = public as $$
begin
  perform _exige_admin(p_token);
  update contadores set valor = valor + coalesce(p_delta, 0), atualizado_em = now() where chave = p_chave;
  return jsonb_build_object('ok', true);
end $$;

create or replace function admin_excluir_contador(p_token text, p_chave text) returns jsonb
language plpgsql security definer set search_path = public as $$
begin
  perform _exige_admin(p_token);
  delete from contadores where chave = p_chave;
  return jsonb_build_object('ok', true);
end $$;

-- Universos --------------------------------------------------------------
create or replace function admin_salvar_universo(p_token text, p_campanha text, p_id uuid, p_nome text, p_descricao text, p_status text,
                                                 p_colide_com uuid, p_ordem int, p_visivel boolean)
returns jsonb language plpgsql security definer set search_path = public as $$
begin
  perform _exige_admin(p_token);
  if btrim(coalesce(p_nome, '')) = '' then return jsonb_build_object('ok', false, 'erro', 'Informe o nome.'); end if;
  if p_status not in ('estavel', 'em_colisao', 'destruido') then return jsonb_build_object('ok', false, 'erro', 'Status inválido.'); end if;
  if p_id is null then
    insert into universos (campanha, nome, descricao, status, colide_com, ordem, visivel)
      values (coalesce(p_campanha, 'rpg2'), btrim(p_nome), p_descricao, p_status, p_colide_com, coalesce(p_ordem, 0), coalesce(p_visivel, true));
  else
    update universos set nome = btrim(p_nome), descricao = p_descricao, status = p_status,
      colide_com = nullif(p_colide_com, p_id), ordem = coalesce(p_ordem, 0), visivel = coalesce(p_visivel, true)
      where id = p_id;
  end if;
  return jsonb_build_object('ok', true);
end $$;

create or replace function admin_excluir_universo(p_token text, p_id uuid) returns jsonb
language plpgsql security definer set search_path = public as $$
begin
  perform _exige_admin(p_token);
  delete from universos where id = p_id;
  return jsonb_build_object('ok', true);
end $$;

-- ---------------------------------------------------------------------
-- PERMISSÕES: só estas funções ficam abertas pro site (anon key)
-- ---------------------------------------------------------------------
revoke all on all functions in schema public from public, anon, authenticated;

grant execute on function
  estado_publico(text), registrar(text, text), login(text, text), logout(text), meu_estado(text),
  vincular(text, text), desvincular(text, text), alternar_jogando(text, text),
  salvar_ficha(text, text, jsonb), cadastrar_personagem(text, text, text, text),
  rolar_dado(text, int, text, text, text), historico_rolagens(text, int),
  admin_login(text), admin_dados(text), admin_trocar_senha(text, text), admin_config(text, text, int),
  admin_criar_usuario(text, text, text), admin_reset_senha(text, uuid, text),
  admin_renomear_usuario(text, uuid, text), admin_excluir_usuario(text, uuid),
  admin_vincular(text, text, uuid), admin_salvar_personagem(text, text, text, text, text, int, boolean),
  admin_excluir_personagem(text, text), admin_salvar_ficha(text, text, jsonb),
  admin_apagar_rolagens(text, bigint), admin_inserir_rolagem(text, text, int, int, int),
  admin_salvar_contador(text, text, text, text, int, text, boolean), admin_ajustar_contador(text, text, int),
  admin_excluir_contador(text, text),
  admin_salvar_universo(text, text, uuid, text, text, text, uuid, int, boolean), admin_excluir_universo(text, uuid)
to anon, authenticated;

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
