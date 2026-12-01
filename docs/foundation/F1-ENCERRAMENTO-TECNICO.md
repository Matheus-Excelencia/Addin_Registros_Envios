# F1 — preparação do encerramento técnico
Data: 01/12/2026. Versão 3.0.0-alpha.1. Branch feat/registra-3-foundation. Estado: fundação técnica preparada para aceite; encerramento formal e autorização F2 não concedidos nesta ação.
## Evidências
CI 46632356743: 163/163, zero falhas/ignorados, audit npm zero vulnerabilidades conhecidas no momento, build e benchmark sintético. CI 46633244790 concluído com sucesso no SHA 59911b95c8e5bc145c9fa1a83537c66b8c0a7c0d; evidência de status, não nova contagem de logs neste registro. Demo HTTP isolada preparada e servidor iniciado pelo responsável, aceite funcional geral declarado; sem SHA local confirmado nem resultados individuais M01–M18. Ver F1-EVIDENCIAS-ACEITE.md. Alpha 2.1.5 permanece referência funcional, main fafab123404933c39831f8ca841a0d47fe0d2667.
## Decisões aprovadas
1. Manter SSO Microsoft e fallback manual existentes para identificação operacional. Não alterar manifesto, escopos ou Entra. Não considerar SSO da branch homologado no host real por preservação de código. Fallback manual não habilita administração.
2. Studio dentro do suplemento: somente Backoffice autenticado pela Microsoft poderá editar/publicar. Na F3 validar pertencimento por autoridade confiável, aplicar autorização às operações e negar acesso quando não comprovado. Grupo Microsoft/Entra ou ACL corporativa são candidatos, não solução comprovada. Sem acesso administrativo disponível, consultar TI; não criar Graph/backend/login alternativo automaticamente. Código por e-mail ou senha apenas eventual estudo futuro autorizado, nunca substituto de verificação de papel.
3. Manter Vercel atual; nenhuma migração agora. Antes de nova publicação comprovar compatibilidade dos termos vigentes, autorização empresarial, limites e custo; se incompatível, bloquear promoção e apresentar alternativas. Sem contratação ou alteração de domínio.
## Faseamento das validações não executadas
| Validação | Fase de tratamento proposta | Gate |
|---|---|---|
| Ambiente Office isolado, sideload, origem HTTPS e permissões de teste | Antes de testes Office da F2; preparar com TI quando necessário | Sem ambiente autorizado, limitar F2 a fixtures/mocks e não declarar integração real aprovada; qualquer faseamento adicional exige decisão |
| M01/M02, SSO real e fallback, T04 | Primeiro ambiente Office autorizado; repetir F6 | Obrigatório antes de release |
| M03–M05, isolamento conta/workbook/storage | F2/F4 conforme componente, repetir F6 | Sem vazamento entre escopos; fallback transparente |
| M06–M12, gravação, Config, histórico, duplicação e falhas | F2 motor e F4 suplemento; repetir F6 | REV-002/MAP-003 e regressões reais antes de liberar |
| M13/M14, resumo, preferências, acessibilidade | F4 e F6; SUP-021..023 somente F4 | Aceite real e T11 |
| M15 demo | F5/F6 validação completa; aceite geral F1 preservado | Não confundir com Excel real |
| M16 desempenho no host | F2 leitura/gravação; F4 dashboard; F6 integrado | T06, 1k/10k/50k, p50/p95 e falhas |
| M17 headers/SSO/iframe | Antes de aplicar headers em host real; F5/F6 | REV-007 sem bloqueios Office |
| M18 rollback | F5/F7, antes de publicação | T08/T09, separar código/dados |
| STD-005 autorização administrativa | F3 | Bloquear edição/publicação real sem autorização verificável |
| INFRA-002 hospedagem | Antes de nova publicação e de qualquer novo ambiente hospedado; F5 revisão formal | Sem conformidade comprovada não promover |
| LEG | Fases do grupo LEG aprovadas | Nenhum componente agora; P0 de release |
## Critérios de encerramento
Fundação automatizada, documentação, inventários preliminares e demo geral têm evidências positivas. Pendências reais acima permanecem abertas e rastreáveis, não aprovadas nem eliminadas. Responsável aprovou direcionamento e solicitou preparação do encerramento, não aprovação de início F2. Submeter aceite formal do encerramento técnico com faseamento explícito; se aprovado, não equivale a homologação integral, nem permite publicar ou dispensar gates P0/P1. F2 requer autorização expressa separada ou explícita no mesmo aceite. Não executar nenhuma ação funcional neste commit. Nenhuma alteração main, manifesto, SSO, produção, serviço ou componentes jurídicos.

## Aceite formal — 01/12/2026
Responsável aprovou expressamente encerramento técnico F1 e faseamento das validações pendentes, sem homologá-las, e autorizou início F2 3.0.0-alpha.2, inicialmente MAP-001 em planilhas fictícias somente leitura. F1 encerrada tecnicamente; todos gates reais permanecem rastreáveis. F3 não autorizada. Main, Alpha 2.1.5, manifesto, SSO e produção preservados.
