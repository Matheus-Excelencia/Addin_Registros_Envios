# Registra 3.0 — planejamento aprovado, implementação não iniciada

## Objetivo
Evoluir de um registrador específico de E-mail/SMS para uma plataforma configurável de formulários conectados a pastas de trabalho Excel, inspirada na identificação e seleção de planilhas do projeto Campanhas.

## Escopo original preservado
1. Identificador de workbook, abas, tabelas, cabeçalhos e tipos. Detectar possíveis colunas automaticamente, mostrar confiança e alternativas; confirmar mapeamento manualmente. Prévia somente leitura, nunca criar/alterar dados sem confirmação.
2. Construtor visual: criar múltiplos formulários do zero ou por modelo; adicionar, remover, reordenar e nomear campos; texto, número, moeda, porcentagem, data/hora, sim/não, seleção única/múltipla. Campos padrão atuais são apenas modelo legado, não obrigatórios em outros perfis. Data/hora automática ou manual, operador SSO ou seleção manual, ID automático, valores padrão, campo calculado somente com regras seguras e sem injetar fórmulas arbitrárias. Regras de obrigatoriedade, dependência/visibilidade condicional, validação por tipo/faixa, listas oriundas de outra aba, prévia antes de salvar.
3. Perfil compartilhado versionado por workbook: formulário, esquema, colunas, destino, regras e modelos. Preferências pessoais independentes. Histórico de revisões, rascunho/publicação, permissões administrativas a definir com Microsoft 365; não confundir UI com autorização.
4. Histórico e indicadores dinâmicos: filtros e agrupamentos com base nos tipos definidos, soma/contagem/média, campos visíveis por usuário, duplicação segura, busca e exportação autorizada.
5. Segurança e robustez: detecção de mudanças de cabeçalho, mapeamento inválido bloqueia gravação, IDs estáveis, confirmação de destino, prevenção de fórmulas, isolamento de workbook, concorrência, registro de revisão e recuperação de configurações. Compatibilidade com o workbook atual, sem migração destrutiva.
6. Modelos reutilizáveis: E-mail/SMS, atividades, produtividade, controle de qualidade, atendimento, sem obrigar campos não utilizados. Importar/exportar apenas configuração sem dados de clientes, com revisão e versão.

## Fases originalmente sugeridas
A: inventário e prévia somente leitura. B: editor visual e schema versionado. C: motor de validação e gravação, compatibilidade legada. D: histórico/resumo dinâmico e gestão de perfis. E: testes em vários workbooks fictícios, segurança, SSO e homologação. Seleção de arquivos externos ao workbook aberto via SharePoint/OneDrive será avaliada separadamente, pois exige integração e permissões; não presumir acesso administrativo. Sem mudança de manifesto ou credenciais nesta proposta.

## INFRA-001 — Migração de domínio (planejada em 30/11/2026)

- Objetivo: adotar `https://registra.vercel.app/` como endereço preferencial, sujeito à disponibilidade, mantendo custo de domínio R$ 0 e sem contratação de plano pago. Alternativas gratuitas, se indisponível: `registra-app.vercel.app`, `registra-excel.vercel.app`, `registra-excelencia.vercel.app`.
- Origem atual: `https://addin-registros-envios.vercel.app/`. Preservar endereço antigo e projeto Vercel existente; não excluir nem redirecionar endpoints Office legados antes da validação de compatibilidade.
- Etapa 1: verificar disponibilidade e possibilidade de adicionar alias gratuito em Settings → Domains na Vercel, sem mudar produção; confirmar HTTPS e funcionamento paralelo.
- Etapa 2: inventariar URLs em manifesto, código, links, políticas de origem/CORS/CSP, configuração Microsoft Entra ID e SSO (Application ID URI/recurso e domínios conforme contrato Office). Confirmar permissões administrativas necessárias; não alterar credenciais nem configuração corporativa sem autorização. Se o novo domínio exigir mudança incompatível de identidade, manter o host antigo do suplemento e usar o novo apenas na landing page até solução validada.
- Etapa 3: em branch de desenvolvimento, preparar alterações mínimas, preservar ID do suplemento e compatibilidade do manifesto quando possível; avaliar incremento de versão do manifesto se necessário. Atualizar URLs da landing page, demo, links de instalação, README e documentação. Não substituir URLs indiscriminadamente.
- Etapa 4: homologar em workbook fictício no Excel Web, incluindo instalação nova, suplemento já instalado, SSO real e contingência manual, registros, histórico, Config, segurança, CI e ambos os endereços. Validar plano de rollback para host/manifesto anterior.
- Etapa 5: após aceite e autorização, publicar de modo controlado, emitir novas revisões documentais pertinentes em Word/PDF, arquivar no SharePoint e manter o endereço antigo enquanto necessário à compatibilidade.
- Critérios de aceite: custo de domínio zero; novo endereço HTTPS funcional; nenhuma regressão do suplemento/SSO; instalações existentes preservadas; CI aprovado; documentação atualizada; rollback viável.
- Status: planejamento apenas. Disponibilidade não confirmada; nenhuma alteração de domínio, manifesto, SSO, código ou infraestrutura autorizada nesta etapa. Alpha 2.1.5 permanece encerrada.


## 1. Aprovação e limites — 30/11/2026

Responsável técnico aprovou sete grupos para planejamento: melhorias Alpha 2, Studio, suplemento, Histórico/Dashboard, site, domínio gratuito e arquitetura modular TypeScript. Aprovação de planejamento não autoriza implementação, instalação de dependências, mudança de manifesto, contratação, alteração de Entra ID ou publicação funcional. Baseline de referência: Alpha 2.1.5, commit funcional ba1b10c3530e18ad36e5a5da5f534569472308d0, 132 testes automatizados e 31 validações manuais declaradas. Encerramento documental 906ef22884718fe50dd5f14350f4d76473c6c6a4. Manter produção e dados existentes intactos; futura implementação em branch isolada e ambiente fictício. Microsoft Graph para arquivos externos, área administrativa web autenticada, IA, banco independente, automações externas e planos pagos não aprovados; somente estudo posterior mediante autorização específica. Studio pode operar dentro do suplemento ou diálogo Office, sem administração web externa.

## 2. Priorização e critérios comuns

P0 = indispensável para segurança, compatibilidade e núcleo da entrega; P1 = funcionalidade aprovada a entregar antes da versão estável; P2 = melhoria aprovada de menor prioridade, sujeita a decisão de faseamento explícita (não retirar silenciosamente). Todos os itens abaixo estão PLANEJADOS. Dependências são IDs ou fases; critérios são propostas verificáveis, não resultados de teste. Nenhuma estimativa de prazo ou custo de terceiros garantida.

## 3. Melhorias técnicas herdadas da Alpha 2

