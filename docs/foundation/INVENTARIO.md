# Inventário e organização
Inspeção estática da árvore da main no SHA fafab123404933c39831f8ca841a0d47fe0d2667. Não houve execução local nem instalação.
## Estrutura atual
| Grupo | Conteúdo | Dependência / decisão |
|---|---|---|
| public/ | HTML/CSS/JS, landing, artigo, taskpane, novo, email, sms, config, histórico, resumo, comandos | Publicação Vercel; preservar todos |
| public/assets/ | marca, logo corporativa, ícones 16/32/80 | Manifesto, site e README |
| public/demo/ | sete HTML sincronizados, índice, office-mock.js | Demonstração e verificação de paridade; não são duplicatas descartáveis |
| public/manifest.xml | contrato Office, ReadWriteDocument, ExcelApi 1.4, IdentityAPI 1.3, identidade e Resource SSO | Preservar byte a byte |
| public/registro-security.js | sanitização, duplicação vinculada ao workbook, ordenação Config | Risco residual de concorrência, centralizar futuramente |
| public/personal-prefs.js e question-visibility.js | preferências pessoais e visibilidade | Preferências genéricas restantes do Resumo a isolar |
| public/perguntas.js, form-layout.js, feedback.js, brand.* | regras e UI compartilhadas | Migrar incrementalmente |
| scripts/sync-demo.cjs | sincroniza e valida páginas da demo | Necessário ao build |
| tests/ | 12 suítes .test.cjs, Node test runner | Cumulativas; manter inclusive alpha106 |
| homologacao/ | manifesto e instruções isolados | Testes referenciam caminhos; preview protegido já falhou no Excel |
| docs/ | histórico, homologação, segurança, manual, roadmap | Preservar rastreabilidade |
| .github/assets/ | badge Vercel | README referencia |
| .github/workflows/alpha20.yml | CI Node 22, syntax, demo, node --test tests/*.test.cjs | Ativo; manter |
| .github/workflows/alpha106.yml | workflow antigo para quatro branches ausentes | Remover exclusivamente nesta branch |
| vercel.json | publicação public, cache/download XML, redirects legados | Preservar |
| README, CONTRIBUTING, LICENSE, .gitignore | entrada, regras, licença, exclusões | Preservar |

## Limpeza segura
Workflow alpha106.yml tem gatilho push exclusivamente nas branches feat/perguntas-dinamicas-formatos-excel, fix/alpha106-aviso-coluna-duplicada, feat/alpha106-splash-screen, fix/alpha106-splash-typewriter-fade. A listagem atual mostrou apenas main e feat/alpha-2.0 antes da criação da fundação. O workflow alpha20.yml executa todas as suítes, inclusive tests/alpha106.test.cjs. Inspeção de README, CONTRIBUTING, roadmap, política, testes release/publication/homologacao e sync-demo não mostrou referência ao workflow antigo; badge aponta alpha20.yml. A remoção não apaga histórico Git nem resultados anteriores. Não extrapolar esta inspeção a referências externas desconhecidas. Não deletar outras coisas sem comprovar dependências. Não apagar branches antigas, tags, backups ou dados. Não mover caminhos referenciados por testes. Futura reorganização: mover somente em commits pequenos com testes e atualização de links.
## Riscos técnicos
Leitura getUsedRangeOrNullObject em vários módulos; paginação e projeção necessárias. Config lê/regrava listas, não atômico entre operadores. Preferências de resumo usam chaves genéricas; migração precisa considerar origem e isolamento. JS longo e duplicação Email/SMS; extrair contratos sem alterar legado. Vercel não define política abrangente de cabeçalhos no vercel.json; avaliar CSP sem quebrar Office iframe. SSO identifica, não autoriza. Nenhum defeito crítico novo comprovado.
