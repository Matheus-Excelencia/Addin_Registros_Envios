# Desempenho e compatibilidade
Metas propostas, não medidas. Definir máquina, navegador, tenant de teste, latência e dataset antes do benchmark. Usar fixtures de 1k, 10k e 50k linhas com 10/25/50 campos, textos longos, dados mistos, vazios e erros. Registrar tamanho e seed; 5 aquecimentos e 30 medições por cenário; reportar p50/p95, falhas, memória e volume transferido; separar cold/warm e tempo Office/SSO do tempo próprio.
| Métrica | Meta inicial p95 | Medição |
|---|---|---|
| UI inicial utilizável | <=3 s | após início da navegação, sem contar consentimento interativo; registrar host readiness separado |
| Abrir formulário | <=1 s | clique até campos interativos, cache quente |
| Validação | <=100 ms | entrada até retorno visual local |
| Feedback ao salvar | <=200 ms | clique até estado de progresso, não confirmação |
| Gravação individual | <=3 s | clique até confirmação de ID e resultado Office |
| Pesquisa 10k | <=2 s | filtro até primeira página, declarar cache |
| Dashboard 50k | <=8 s | leitura e agregação até exibição, declarar cache |
Metas condicionadas ao ambiente; medir Alpha 2 e ajustar apenas com revisão explícita. Não declarar sucesso sem medição. Excel Web limita requests/responses a 5 MB: projetar páginas por bytes estimados, margem conservadora, adaptação de lote, poucos context.sync e recuperação quando limite ocorrer. Referência: https://learn.microsoft.com/en-us/office/dev/add-ins/excel/performance e https://learn.microsoft.com/en-us/office/dev/add-ins/concepts/resource-limits-and-performance-optimization.
## Compatibilidade pretendida
| Ambiente | Nível | Aceite |
|---|---|---|
| Excel Web Edge/Chrome | Oficial pretendido | instalação existente/nova, SSO, fallback, leitura/gravação, Studio, múltiplos arquivos |
| Excel Web Firefox/Safari | Homologar | verificar suporte Microsoft vigente e políticas de cookies/iframe; sem promessa |
| Excel Desktop Windows/macOS | Futuro | não bloquear primeira entrega; sem declaração de suporte |
| Site desktop/mobile | Oficial pretendido | 320px e desktop, teclado, contraste, responsividade |
| Studio no suplemento | Obrigatório | painel estreito, diálogo se compatível, teclado, autorização |
| SharePoint workbook aberto | Obrigatório | cópias mesmo nome, rename, identidade indisponível, permissão negada |
| OneDrive/Graph externo | Adiado | não solicitar novos escopos |
| Demo | Obrigatório | paridade, reset, dados fictícios, nenhuma autenticação real |
| SSO e fallback | Obrigatório | contas distintas e consentimento autorizado; fallback não concede permissão |
Manifesto atual: ExcelApi 1.4, IdentityAPI 1.3; verificar APIs novas com isSetSupported e fallback ou bloqueio explícito; não alterar XML na F0.
## Gate de testes
T01..T09 do roadmap. Preservar 132 testes/equivalentes rastreáveis e repetir 31 testes manuais reais na release. Adicionar casos de schema alterado, fórmula Excel/CSV, dados inválidos, falha parcial, concorrência, idempotência, isolamento, acessibilidade e segurança. CI futuro: syntax, sync demo, unit, typecheck/lint/build, integração e E2E. WCAG 2.2 AA aplicável, teclado e reduced motion. Reportar evidência por SHA, ambiente, resultado e responsável. Não testar no workbook operacional.