| ID | Prioridade | Requisito | Dependência | Teste / aceite |
|---|---|---|---|---|
| REV-001 | P1 | Unificar preferências de visualização, tema quando pertinente, filtros e layout; separar conta/workbook e demo | ARC-002 | Duas contas, dois arquivos, storage bloqueado, troca de usuário, sem token persistido |
| REV-002 | P0 | Gravação idempotente por ID, bloquear clique duplicado, revalidar destino e esquema; detectar conflitos de Config, sem prometer atomicidade Excel | ARC-003, MAP-003 | Dois operadores concorrentes, reenvio, falha parcial, reconciliação sem sobrescrita silenciosa |
| REV-003 | P0 | Ler somente colunas/intervalos necessários, paginação e processamento em lotes | MAP-001 | Medir 1k/10k/50k linhas fictícias; sem travamento, métricas e orçamento definidos antes do desenvolvimento |
| REV-004 | P1 | Tratamento centralizado de erros, mensagens acionáveis, IDs de diagnóstico sem dados pessoais | ARC-002 | Falha de rede/Office, aba ausente, permissão negada; nenhum dado sensível no log |
| REV-005 | P1 | Teclado, foco, leitores de tela, contraste e movimento reduzido | ARC-004 | Navegação completa por teclado, inspeção WCAG 2.2 AA aplicável e testes manuais |
| REV-006 | P0 | Ampliar testes de componentes, integração, E2E demo e host Office | ARC-005 | Preservar regressões do baseline, CI verde e matriz manual real separada de mocks |
| REV-007 | P0 | Inventariar dependências externas, CSP e cabeçalhos compatíveis com Office iframe e SSO; testar antes de impor | ARC-005, INFRA-001 | Sem bloqueio de Office.js/SSO, conteúdo misto ou vazamento de dados; revisar CSP report-only quando viável |
| REV-008 | P0 | Extrair lógica comum Email/SMS, sem alteração de comportamento legado | ARC-002 | Testes de equivalência de validação, gravação, Config e duplicação |

## 4. Arquitetura e fundação

| ID | Prioridade | Requisito | Dependência | Teste / aceite |
|---|---|---|---|---|
| ARC-001 | P0 | Inventário, ADRs, contrato de dados, mapa de URLs, backup e estratégia de migração incremental | baseline | Aprovação técnica; nenhum dado real em fixtures |
| ARC-002 | P0 | TypeScript estrito em módulos novos; separar domínio, UI, integração e persistência; migrar legado progressivamente | ARC-001 | typecheck, lint e testes; sem any indiscriminado |
| ARC-003 | P0 | Adaptador Office.js com contrato testável e adaptador demo isolado; schema versionado e IDs estáveis | ARC-002 | Contratos reais/mocks, demo sem acesso ao workbook real |
| ARC-004 | P1 | Design system compartilhado; preservar marca, light/dark e movimento reduzido | ARC-002 | Componentes responsivos e acessíveis; tema e navegação consistentes |
| ARC-005 | P0 | CI com build, testes, typecheck, lint, auditoria de dependências/licenças, validação manifesto e paridade demo | ARC-001 | Branch protegida quando disponível; checks obrigatórios propostos; artefatos reproduzíveis e sem segredos |

Candidatas, não instaladas: TypeScript, Vite, React (avaliar migração incremental), Fluent UI ou componentes próprios, Zod, dnd-kit, Chart.js, Lucide, Vitest, Playwright, axe-core. Selecionar somente após ADR de compatibilidade Office, tamanho de bundle, manutenção, licença e custo. Office.js permanece integração principal. MSAL/NAA somente se necessidade comprovada e autorização específica de configuração; manter SSO atual e fallback até homologação. Não adicionar plugins de ChatGPT ou suplemento separado como requisito. GitHub e Vercel já disponíveis; nenhuma conexão nova obrigatória para o núcleo.

## 5. Motor de planilhas e Studio

| ID | Prioridade | Requisito | Dependência | Teste / aceite |
|---|---|---|---|---|
| MAP-001 / SUP-003 | P0 | Inventariar workbook aberto, abas/tabelas/cabeçalhos, inferir tipos com confiança e alternativas, prévia somente leitura; apresentar recomendações simples no Studio | ARC-003 | Arquivos vazios, cabeçalhos deslocados, duplicados, ausentes, tipos mistos; zero gravações durante descoberta; critérios e homologação em [MAP-001](motor-planilhas/F2-MAP-001.md) |
| MAP-002 | P0 | Mapeamento explícito de perguntas/campos para colunas e destino; IDs de campo independentes do nome exibido | MAP-001 (gate simulado para desenvolvimento isolado; gate real preservado) | Confirmar mapeamento, renomear/reordenar colunas, detectar ambiguidade; bloquear destino inválido; [plano de transição](motor-planilhas/F2-MAP-002-PLANO.md) |
| MAP-003 / SUP-019 | P0 | Diagnóstico e assinatura do esquema, revalidação antes de gravação | MAP-002 | Alteração externa de coluna/aba bloqueia escrita e orienta reparo |
| SUP-002 | P0 | Studio com criação/edição de vários formulários, arrastar e soltar e alternativa por teclado, prévia e mapeamento | MAP-002, ARC-004 | Criar do zero, editar, reordenar, excluir com confirmação e restaurar versão; prévia fiel |
| STD-001 | P0 | Tipos texto curto/longo, inteiro/decimal, moeda, percentual, data/hora, booleano, seleção única/múltipla; lista de outra aba, formato e obrigatoriedade | SUP-002 | Tipos corretos Excel, zero/negativos, datas, vazio, caracteres especiais e limites |
| STD-002 / SUP-006 | P0 | Regras condicionais, ramificação, exibir/ocultar/pular perguntas, obrigatoriedade condicional, dependências, validação e cálculos seguros declarativos, sem execução de código arbitrário | STD-001 | Ciclos e referências inválidas rejeitados, campos ocultos/pulados sem bloqueio indevido ou gravação de resposta residual, fórmulas não injetadas |
| STD-003 | P0 | Perfis compartilhados por workbook, schema versionado, rascunho/publicação, revisão e rollback de configuração | ARC-003, SUP-002 | Dois usuários, versões conflitantes, restauração sem alterar registros anteriores |
| STD-004 / SUP-017 | P1 | Modelos E-mail/SMS, atividades, produtividade, qualidade e atendimento; importar/exportar somente configuração | STD-003 | JSON versionado validado, sem dados reais, revisão de destino antes de publicar |
| STD-005 | P0 | Studio: edição e publicação exclusivas do Backoffice autenticado pela Microsoft, com autorização administrativa real; não tratar esconder botão ou proteção de aba como segurança | STD-003 | Usuário sem autorização não publica alteração; se workbook não oferecer controle confiável, bloquear publicação compartilhada até decisão de arquitetura |

| STD-006 | P1 | Personalização opcional por workbook de Rotinas e Agenda compartilhadas e pessoais; configuração de carteiras, atividades, recorrência, horários, lembretes, permissões e vínculos a formulários | STD-003, STD-005 | Ativar/desativar por arquivo; somente Backoffice autorizado edita rotinas compartilhadas; revisar contrato de identidade e acesso antes de habilitar |

## 6. Suplemento operacional

