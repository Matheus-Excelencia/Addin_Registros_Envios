# F1 — revisão e critérios de encerramento (30/11/2026)
Baseline verificada: commit 6200a6a31bfaf2c3df68d604a953a0078d82c473, CI 46484096846: 154/154, zero falhas/ignorados, typecheck/build, audit zero vulnerabilidades conhecidas e Apache-2.0. CI anterior 46483909316 falhou em duas assertions de nome de função, corrigidas sem eliminar testes. Main fafab123404933c39831f8ca841a0d47fe0d2667.
## Benchmark sintético
Node v22.23.5 runner CI, 4 campos por linha, 5 aquecimentos/30 amostras; p50/p95 ms: 1k 0.05359/0.451342; 10k 0.54698/0.998982; 50k 2.705374/4.489281. Mede safeCell em memória, não Office, rede, UI, nem persistência. Não satisfaz T06 integral; repetir protocolo 10/25/50 campos e host real posteriormente. Não comparar com metas de dashboard.
## Revisão
R01: perguntas personalizadas criavam Error com fieldId sem marca WeakSet de Feedback.error; corrigir as sete ocorrências e testar foco/aria-invalid e mensagem de campo. R02: Resumo repassava e.message; substituir por mensagem fixa. Config ainda repassa exceções; distinguir erros locais confiáveis de host em incremento seguinte, não esconder diagnóstico útil. R03: PersonalPrefs inicializa por carregamento, fallback session/memory, troca de conta exige reabrir painel; testar duas contas/arquivos, storage bloqueado e ordem de inicialização Office; sem migração de chaves globais antigas. R04: módulos TS ainda isolados, coexistência JS/TS intencional; não iniciar F2. R05/R06: ID aleatório legado e escrita não transacional, riscos a tratar REV-002/F2 após autorização; não alegar garantia de unicidade/atomicidade. Auditoria npm não cobre CDN, host, ativos ou autorização.
## Studio — autorização (STD-005)
Manifesto ReadWriteDocument, ExcelApi 1.4, IdentityAPI 1.3, scopes openid/profile/User.Read. Identificação SSO e nome manual não concedem papel administrativo. Não confiar em botão oculto, aba oculta/protegida, lista de emails editável pelo operador, JWT decodificado no cliente ou localStorage. Sem autorização independente, não publicar perfil compartilhado por usuários com acesso de edição ao mesmo workbook. Alternativa preferida a investigar: arquivo de configuração separado com ACL SharePoint (leitura para operadores, edição para administradores), validação de acesso pelo serviço Microsoft; acesso a arquivo externo exige integração/consentimento e está fora do escopo aprovado, portanto requer decisão explícita antes de implementação. Alternativa provisória: Studio em workbook fictício, rascunho e exportação de configuração sem publicação compartilhada; operador autorizado aplica configuração em processo controlado, sem alegar segurança contra editores do workbook. Se ACL/autoridade confiável indisponível, bloquear publicação compartilhada e manter gate STD-005 aberto. Não mudar SSO, criar backend ou solicitar Graph nesta fase. Referência https://learn.microsoft.com/en-us/office/dev/add-ins/concepts/privacy-and-security .
## Hospedagem
Netlify Free candidata (300 créditos/mês, 1 owner; limite compartilhado inclui deploys, requests, banda; ao esgotar pode pausar). Anúncio oficial permite projetos comerciais, confirmar termos vigentes/contratos e política empresarial antes de uso. Fontes https://www.netlify.com/blog/introducing-netlify-free-plan/ ; https://www.netlify.com/pricing/ ; https://docs.netlify.com/manage/accounts-and-billing/billing/billing-for-credit-based-plans/billing-faq-for-credit-based-plans/ . Vercel Hobby não presumir permitido para trabalho. Domínios e consumo não verificados. Sem conta, alteração de DNS ou contratação. Estimar tráfego real e validar SSO/origem, preview protegido e rollback; manter origem antiga. INFRA-002 aberto até confirmação.
## Gates de encerramento F1
| Gate | Estado / evidência |
|---|---|
| ARC-001/002/005 | Parcial aprovado: inventário, strict TS, lockfile, CI; proteção main e lint/auditoria completa pendentes |
| ARC-003 | Contratos/probe aprovados em testes; adaptador real e demo funcional F2; host Office isolado ainda não demonstrado |
| ARC-004/REV-005 | CSS comum e ARIA; teste teclado/leitor de tela/contraste manual pendente |
| REV-004/008 | Oito funções extraídas; revisão R01/R02, Config e equivalência de fluxo real pendentes |
| REV-006 | 154 testes baseline, novo CI deve ser confirmado; E2E/host real pendentes |
| REV-007 | Inventário preliminar e estratégia; tráfego, política por rota e teste Office pendentes |
| INFRA-002 | Candidata gratuita identificada; autorização, limites e origem ainda pendentes |
| LEG | Inventário preliminar documental; sem componentes jurídicos, revisão competente futura |
## Checklist manual em ambiente isolado
1. Confirmar ambiente autorizado que não aponta ao manifesto de produção; preview protegido anteriormente falhou. Não instalar XML novo nem alterar Entra até definir solução com responsável.
2. Em workbook fictício, validar E-mail/SMS com campos obrigatórios/customizados (zero, moeda, data/hora, erro local e foco), duplicação, Config, Histórico e Resumo; confirmar destino/ID e sem duplicidade.
3. Testar duas contas, dois workbooks, reload, troca de identidade, fallback sem SSO, storage bloqueado; não usar dados operacionais. Verificar preferências e não herdar outras contas.
4. Teclado, leitor de tela, foco, contraste claro/escuro e movimento reduzido; registrar navegador/host e evidência.
5. Medir tempos de abertura, gravação, busca e dashboard conforme VALIDACAO.md, sem confundir benchmark de célula com latência total.
6. Confirmar responsável/admin Microsoft e autorização empresarial; decidir alternativa STD-005 e hospedagem; registrar limites de acesso, não alterar serviços.
F1 permanece aberta; nenhuma F2 autorizada; não promover preview nem alterar main.
