# Issue #5 — Notificações (20/10/2026)

Implementação aplicada diretamente no projeto Supabase App UAPS Sítio São João.

## Regras
- Véspera: lembrete de vacinação.
- Data prevista: lembretes em janelas de 08h e 14h, America/Fortaleza.
- Atrasos: D+1 e a cada sete dias, enquanto elegível.
- Uma notificação agrupada por responsável, criança, tipo/janela e data.
- Texto discreto na notificação sem nome da criança ou informações detalhadas da dose; detalhes no app.
- Elegibilidade refeita antes de cada inscrição: vacina realizada, registro corrigido, preferências modificadas ou responsável desvinculado não devem originar novos lembretes.
- Reserva atômica antes de cada envio: função claim_push_delivery_once, tabela private.push_delivery_claims, função release_failed_push_claim para envio não aceito pelo provedor.
- Edge Function send-vaccine-push publicada como versão 15. Migration SQL aplicada ao banco de produção.

## Delimitação
A implementação funcional pertence à Issue #5. Auditorias completas de segurança, carga, dispositivos, falhas, concorrência e regressões são reservadas à Issue #8.
A entrega push em horário exato depende da execução do cron e do provedor. Não declarar QA final concluído com base no deploy.

## Sincronização
O código executável da Edge Function e a função SQL são mantidos no Supabase. Código-fonte e migrations registrados no GitHub em supabase/functions/send-vaccine-push/index.ts, supabase/migrations/20261020_issue5_grouped_vaccine_push.sql e supabase/migrations/20261020_issue5_push_atomic_claims.sql.