| ID | Prioridade | Requisito | Dependência | Teste / aceite |
|---|---|---|---|---|
| SUP-001 | P0 | Menu dinâmico por workbook, atalhos e formulários disponíveis | STD-003 | Workbook legado e novo, ausência de perfil, demo |
| SUP-005 | P0 | Modos manual, automático e valor padrão; data/hora, operador SSO/fallback, ID automático; visibilidade e edição configuráveis, preenchimento automático de perguntas personalizadas compatíveis, sem texto longo automático por padrão | STD-001, STD-002 | Datas/fuso, operador, override permitido, campos manuais preservados |
| SUP-007 | P1 | Rascunho recuperável com minimização de dados, escopo conta/arquivo e expiração; sem persistência de conteúdo sensível por padrão | REV-001 | Recuperação autorizada, expiração, troca de conta e limpeza |
| SUP-008 | P2 | Modo compacto/detalhado | ARC-004 | Sem campos ou controles inacessíveis |
| SUP-009 | P1 | Cadastro em lote com prévia, validação individual, limite e relatório de falhas | REV-002, MAP-003 | Dados mistos, repetição, falha parcial, sem duplicação silenciosa |
| SUP-011 | P1 | Favoritos e recentes de formulários/modelos | REV-001, SUP-001 | Escopo pessoal, remoção de modelo inválido |
| SUP-012 | P2 | Notificações locais de falha, mudança de perfil e versão | REV-004, STD-003 | Sem conteúdo pessoal; não exige push externo |
| SUP-013 | P1 | Atalhos de teclado não conflitantes com Excel | REV-005 | Navegação e gravação sem acionamento acidental |
| SUP-014 | P0 | Revisão e confirmação do destino antes da gravação conforme política; confirmação obrigatória em destino novo/lote | MAP-003 | Cancelar sem gravação, confirmar destino correto |
| SUP-015 | P1 | Máscaras CPF/CNPJ, telefone, moeda, percentual e formatos configuráveis; distinguir máscara de validação | STD-001 | Colar dados, zeros à esquerda, formato regional e tipos |
| SUP-016 | P1 | Histórico de configuração e alterações de registros quando permitido; sem alegar trilha inviolável em Excel | STD-003 | Identidade/versão/data, acesso autorizado, retenção a definir |
| SUP-018 | P2 | Tutorial inicial descartável e reabrível | SUP-001 | Uma vez conforme preferência, acessibilidade |
| SUP-020 | P0 | Diagnóstico de gravação incompleta e recuperação assistida, sem rollback destrutivo automático | REV-002 | Simular falha parcial, reconciliar ID, confirmar recuperação |

| SUP-024 | P1 | Agenda diária compartilhada e pessoal, cadastro pessoal, recorrência, lembretes locais, conclusão individual ou coletiva configurável e atalhos para formulários | STD-006, REV-001, SUP-001, REV-002 | Isolamento por conta e workbook; ocorrência única, estados pendente/concluída, recorrência e fuso; abrir formulário sem disparar comunicação nem gravar automaticamente |

## 7. Histórico e Dashboard

| ID | Prioridade | Requisito | Dependência | Teste / aceite |
|---|---|---|---|---|
| SUP-004 | P1 | Painéis pessoais configuráveis: cards, gráficos, lista, agrupamentos, filtros e visibilidade | STD-001, REV-001 | Soma/contagem/média conferidas com fixtures, vazios e negativos |
| SUP-010 | P1 | Pesquisa por ID e campos definidos, filtros combinados, paginação e navegação ao registro | MAP-002, REV-003 | Resultado correto em volume, campos ausentes, IDs duplicados tratados |
| HIST-001 | P0 | Duplicação segura vinculada ao workbook, novo ID, expiração e validação do schema | REV-002, MAP-003 | Dois arquivos, expiração, consumo único, mudança de schema |
| HIST-002 | P1 | Exportação autorizada com prévia de campos e minimização | SUP-010 | Sem exportar colunas ocultas por política ou conteúdo não autorizado; neutralizar fórmulas em CSV |
| HIST-003 | P1 | Indicadores por tipo de campo, período e unidade; métricas sem misturar unidades incompatíveis | SUP-004 | Comparação com cálculos de referência, datas/fuso e filtros |

| SUP-021 | P1 | Personalizar exibição de todos os campos padrão e personalizados por formulário, independentemente no Histórico e Resumo | REV-001, STD-001, STD-003, MAP-002, SUP-004 | Sempre exibir, opcional e ocultar; restaurar padrão; isolamento conta/workbook/demo; sem escrita de dados ou configuração compartilhada |
| SUP-022 | P1 | Ordenar campos visíveis no Histórico, por preferência pessoal | SUP-021, ARC-004, REV-005 | Reordenar por arrastar e soltar e por teclado, preservar ordem após reload e renomeação, restaurar padrão |
| SUP-023 | P1 | Personalizar cards, totais, gráficos e indicadores do Resumo, conforme campos e tipos do formulário | SUP-021, SUP-004, HIST-003 | Seleção e ordem independentes, cálculos conferidos, unidades compatíveis, estado vazio útil, restaurar padrão |

## 8. Site oficial e domínio

| ID | Prioridade | Requisito | Dependência | Teste / aceite |
|---|---|---|---|---|
| WEB-001 | P1 | Landing profissional mantendo identidade, artigo existente, temas e animações aprovadas | ARC-004 | Mobile/desktop, links, contraste, movimento reduzido |
| WEB-002 / INFRA-001 | P0 | Domínio gratuito preferencial registra.vercel.app e compatibilidade paralela, conforme plano original acima | INFRA-002, ARC-001 | Disponibilidade, HTTPS, SSO, instalação antiga/nova, rollback |
| WEB-003 | P0 | Demo 3.0 funcional com dados fictícios e reset, sem autenticação real | ARC-003, SUP-002 | Paridade de recursos aprovados, zero acesso real |
| WEB-004 | P1 | Central de documentação versionada, manuais e acesso corporativo quando necessário | ARC-004 | Links válidos, sem exposição de documentos restritos |
| WEB-005 | P1 | Tutorial de instalação com manifesto de produção correto | WEB-002 | Excel Web, menus alternativos e instrução para permissões |
| WEB-006 | P1 | Changelog e versões com distinção estável/pré-release | ARC-005 | Versão, data, mudanças e links de evidência coerentes |
| WEB-007 | P2 | Status verificável de build/site; não alegar saúde Microsoft sem fonte | ARC-005 | Estados erro/desconhecido e data da verificação |
| WEB-008 | P1 | FAQ e suporte com canais corporativos autorizados | WEB-004 | Instruções corretas e sem dados de clientes |
| WEB-009 | P1 | Galeria de modelos fictícios, importação apenas de schema | STD-004 | Downloads válidos, sem dados reais |
| WEB-010 | P2 | Sugestões e reporte de erro via canal existente autorizado, sem backend novo obrigatório | WEB-008 | Orientação de privacidade e sem exposição de conteúdo |
| WEB-011 | P2 | Apresentações animadas opcionais | WEB-001 | Reduced motion, desempenho |
| WEB-013 | P1 | Acessibilidade e responsividade | REV-005 | Teclado, leitores de tela, contraste e mobile |
| WEB-014 | P2 | Comparativo de versões | WEB-006 | Diferenciar recursos disponíveis e planejados |

| WEB-015 | P1 | Preservar Fliperama e Fliperama Retrô existentes na Alpha 3.0; integração controlada das alterações da main e regressões do catálogo, jogos, players, créditos e retirada | ARC-005, WEB-001, REV-007 | Conciliar arquivos/dependências/CI sem perda funcional; validar isolamento do suplemento, origens externas, licenças, privacidade e compatibilidade; separação futura mediante autorização |

INFRA-002 (P0): verificar termos de uso comercial/corporativo do plano de hospedagem e alternativa gratuita autorizada. Subdomínio gratuito não implica direito de uso corporativo. Não assumir disponibilidade de registra.vercel.app, não contratar plano, não remover domínio antigo. Se custo zero e conformidade não forem conciliáveis, bloquear migração e apresentar opções ao responsável; preservar produção sem promover nova versão. WEB-012 (admin web autenticado), Graph/OneDrive externo e IA ficam fora desta aprovação.

## 9. Sequência de execução e versionamento proposto

