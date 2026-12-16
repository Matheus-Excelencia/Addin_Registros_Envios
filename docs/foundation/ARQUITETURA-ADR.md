# Arquitetura e ADRs
Estado: propostas de engenharia para revisão; nenhuma implementação.
## Visão
Excel/Studio (dentro do suplemento) e Web/Demo compartilham componentes e domínio, mas Web público não possui adaptador de dados reais. UI → casos de uso → schemas/validação → portas → adaptador Office.js ou demo. Core não importa DOM, Office, storage nem rede. Identidade e preferências isoladas por conta/workbook; logs minimizados. Dados operacionais permanecem no workbook autorizado; não enviar dados a hospedagem, GitHub, IA ou serviços externos.
Estrutura futura (não criada agora): apps/addin, apps/studio, apps/web, apps/demo; packages/core, schemas, validation, excel-adapter, demo-adapter, security, analytics, ui; docs/foundation, tests/{unit,integration,e2e,fixtures}; scripts. public permanece contrato de saída estática e rotas legadas até migração validada.
## Decisões
| ADR | Contexto / decisão | Alternativa / consequência e teste |
|---|---|---|
| 001 | Monorepo modular, separar domínio, aplicação, interface e adaptadores | Evitar microserviços; interfaces testáveis e imports direcionais |
| 002 | TypeScript strict em módulos novos; migração gradual | Evitar reescrita big bang; typecheck e equivalência Alpha 2 |
| 003 | Office.js é integração principal, detectar requirement sets no runtime | Graph fora do escopo; testes em Excel Web real |
| 004 | Workbook como fonte de verdade; schema versionado, IDs estáveis e mapeamento explícito | Sem banco independente; bloquear escrita quando esquema divergir; não alegar atomicidade |
| 005 | Studio primeiro no suplemento ou diálogo Office; edição/publicação exclusiva do Backoffice autenticado pela Microsoft; portal futuro | Reaproveitar motor e UI; autorização real é gate, esconder botão não basta |
| 006 | Demo adaptador separado com fixtures fictícias, sem token e sem acesso real | Contratos de paridade e teste negativo de acesso |
| 007 | Preservar SSO e fallback manual; sem tokens persistidos | MSAL/NAA só após estudo e consentimento; claims não concedem autorização |
| 008 | Design system Registra, claro/escuro, foco e reduced motion | Fluent UI ou componentes próprios conforme prova; manter identidade |
| 009 | SemVer 3.0.0-alpha.N → beta → rc → 3.0.0 | Manifesto Office tem versão independente; não renomear Alpha 2 |
| 010 | Manter Vercel atual, condicionada à conformidade dos termos antes de nova publicação; alternativas gratuitas somente se necessário | Não mudar domínio sem consentimento e teste; ver infraestrutura |
| 011 | Segurança centralizada, validação declarativa sem eval, idempotência, diagnóstico e recuperação assistida | Concorrência Excel não transacional; testar falha parcial, não sobrescrever silenciosamente |
| 012 | Migração incremental por branch e PR; main estável até gate de release | Evitar substituição integral; regressões cumulativas e rollback de código separado de backup de dados |

## Contratos preliminares
WorkbookPort: identificar, inventariar somente leitura, ler páginas, revalidar schema, gravar por ID, diagnosticar resultado. Profile: schemaVersion, profileId, revision, workbookScope, forms, fields com fieldId estável, tipo, regras, mapping, destino; rascunho e publicação explícita. Record: recordId, formId, schemaRevision, timestamp, campos tipados; preservar legado e zero/vazio. Não fixar implementação de storage de perfis/controle administrativo sem prova de segurança. Se permissões confiáveis não forem viáveis somente com workbook, impedir publicação compartilhada até decisão autorizada. Validar tipos, referências, ciclos, limites e neutralização de fórmulas. Não executar regras arbitrárias.

## Complemento aprovado — 01/12/2026
Identificação Microsoft não implica autorização. STD-005 na F3 deve verificar vínculo Backoffice em autoridade confiável e impor permissão sobre operações de alteração/publicação; negar por padrão quando identidade ou papel não confirmados. Avaliar grupo corporativo Microsoft/Entra ou ACL autorizada com TI, sem presumir escopos disponíveis ou aprovar Graph/backend. Não confiar em nome manual, lista editável no cliente ou simples ocultação. Se a solução não for viável, bloquear edição/publicação compartilhada; demo fictícia separada. Fallback manual mantém apenas identificação operacional. Alternativas de autenticação administrativa por código ou senha ficam em estudo futuro condicionado à aprovação, sem implantação. ADR-007 preservado. ADR-010 mantém Vercel, INFRA-002 aberto até conformidade comprovada; sem migração automática.

## ADR-013 — Isolamento DEV/HML/PRD (16/12/2026)
Aprovado para planejamento documental, implantação condicionada. Contexto: Preview protegido falhou no Excel Web; main publica produção; motor F2 ainda local/demo. Decisão: manter repositório único, dois projetos Vercel com branches de produção independentes (develop proposta e main); domínio HML fixo, manifesto próprio, Office.js somente leitura e dados fictícios; SSO/ACL independentes e condicionados a autorização. Alternativas: segundo repositório aumenta divergência e não resolve termos; Netlify/Cloudflare/hospedagem autorizada se Hobby incompatível. Consequências: build/adaptação Office real e isolamento exigem prova, custo zero não garantido, não desproteger PRD, nenhum deploy agora. Critérios e rollback: [INFRA-HML](INFRA-HML.md). ADR-010/012 preservados com novo gate anterior à REV-002.
