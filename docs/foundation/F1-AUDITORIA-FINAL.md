# F1 — auditoria estática e gates (30/11/2026)
Base 17d5163f44b4b5acb171a9446761b77d63f4fdc9: CI 46488843705, 161/161, 0 falhas/ignorados, npm audit 0, Apache-2.0, strict TS/build. Benchmark 1k/10k/50k p95 0.377581/0.493006/2.522492 ms (4 células por linha, Node 22.23.5); não mede Office. Main fafab123404933c39831f8ca841a0d47fe0d2667; árvore comparada: manifesto produção, homologacao/*, taskpane.js, vercel.json idênticos. Alterações de F1 isoladas. Auditoria por inspeção estática e evidência CI, não pentest nem certificação.
## Achados
Histórico ainda propagava duas exceções brutas do Office; substituídas por mensagens controladas e teste de regressão. HTML dinâmico de cards usa escapar para campos exibidos; verificar XSS no navegador real. Preferências têm escopo por identidade/workbook e fallback sessão/memória; reabrir painel ao trocar conta. IDs aleatórios e concorrência continuam riscos REV-002/F2, sem promessa de atomicidade. Tipagem modular e JS legado coexistem. Auditoria npm não abrange CDN Microsoft, infraestrutura, licenças de imagens ou fluxos reais. Nenhuma implementação LEG.
## Encerramento
- Automatização: CI atual deve passar, testes cumulativos, lockfile, typecheck, demo sync, benchmark e servidor local testado.
- Manual: M01–M18 conforme roteiro; M06 etc em demo são evidência parcial. Host real, SSO/fallback, duas contas/workbooks, acessibilidade, headers e desempenho continuam pendentes.
- Infra: confirmar uso corporativo permitido, ambiente HTTPS autorizado, isolamento e rollback. Não alterar produção. STD-005: decisão de autoridade confiável pendente; publicação compartilhada bloqueada sem autorização verificável.
- LEG: inventário preliminar registrado; revisão jurídica competente em fases futuras.
F1 permanece aberta até gates e aprovação explícita; F2 não iniciar. Nenhuma contratação, publicação de produção ou alteração do manifesto/SSO.

## Complemento de evidência — 01/12/2026
CI 46632356743 no SHA 7c7bb418ff64b88634cdd94171dcf8dfa85193f5: 163/163 aprovados, zero falhas/ignorados/cancelados, audit npm zero vulnerabilidades conhecidas; Node 22.23.5, benchmark p95 1k/10k/50k 0.413245/0.514926/2.411267 ms. Responsável confirmou funcionamento geral da demonstração local; ver F1-EVIDENCIAS-ACEITE.md. Não equivale ao aceite de M01–M18 nem a homologação Office. F1 aberta.