| Fase | Versão proposta | Entregas | Dependências / gate |
|---|---|---|---|
| F0 | planejamento | Inventário, ADRs, matriz e branch proposta feat/registra-3-foundation | Aprovação específica de início; nenhum código agora |
| F1 | 3.0.0-alpha.1 | ARC-001..005, REV-004..008, INFRA-002 e prova de compatibilidade | CI de base, rollback e hospedagem avaliados |
| F2 | 3.0.0-alpha.2 | MAP-001..003, REV-002/003 | Leitura segura e gravação controlada em fixtures |
| F3 | 3.0.0-alpha.3 | Studio STD-001..006, SUP-002/003/019 | Schema, autorização e legado aprovados |
| F4 | 3.0.0-alpha.4 | Suplemento, Histórico, Dashboard, preferências e recuperação; SUP-021..024 | Gates F2/F3; regressões Alpha 2 |
| F5 | 3.0.0-alpha.5 | Web, demo, INFRA-001 e preservação Fliperama WEB-015 em ambiente isolado | Hospedagem conforme, domínio disponível ou alternativa aprovada, SSO validável |
| F6 | 3.0.0-beta.1 | Homologação integrada, desempenho, acessibilidade, segurança, agenda e Fliperama | P0/P1 concluídos; P2 entregues ou faseamento aprovado |
| F7 | 3.0.0-rc.1 | Candidato imutável, documentação, backup, rollback e aceite | Aprovação operacional e publicação controlada separadas |
| F8 | 3.0.0 | Versão estável Registra 3.0 | CI, Vercel/host autorizado, Excel Web e documentação aprovados |

Nomenclatura SemVer proposta, não altera versão atual. Nome comercial Registra; projeto de expansão Registra 3.0. Versão do manifesto é contrato Office independente da versão comercial, a avaliar em ADR. Nenhum prazo fixado.

## 10. Matriz de validação e liberação

- T01 baseline: preservar os 132 testes existentes ou equivalentes rastreáveis e repetir os 31 casos manuais Alpha 2 no host real antes da liberação; não contar mocks como aceite manual.
- T02 dados: fixtures vazias, legadas, cabeçalho deslocado, duplicado, renomeado, schema incompatível, cópias de mesmo nome, múltiplas tabelas/abas; nenhuma escrita durante leitura.
- T03 gravação: textos semelhantes a fórmula, zero, negativo, datas, booleano, seleção múltipla, limite, lote, clique duplo, concorrência, perda de conexão e recuperação; sem perda silenciosa. Excel não oferece garantia transacional geral.
- T04 identidade: duas contas e workbooks, SSO real, fallback manual, permissões negadas, mudança de origem/domínio, storage indisponível e isolamento demo.
- T05 UI: Playwright no site/demo, teste manual Excel Web, teclado/leitor de tela, contraste, mobile, dark/light, reduced motion, atalhos.
- T06 escala: medir 1k/10k/50k linhas fictícias em dispositivo/rede documentados, comparar baseline e definir limites quantitativos antes da implementação; reportar p50/p95, memória e falhas.
- T07 segurança: validação de entrada e schema, dependências/licenças, XSS, injeção Excel/CSV, autorização, logs sem segredos, retenção de rascunhos e exportações, CSP compatível.
- T08 infra: domínio antigo/novo, manifesto baixável, instalação existente/nova, SSO, HTTPS, rollback ensaiado; não testar destrutivamente no workbook real.
- T09 publicação: main protegida conforme possibilidade, build aprovado, SHA do deploy conferido, backup recuperável confirmado pelo responsável, documentação e aprovação operacional. Novas emissões previstas DOC-REG-009, MAN-REG-003 e REL-REG-002 quando efetivamente emitidas; Word/PDF e SharePoint, preservar anteriores.
- Cada requisito: evidência, responsável, estado, teste e aceite rastreáveis. Gate de lançamento: todos P0/P1 aprovados, P2 resolvidos ou faseamento autorizado, sem regressão crítica/alta conhecida não tratada, riscos residuais aceitos formalmente. Nenhum dado real em GitHub, demo ou testes.

## 11. Próxima ação autorizável

F0: produzir inventário técnico e ADRs da fundação, critérios quantitativos, proposta de branch e matriz de compatibilidade; apresentar para aprovação antes de instalar dependências ou alterar código. Estado atual: somente planejamento aprovado; 0 requisitos implementados neste commit. Alpha 2.1.5 permanece encerrada.

## 12. Decisões complementares aprovadas — 30/11/2026

- Versionamento: responsável aprovou a evolução da nomenclatura da seção 9, do desenvolvimento 3.0.0-alpha.N à versão estável 3.0.0. Preservar histórico Alpha 2.1.5.
- Studio: primeira implementação obrigatoriamente dentro do suplemento Excel (painel ou diálogo Office compatível), mesmo que seja solução administrativa temporária. Garantir funcionamento completo, autorização real conforme STD-005 e homologação antes de estudar administração no portal. Separar motor de schema, regras, validações e componentes de UI para reaproveitamento futuro. Não tornar o portal administrativo dependência do núcleo 3.0.
- Backlog de revisão posterior: WEB-012 (Studio administrativo autenticado no portal), Microsoft Graph e seleção de arquivos externos, banco independente, IA e automações externas. Relembrar expressamente ao responsável na revisão pós-estabilização 3.0.0, antes de definir próxima expansão; itens não descartados nem autorizados para implementação agora.
- Contexto de utilização declarado: iniciativa de pequena escala, destinada ao próprio responsável e a um grupo restrito de colegas do backoffice, para facilitar rotinas internas, sem intenção declarada de comercializar o produto; aparência e padrões profissionais desejados. Esse contexto não comprova enquadramento no Hobby: uso ligado ao trabalho pode ser comercial segundo as regras Vercel, independentemente do número de usuários ou venda direta. Manter INFRA-002 como gate; consultar termos e suporte se necessário: https://vercel.com/docs/limits/fair-use-guidelines e https://vercel.com/docs/plans/hobby. Preferir custo zero e hospedagem compatível, sem contratação automática; não alterar domínio ou produção nesta etapa.
- Nenhuma alteração de código, manifesto, SSO ou dependências autorizada. A Alpha 2.1.5 permanece encerrada.

## 13. F0 — registro de fundação

Documentação detalhada em [docs/foundation](foundation/README.md), na branch `feat/registra-3-foundation`. Inventário, ADRs, metas, bibliotecas, compatibilidade, hospedagem e estratégia de branches elaborados. Remoção isolada somente do workflow legado alpha106.yml, preservando a suíte de testes e todos os arquivos de produção. Revisão do responsável pendente antes de F1. Main permanece intacta; nenhum código implementado nem dependência instalada.

## 14. Grupo LEG — privacidade, conformidade e governança (aprovado em 30/11/2026)

Aprovados LEG-001 a LEG-012 para planejamento, todos P0 para lançamento estável (banner/consentimento condicional à finalidade e base legal, com não aplicabilidade justificada). Detalhamento, dependências, critérios e matriz T10 em [Privacidade e conformidade](foundation/PRIVACIDADE-CONFORMIDADE.md). F1 inventário e requisitos; F4 aceite no suplemento; F5 central de privacidade e cookies conforme necessidade; F6 homologação; F7 revisão competente e documentos definitivos; F8 gate obrigatório de lançamento. Não criar contas, banco, rastreadores ou serviços pagos automaticamente. Separar ciência da política, aceite contratual e consentimento específico. Confirmar papéis e autorização empresarial. Esta atualização é exclusivamente documental, não autoriza implementar LEG nem iniciar F2. As seções anteriores permanecem como histórico; F0 já aprovada e F1 em andamento conforme registros F1 da fundação.

## 15. Personalização integral do Histórico e Resumo — aprovada em 01/12/2026

Planejamento aprovado pelo responsável; SUP-021 a SUP-023, P1, F4 (3.0.0-alpha.4). Complementam SUP-004 e REV-001, não substituem requisitos existentes. Implementar somente após gates F2/F3 e autorização da F4. Esta alteração não inicia F2 ou F4.

