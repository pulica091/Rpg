# Site do RPG I, II e III — pacote Supabase

Os textos, imagens, vídeos, mapas e páginas narrativas do ZIP de origem foram mantidos. O pacote conecta contas (sem e-mail), vínculos, fichas, rolagens e histórico ao Supabase. O painel do mestre controla contas, vínculos, fichas, personagens, rolagens, contador e universos.

## Instalação

1. Crie um projeto no Supabase e abra **SQL Editor → New query**.
2. No `supabase/schema.sql`, substitua `TROQUE_ESTA_SENHA` por uma senha forte do painel do mestre e execute o SQL.
3. Em **Project Settings → API**, copie a Project URL e a chave `anon`/`publishable`.
4. Cole os valores em `supabase-config.js`. Não use a chave `service_role` no site.
5. Publique a pasta em hospedagem estática com HTTPS. Entre em `admin.html` com a senha de mestre escolhida e cadastre/reset as contas dos jogadores.

O SQL ativa RLS e expõe apenas funções RPC controladas por sessão. As senhas dos jogadores são guardadas como hash e podem ser redefinidas pelo painel; não há recuperação por e-mail.

Se o banco já foi criado com uma versão anterior, abra o SQL Editor do Supabase e execute `supabase/migracao-contador.sql` uma vez. Isso cria o relógio compartilhado de semanas, dias, horas e minutos. O controle fica no link “Relógio · RPG II” do painel do mestre; a página inicial passa a mostrar o mesmo relógio para todos.

O projeto Supabase não veio no ZIP. Assim, o banco e o site só se conectam depois de criar o projeto, executar o SQL e preencher a URL/chave no arquivo de configuração.
