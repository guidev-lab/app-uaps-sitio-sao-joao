# Painel do Proprietário — implantação em 14/12/2026

## Objetivo
Acesso exclusivo da conta Google `guilhermeserpa1010@gmail.com` aos indicadores e histórico de operações do App UAPS Sítio São João. O painel não inclui CPF, CNS, endereço nem detalhes clínicos.

## Implantado no Supabase (projeto `zlxrunrniwwsttixnqws`)
- Migração `owner_dashboard_exclusive_access`: tabela `private.owner_dashboard_access`, RLS ativado, privilégios de tabelas revogados, registro ativo somente para o ID de autenticação confirmado do proprietário, RPCs `public.owner_dashboard_overview()` e `public.owner_dashboard_user_activity(uuid)` com `SECURITY DEFINER`, `search_path=''`, autorização em cada chamada por `auth.uid()`, ID e e-mail verificado, funções expostas somente a `authenticated`.
- Migração `restrict_anonymous_execution_safe_rpcs`: revogou `EXECUTE` de `anon` e `PUBLIC` nas seis RPCs preexistentes que requerem autenticação; preservou `authenticated`.

## Testes executados
- RLS ativo nas 17 tabelas `public` (leitura de metadados).
- Uma única entrada ativa na allowlist exclusiva e correspondência com a conta correta.
- Conta proprietária (contexto de papel autenticado e JWT simulado em transação) consultou resumo com sucesso.
- Conta distinta foi rejeitada com SQLSTATE 42501 no resumo e no histórico.
- O proprietário consultou o histórico de operações (limite 40).
- Nenhuma das seis RPCs endurecidas permaneceu executável por `anon`; todas preservaram `authenticated`.
- Health Advisor não reportou issues após as migrações.

## Interface
- `/painel-proprietario.html`, script clássico com login Google Supabase; visão consolidada, nome/e-mail, criação, último login, número de crianças vinculadas, quantidade de operações e até 40 ações do audit log.
- Apenas leituras. Não exibe telas visitadas, número de sessões ou atividade não instrumentada; `audit_log` reflete somente as ações registradas.
- Arquivo publicado no GitHub em `main` no commit `5f7da4583ecd413570a73336db4412f71a37fe99`.
- **Deploy no domínio Vercel e OAuth real em navegador NÃO puderam ser verificados pelas integrações presentes**. Não tratar como teste end-to-end aprovado.

## Pendências importantes
- Conferir Vercel Deploy READY e abrir a rota do painel com Google em navegador real.
- Teste real com as duas contas para confirmar acesso/negação via API e UX; simulação SQL não substitui OAuth.
- Validar 30 sessões em ambiente isolado sem dados pessoais reais, com métricas de erro e p95. Não foi feito teste de carga em produção.
- Verificar condições de informação e transparência aos titulares antes de instrumentar eventos de navegação. Não instalar rastreamento individual sem finalidade e base adequada.
- Alertas adicionais de Security/Performance Advisor existentes (outras funções `SECURITY DEFINER`, índices e search_path) exigem revisão planejada.
- Caso a publicação cause regressão, reverter somente o arquivo `painel-proprietario.html`; desativar o proprietário via `UPDATE private.owner_dashboard_access SET enabled=false` e revogar as duas RPCs ao papel `authenticated`, se necessário.

## Escopo e limites
O banco tem baixa utilização atual (28 MB, 11 usuários em 14/12/2026); isso **não garante** desempenho sob 30 acessos simultâneos. Não foi realizada alteração nas regras vacinais ou registros infantis.