### Comportamento e interface
- Configurações → Minhas preferências → Exibição no Histórico e Resumo: lista de campos do formulário selecionado, padrão e personalizados, identificados por ID estável. Para modelos legados: Data, ID Registro, Realizado por, Empresa, Quantidade, E-mail resposta, Supervisor, Observações, Histórico externo, Mensagem, Assunto, Valor e todas as perguntas personalizadas efetivamente cadastradas. Respeitar campos aplicáveis ao canal; não impor campos legados aos novos perfis.
- Modos independentes por tela: Sempre exibir (visível por padrão), Opcional (disponível para ativação/desativação na consulta), Ocultar (não apresentar na consulta normal). Modo opcional e estado de seleção devem persistir separadamente. Preferências não são autorização nem controle de acesso; políticas de acesso prevalecem. Ocultar não apaga dados, não modifica obrigatoriedade, schema, mapeamento, filtros ou gravação. Manter ações essenciais, identificação acessível do registro e navegação utilizáveis mesmo quando campos forem ocultos; sem impor exibição de conteúdo ocultado. 
- Ordem de campos no Histórico configurável por formulário e usuário, com alternativa por teclado; no Resumo, seleção e ordenação de cards, totais e gráficos, sem agregar texto como número ou misturar unidades. Indicadores existentes permanecem padrão até personalização. Permitir restaurar padrão por tela/formulário, sem apagar outras preferências.
- Persistência em módulo pessoal por conta/workbook/perfil/formulário/tela, IDs estáveis, sem conteúdo de registros ou tokens. Isolar demo; fallback de sessão/memória transparente. Manter escolhas existentes de perguntas personalizadas onde houver mapeamento inequívoco, sem importar chaves globais de identidade desconhecida. Campos novos/removidos/renomeados: reconciliar IDs, usar padrões compatíveis, ignorar referências obsoletas sem apagar registros. Não alterar planilha Config compartilhada para salvar preferências.

### Etapas F4 e aceite
1. Inventariar campos e indicadores por tipo, definir padrões legados e novos perfis; revisar protótipo de duas colunas Histórico/Resumo com responsável.
2. Implementar contrato versionado de preferências e migração segura, restaurar padrão e estado opcional (SUP-021).
3. Integrar renderização e ordenação acessível no Histórico (SUP-022); manter busca, duplicação, ir ao registro e exportação autorizada conforme HIST-001/002 e SUP-010.
4. Integrar seleção/ordem de indicadores e agregações no Resumo (SUP-023); garantir estado sem indicadores, sem dados e campos incompatíveis.
5. Validar na demo e Excel Web autorizado, sem dados reais; incorporar T11 abaixo e regressões cumulativas. Não instalar dependências automaticamente, não alterar SSO/manifesto ou serviços nesta atualização documental.

### T11 — testes de personalização
- T11.1: todos os campos aplicáveis padrão e personalizados, modos independentes, opcional ativável na tela, ocultação sem alteração do workbook, nenhuma gravação de preferência no perfil compartilhado.
- T11.2: duas contas, dois workbooks, vários formulários, reload, demo, storage bloqueado, fallback; restauração seletiva; migração de preferências existentes sem vazamento.
- T11.3: reordenar por teclado e ponteiro, manter IDs ao renomear, lidar com inclusão/remoção, estado sem campos visíveis, ações essenciais acessíveis.
- T11.4: cards/gráficos/totais por tipo, zero/vazio/negativo, unidade e filtros, cálculos de referência; ocultar indicador não altera registros nem outros cálculos.
- T11.5: autorização prevalece sobre preferências e exportações; ausência de tokens/dados reais persistidos; contraste, foco, leitores de tela e regressões Alpha 2.1.5.

Estado: PLANEJADO. F1 continua em homologação; nenhum componente funcional implementado neste commit. Main, manifesto, SSO e produção preservados.

## 16. Decisões de continuidade e preparação do encerramento técnico F1 — 01/12/2026

Aprovadas pelo responsável: preservar SSO Microsoft existente e fallback manual para identificação operacional; Studio editável exclusivamente pelo Backoffice autenticado pela Microsoft; manter Vercel atual, condicionada à conformidade dos termos e autorização empresarial antes de nova publicação. Não mudar manifesto, SSO, domínio, main ou produção. Fallback manual não concede privilégio administrativo. Código por e-mail ou login/senha somente eventual estudo posterior, sem autorização de implementação e sem reduzir exigência de autorização verificável. Faseamento explícito das validações reais em [F1 — preparação de encerramento](foundation/F1-ENCERRAMENTO-TECNICO.md). F1 tecnicamente preparada, aceite final ainda pendente; F2 não autorizada. Gates STD-005 e INFRA-002 não foram aprovados tecnicamente por esta decisão. Nenhuma validação real considerada executada. SUP-021..023 permanecem F4 e LEG permanece conforme planejamento.

## 17. Aceite F1 e início F2 — 01/12/2026
F1 encerrada tecnicamente por aprovação expressa, com faseamento das pendências sem homologação real. F2 3.0.0-alpha.2 autorizada inicialmente para MAP-001/SUP-003: arquitetura e leitura de fixtures fictícias, sem gravação. Ver [F2 MAP-001](motor-planilhas/F2-MAP-001.md). MAP-002/003, REV-002/003 completos, Office real e F3 não implementados neste incremento. Nenhuma publicação ou contratação.

## 18. Usabilidade do Studio e transição MAP-001 → MAP-002 — 01/12/2026
Diretriz aprovada pelo responsável: simplicidade no produto final, complexidade no motor. Studio inicial dentro do suplemento ou diálogo Office compatível, conforme decisão anterior; somente Backoffice autenticado e autorizado (STD-005). Explorador local é bancada de testes, não menu operacional definitivo. Fluxo guiado: selecionar workbook aberto → aba/tabela → confirmar ou corrigir cabeçalho sugerido → selecionar colunas e configurar tipos → criar perguntas e vinculá-las às colunas → ordenar, definir obrigatoriedade e aparência → prévia fiel → salvar/publicar configuração somente com autorização real. Formulários disponibilizados aos operadores pelo suplemento, não pelo explorador. Não pressupor seleção de arquivos externos, Graph ou portal administrativo.
Escore heurístico, contagem de amostras, detalhes de confiança e alternativas técnicas ocultos por padrão, acessíveis em detalhes avançados quando úteis; apresentar recomendação clara e permitir correção, sem confirmação automática. Mostrar avisos acionáveis somente quando pertinentes (cabeçalho ausente/duplicado, aba vazia, análise parcial, falha). Cenários de teste e simulação de falhas permanecem nos testes e demo isolada; não são opções de produto final. Acessibilidade por teclado, foco, linguagem simples, tema claro/escuro, responsividade e prévia são critérios de aceite F3, sem reduzir segurança.
Evidência MAP-001: commit 4504789, CI 46713395185, 222/222 testes, zero falhas/ignorados/cancelados e zero vulnerabilidades npm conhecidas. Responsável confirmou atualização local, instalação da dependência, compilação sem erro apresentado e início do servidor; print confirma página demo original em tema escuro e link Explorador, relato posterior descreve escore e campos da interface. Homologação visual parcial, não confirmação de todos os cenários nem de funcionamento em Office real. Ver matriz em [MAP-001](motor-planilhas/F2-MAP-001.md).
Transição documental: preparar MAP-002 exclusivamente em fixtures, com gate de autorização explícita antes de implementar; não declarar MAP-001 integralmente homologado nem dispensar seus testes manuais/Office. Proposta de desenvolvimento isolado baseada no gate técnico simulado, sem liberar uso real; dependência MAP-001 permanece para aceite integral e F2/F3. [Plano MAP-002](motor-planilhas/F2-MAP-002-PLANO.md). Sem código, gravação, publicação, novos serviços, F3 ou alterações main/Alpha 2.1.5/manifesto/SSO nesta atualização.

## 19. MAP-002 — autorização e início em fixtures — 03/12/2026
Responsável autorizou incremento 01 exclusivamente fictício, sem homologar MAP-001 integralmente. Contratos de destino, rascunho de perguntas e vínculo explícito, IDs de campo fornecidos pelo chamador, tipos editáveis, obrigatoriedade, validação e comparação estrutural inicial implementados conforme [plano MAP-002](motor-planilhas/F2-MAP-002-PLANO.md). Sem assinatura definitiva, gravação, persistência, Office real, publicação ou F3. Diretrizes de simplicidade preservadas; interface definitiva permanece F3. MAP-002 parcial, sujeito a CI e revisão.

## 20. MAP-002 incremento 02 — 03/12/2026
Editor funcional local de perguntas e prévia integrada ao motor fictício, diagnóstico simplificado e detalhes técnicos separados. Reforço de contratos e testes conforme plano MAP-002. Homologação visual pendente; sem gravação, publicação, Office real ou F3.

## 21. Aceite visual MAP-002 incremento 02 — 03/12/2026
Responsável aprovou 12/12 critérios manuais na demonstração local. CI 47096946795: 243/243. Ver [registro de homologação](motor-planilhas/F2-MAP-002-PLANO.md). Melhorias de visualização do destino e planejamento de preenchimento automático/condicionais permanecem pendentes; incremento 03 não autorizado nesta confirmação. Excel real e aceite integral MAP-001/MAP-002 pendentes. Sem alteração funcional ou publicação.

## 22. MAP-002 incremento 03 e detalhamento de SUP-005 / STD-002 / SUP-006 — 03/12/2026
Homologação visual do incremento 02 aprovada pelo responsável (12/12); homologação global e real ainda parcial/pendente. Incremento 03 autorizado: prévia de colunas/cabeçalhos/tipos/amostras e confirmação antes de descartar perguntas. [Registro técnico](motor-planilhas/F2-MAP-002-PLANO.md). Sem antecipação funcional de F3/F4.
### SUP-005 — preenchimento (F4; configuração de schema no Studio F3)
Cada campo poderá ter modo manual, valor padrão tipado ou automático de fonte autorizada e compatível: data atual, hora atual, data e hora, identidade operacional Microsoft/fallback conforme política, ID de registro; valores padrão texto/número/booleano e demais tipos suportados. Definir quando capturar (abertura ou registro, explicitamente), fuso e sistema de datas Excel, possibilidade de alteração manual, visibilidade e comportamento ao reabrir/duplicar. Campos automáticos ocultos são distintos de perguntas ocultas por condição: somente fontes configuradas e autorizadas poderão produzir valor oculto intencional; sem confiança em valor oculto fornecido pelo cliente. Não preencher texto longo automaticamente por padrão. ID e identidade não podem ser falsificados por override; fallback não concede administração. Validar tipo, zero, false, datas e vazio; não sobrescrever resposta manual permitida. Testar origem indisponível, mudança de conta, duplicação, fuso, obrigatoriedade e campos ocultos automáticos. Nenhum armazenamento ou execução nesta fase.
### STD-002 / SUP-006 — lógica condicional (configuração F3; execução F4)
Regras declarativas por ID estável de campo, não por texto ou posição. Condição Sim/Não, igualdade/diferença e operadores compatíveis com tipo, combinações explícitas AND/OR; ações exibir, ocultar, pular para pergunta posterior ou finalizar percurso, tornar obrigatória quando visível/ativa. Exemplo: acordo=Sim mostra valor e pagamento; Não pula valor e mostra motivo; ambos continuam em observações. Definir prioridade e resolução de regras conflitantes antes de publicação; rejeitar ciclos, auto-referência, destino removido, tipos incompatíveis, ramificações inalcançáveis e dependências inválidas; reavaliar ao editar resposta/reordenar/excluir campos. Não executar código arbitrário ou fórmulas injetadas. Política proposta conservadora: ao ocultar/pular pergunta, limpar resposta residual e excluir do payload de registro; ao voltar a exibir, exigir nova resposta se obrigatória. Campo oculto por condição não bloqueia conclusão; obrigatoriedade condicional só vale se ativo. Campo automático oculto por design é categoria distinta e deve ser validado explicitamente. Nunca limpar célula existente por ausência de resposta; sem gravação implícita, sem remapeamento silencioso. Motor recalcula regras e valida payload antes da futura escrita, não confia só na UI. Testar Sim→Não→Sim, condições encadeadas, valores false/zero/vazio, múltiplas regras, conflito, ciclos, exclusão, navegação por teclado e prévia fiel. Administração restrita STD-005 e versionamento STD-003. Propostas de semântica serão revisadas antes da implementação; requisitos permanecem F3/F4, não iniciados.

## 23. Aceite visual MAP-002 incremento 03 — 03/12/2026
Responsável aprovou 8/8 critérios adicionais na demo local, total declarado 20/20 nos incrementos 02/03. CI 47100515763: 249/249. [Registro de homologação](motor-planilhas/F2-MAP-002-PLANO.md). Revisão técnica final MAP-002 e planejamento MAP-003 são próximos passos propostos, sujeitos à autorização. Aceite integral MAP-001/MAP-002 e Excel real permanecem pendentes. Sem alteração funcional, gravação, publicação ou antecipação F3/F4.

## 24. Auditoria final MAP-002 — 03/12/2026
[Auditoria técnica](motor-planilhas/F2-MAP-002-AUDITORIA.md): correções pontuais no escopo autorizado, regressões e consolidação 20/20 critérios visuais declarados. Aceite técnico preparado, condicionado a CI e reteste direcionado de recuperação. [MAP-003 planejado](motor-planilhas/F2-MAP-003-PLANO.md), não implementado. Excel real, MAP-001 integral e demais gates permanecem pendentes. Sem publicação ou gravação.

## Aceite técnico MAP-002 — 03/12/2026
Responsável aprovou expressamente o encerramento técnico exclusivamente no escopo simulado, com 254/254 testes automatizados (CI 47104690979, commit 5022ac3, zero falhas/cancelamentos/ignorados e audit npm zero vulnerabilidades conhecidas) e 20/20 critérios visuais declarados nos incrementos 02/03, anteriores às correções finais. Revisão visual direcionada das últimas correções, incluindo recuperação de consulta e botão Atualizar destino, permanece pendente; não foi dispensada nem considerada aprovada. Homologação integral MAP-001/MAP-002 no Excel real, identidade/binding, acessibilidade formal e desempenho real permanecem pendentes. Aceite técnico simulado não autoriza produção. MAP-003 preparado para autorização específica em fixtures, ainda não autorizado nem implementado. Preservar main, Alpha 2.1.5, manifesto, SSO; sem gravação, publicação, serviços ou início F3/F4.

## Revisão visual direcionada pós-auditoria MAP-002 — 03/12/2026
O responsável declarou aprovação de 5/5 critérios na demonstração local: botão Atualizar destino; cancelar atualização preservando perguntas; confirmar atualização descartando perguntas; validar formulário; recuperação de falha. Ambiente atualizado de d0af715 para e8f8bb1 por fast-forward, compilação TypeScript sem erros apresentados, servidor iniciado conforme confirmação do responsável. Evidência manual declarada, não execução independente pelo assistente. Total acumulado de critérios visuais: 25/25 (12 + 8 + 5). Evidência automatizada anterior: 254/254 no CI 47104690979, commit funcional 5022ac3, sem falhas/cancelamentos/ignorados e auditoria npm sem vulnerabilidades conhecidas. A pendência de revisão visual das correções finais fica resolvida. Mantém-se o encerramento técnico exclusivamente no escopo simulado. Homologação integral MAP-001/MAP-002 em Excel real, identidade/binding, acessibilidade formal e desempenho real permanecem pendentes. MAP-003 planejado e aguardando autorização expressa, sem implementação. Atualização exclusivamente documental; sem alterações funcionais, gravação, publicação, serviços, início F3/F4 ou mudanças em main, manifesto e SSO.

## 25. MAP-003 incremento 01 — 03/12/2026
Autorizado exclusivamente em fixtures após aceite MAP-002 (254 testes, 25 critérios visuais). Implementação core/schema.ts: snapshot v1, representação canônica integral, comparação estrutural e diagnóstico, limites e isolamento demo. [Plano e limitações](motor-planilhas/F2-MAP-003-PLANO.md). CI deve confirmar 12 cenários novos. Sem remapeamento, escrita, UI de produção, publicação, F3/F4. Excel real pendente.

## 26. MAP-003 incremento 02 — 03/12/2026
Base 6732594, CI 47114360094: 266/266. Revalidação por duas observações limitadas, diagnóstico de bloqueios e divergências, identidade demo e metadados verificados, sem remapeamento ou escrita. [Plano e limitações](motor-planilhas/F2-MAP-003-PLANO.md). 14 testes novos propostos, CI deve confirmar. Office real e MAP-001/MAP-002 integral pendentes; sem UI, REV-002, F3/F4 ou publicação.

## MAP-003 incremento 03 — 15/12/2026
Revisão explícita de vínculos e demonstração local com cenários fictícios. Base 280/280. [Detalhes e roteiro](motor-planilhas/F2-MAP-003-PLANO.md). CI e homologação visual devem ser confirmados; sem persistência, escrita, F3/F4 ou publicação.

## 27. Ampliação de escopo aprovada — 15/12/2026
Rotinas e Agenda (STD-006/SUP-024) e preservação do Fliperama/Fliperama Retrô (WEB-015): planejamento aprovado, implementação não iniciada. [Requisitos, critérios e faseamento](ROADMAP-AGENDA-FLIPERAMA.md). Não altera ordem de execução F2: MAP-003 incremento 03 com CI 49533042658, 289/289 aprovados, homologação visual pendente. MAP-001/MAP-002 integral no Excel real pendentes. Sem antecipar F3/F4/F5/F6, sem merge, deploy, dependências, serviços ou alterações funcionais. Main observada no início desta atualização documental: d9c89d5624ca3c92e7b35b622ae03d9cea1b400a.

## 28. Aceite visual MAP-003 incremento 03 — 16/12/2026
Responsável aprovou 18/18 critérios na demo local, base 13af4a7; acumulado MAP-002/MAP-003 43/43. CI funcional 49533042658: 289/289. [Evidências e limites](motor-planilhas/F2-MAP-003-PLANO.md). Próxima ação: incremento 04 mediante autorização, somente contrato de revalidação em fixtures; auditoria final e encerramento MAP-003 ainda pendentes. Excel real e MAP-001/MAP-002 integral pendentes. Preservar WEB-015 em toda entrega que substitua o portal, sem antecipar integração ou renomeação. Sem alterações funcionais, main, manifesto, SSO, REV-002, publicação ou serviços.

## 29. MAP-003 incremento 04 — 16/12/2026
Contrato pré-gravação somente de leitura em fixtures, contexto versionado e revalidação de configuração/identidade/estrutura, bloqueio conservador, sem autorização ou atomicidade. CI documental anterior 49816820546 aprovado; base 289 testes e 18/18 critérios visuais. 15 testes novos propostos; CI deve confirmar. [Contrato e limitações](motor-planilhas/F2-MAP-003-PLANO.md). Próximo passo: auditoria final MAP-003, mediante autorização; Excel real e MAP-001/MAP-002 integral pendentes. Preservar Fliperama, agenda e demais gates. Sem writer, REV-002, F3/F4 ou publicação.

## 30. INFRA-HML — planejamento aprovado (16/12/2026)
Base e7fb93d, CI 49817301141 confirmado: 304/304, zero falhas/cancelados/ignorados; 18/18 MAP-003 visual e 43/43 acumulados declarados. [Plano INFRA-HML: 17 marcos, critérios e rollback](foundation/INFRA-HML.md), [ADR-013](foundation/ARQUITETURA-ADR.md). 001 diagnóstico e 002 Hobby confirmado concluídos; 003 conformidade pendente; 004 planejamento formalizado sem validação de implantação; 005–017 pendentes. Ordem: auditoria final MAP-003, aceite técnico simulado, INFRA-HML com homologação real MAP-001/002/003, autorização REV-002, REV-003, encerramento F2. Sem dispensar gates. Um repositório/dois projetos Vercel Production Branch independentes, sem Preview como host Office; domínio e SSO não validados; uso profissional Hobby restrito. Preservar main, Alpha 2.1.5, manifesto, SSO, WEB-015 Fliperama/Retrô e STD-006/SUP-024 Rotinas e Agenda. Não criar branches, projetos, domínios, deployments, alterar código ou contratar serviços nesta atualização documental.

## 31. Auditoria final MAP-003 — 16/12/2026
[Auditoria](motor-planilhas/F2-MAP-003-AUDITORIA.md): correções pontuais, base 304/304 e 18/18 visual declarado; sete regressões propostas, CI e reteste visual direcionado pendentes. Encerramento sujeito a aprovação; INFRA-HML e homologação real antes de REV-002. Sem writer, infraestrutura operacional ou publicação.

## Evidência automatizada final — 16/12/2026
CI 49825248857, job 153518311126, commit ba7f74c93bd952e5fb05cf7d8b22e188deeadf73: conclusão success; logs confirmam 311/311 testes, zero falhas, cancelados ou ignorados; npm audit zero vulnerabilidades conhecidas naquele momento. Typecheck, build, sincronização da demo, benchmark sintético e licenças concluídos. Sete regressões adicionadas, 304 testes anteriores preservados. Reteste visual direcionado e aprovação explícita do responsável ainda pendentes; não constitui encerramento técnico ou homologação Excel real. INFRA-HML/ADR-013 e sequência obrigatória preservados.

## Revisão da ordem aprovada — 16/12/2026
Responsável dispensou encerramento simulado prévio MAP-003: auditoria 311/311 (CI 49825248857) e 18/18 visual inicial mantidos; seis critérios de reteste serão incorporados à homologação real, não considerados aprovados. Ordem vigente: preparar INFRA-HML → gate conformidade Hobby → implantação autorizada → Excel Web real MAP-001/002/003, incluindo reteste → aceite técnico/funcional MAP-003 → autorização REV-002. Substitui ordem anterior, sem dispensar testes, autorização, identidade real ou SSO. develop preparada a partir de 2bd54ef; build inicial de prova de host estático, somente Office.onReady e requirement sets, sem Excel.run/células, sem adaptação de identidade fictícia para Office. Manifesto template independente ReadDocument, sem SSO, host exigido por REGISTRA_HML_HOST; não instalável até build com domínio confirmado. Build allowlist hml-dist, sem copiar public integral, API, writer, demo, jogos ou credenciais; portal oficial não substituído. vercel.json exclusivo develop desativa Git deployments (git.deploymentEnabled=false), build falha sem host explícito; CI inclui develop. Não publicar nem criar projeto; antes de habilitar deploy revisar isolamento, gate Hobby, domínio e configuração independente. Integração completa F2, identidade confiável, segurança de host, compatibilidade XML/Office real e SSO permanecem pendentes. Fliperama/Retrô e agenda preservados no escopo; não integrar ou remover da produção. Main e foundation não alteradas nesta preparação.

## Preparação final HML — 16/12/2026
Projeto Vercel registra-hml criado vazio, id prj_i9cIlRq6vVfgHeXNS82FFLAeUASb, equipe ACME vs Coyote; GitHub conectado e Production Branch develop salva (capturas do responsável), domínio registra-hml.vercel.app mostrado em Production; API ainda retorna domains=[] e nenhum deployment, portanto não comprova resolução DNS/acesso HTTP. Preview desativado, Other, Node 22.x (confirmado pela API), Standard Protection mantida, sem bypass, sem senha/IP, REGISTRA_HML_HOST=registra-hml.vercel.app salvo pelo responsável para Production (não segredo; escopo não auditado por API). Configuração final: Root Directory homologacao/hml, Build Command node build.cjs, Output Directory hml-dist relativos à raiz HML, sem fontes externas. vercel.json próprio e build autocontido; ícones copiados por blob, manifesto concreto com URL confirmada no painel, ReadDocument, sem SSO. Manifesto não homologado nem instalável antes do host acessível. Configuração legada da raiz preservada com Git deploy false; configuração HML Git deploy false e ignoreCommand exit 0; bloqueio adicional no projeto Vercel solicitado. Nunca importar raiz oficial para HML. CI valida build em diretório temporário sem arquivos ancestrais, URLs/manifesto/ícones/allowlist e ausência de API, sem alterar testes legados. Não é validação XSD/Office real. Referências verificadas 16/12/2026: https://vercel.com/legal/terms (seção 4); https://vercel.com/docs/limits/fair-use-guidelines (Commercial usage); https://vercel.com/pricing ; https://vercel.com/docs/project-configuration/vercel-json ; https://vercel.com/docs/builds/configure-a-build . Hobby restringe finalidade pessoal não comercial; atividade profissional e trabalho remunerado podem enquadrar uso comercial, sem garantia de conformidade mesmo em HML fictício. INFRA-HML-003 bloqueante: obter confirmação expressa do provedor sobre finalidade real e autorização corporativa ou escolher hospedagem compatível; não contratar nem publicar. Preparação não libera deploy; sem integração F2 real, identidade, SSO HML ou homologação. Ordem revista preservada: Excel real antes do encerramento MAP-003 e REV-002.

## Finalidade pessoal e portfólio — decisão de 16/12/2026
Responsável declara Registra projeto pessoal, não comercial, de aprendizado e portfólio, com padrão profissional de engenharia e possível evolução futura. HML desta autorização limitado a testes pessoais, dados fictícios, sem uso operacional profissional, remuneração vinculada ao desenvolvimento, exploração comercial ou dados da empresa. Não é declaração de elegibilidade da produção legada, nem confirmação jurídica de propriedade intelectual. Termos consultados: https://vercel.com/legal/terms ; https://vercel.com/docs/plans/hobby ; https://vercel.com/docs/limits/fair-use-guidelines . A finalidade declarada é compatível em princípio com Hobby para este teste restrito; reavaliar antes de qualquer uso profissional/comercial. Não presumir aprovação individual do provedor. Respeitar titularidade, licenças, autorização de marca e políticas de contas/dispositivos; se houver vínculo profissional efetivo, bloquear uso não permitido. Nenhuma contratação. HML isolado: CI 49873588172 / a0943f6, 316/316, zero falhas/cancelados/ignorados, npm audit zero vulnerabilidades conhecidas; domínio registra-hml.vercel.app confirmado por consulta específica de domínio (verified=true, projeto prj_i9cIlRq6vVfgHeXNS82FFLAeUASb), ainda sem deployment na consulta prévia. Autoriza uma publicação manual controlada deste artefato, não habilita Git automático. Validar HTTPS, manifesto, recursos, ausência de rotas operacionais, Office Web em conta pessoal; não equivale a homologação real. ReadDocument é suficiente apenas para diagnóstico atual sem Excel.run; para API específica Excel, Microsoft exige ReadWriteDocument mesmo para leitura (https://learn.microsoft.com/office/dev/add-ins/develop/requesting-permissions-for-api-use-in-content-and-task-pane-add-ins); revisão futura e bloqueio de escrita por arquitetura e testes. Sem REV-002.
### Roadmap futuro — infraestrutura gratuita e independência
Estudo comparativo de opções gratuitas de hospedagem (Vercel, Netlify, Cloudflare Pages e demais candidatas), autenticação, banco/armazenamento, observabilidade, CI/CD, segurança, documentação, domínio/DNS e APIs. Comparar termos de uso pessoal/comercial, quotas, limites, privacidade, compatibilidade Office/SSO, exportação/portabilidade, custos de escala e dependências; nenhuma migração ou contratação autorizada. Avaliar marca Registra como umbrella de produtos, titularidade/licenças, ativos de marca, repos/contas/domínios próprios, dados, identidade Microsoft, desassociação futura da Excelência sem presumir autorização de marca ou transferir recursos agora. Preservar Alpha 2.1.5, main, foundation, WEB-015 Fliperama/Retrô, STD-006/SUP-024 Agenda. Ordem: HML e Excel real antes do encerramento MAP-003, depois REV-002 mediante autorização. Sem modificar produção ou SSO.

## Integração real MAP-001 — 16/12/2026
Evidência do responsável: HML carregado como suplemento no Excel real; captura mostra Office.js operacional, host Excel, ExcelApi 1.4 e IdentityAPI 1.3 disponíveis; SSO não configurado. HML passa a ser pré-produção real, sem novas interfaces simuladas; pastas pessoais de teste com dados fictícios fornecidas pelo responsável. Preservar fixtures e CI anteriores. MAP-001 reaproveita OfficeInventoryReader e inventário do core via bundle determinístico sem dependências novas, Excel.run real e vínculo inicial por SHA-256 local da URL fornecida por getFilePropertiesAsync (não transmite/exibe URL). Exige URL HTTPS de pasta salva; falha fechada se indisponível ou muda; fingerprint depende da URL, não é identidade permanente, não prova titularidade nem distingue versões/ABA; cópias/renomes/reaberturas a homologar. Identificação/lista de abas sem leitura de células; metadados e candidatos apenas por ação explícita, limites 128 abas, 64 tabelas, 32x64 janela e orçamento existente; sem gravação/persistência/SSO. Manifesto HML 3.0.0.1 ReadWriteDocument obrigatório para ExcelApi mesmo leitura (https://learn.microsoft.com/en-us/office/dev/add-ins/develop/requesting-permissions-for-api-use-in-content-and-task-pane-add-ins); permissão ampla não é sandbox, código e testes restringem operações. Reinstalar manifesto para consentir nova permissão. Sem MAP-002/003 Office, REV-002 ou publicação oficial. Homologação real ainda pendente: identificação de duas pastas distintas/cópias e reabertura, aba vazia, várias tabelas, deslocamento, cabeçalhos duplicados/ambíguos, recorte, falhas e ausência de alteração; apenas dados fictícios e conta pessoal. Não registrar como aceite integral antes das evidências. Referência: https://learn.microsoft.com/en-us/javascript/api/office/office.document?view=office-js .
