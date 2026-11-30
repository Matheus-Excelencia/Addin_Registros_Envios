# Avaliação preliminar de bibliotecas
Nenhuma instalada. Versões exatas, licença efetiva (inclusive transitivas), manutenção, CVEs e compatibilidade de Node/Office serão verificados antes da adoção. Gratuidade da licença não significa hospedagem grátis.
| Tecnologia | Recomendação | Justificativa / gate |
|---|---|---|
| TypeScript | Adotar | strict, contratos; typecheck |
| Vite | Preferencial | build estático multipágina, rotas Office estáveis, base URL e CSP |
| React | Piloto | UI dinâmica Studio; custo de bundle e migração, comparar componentes nativos |
| Office.js | Manter | CDN Microsoft, requirement sets e iframe |
| Fluent UI | Avaliar | acessibilidade e integração visual; preservar design Registra, tamanho de bundle |
| Zod | Preferencial | validar schema versionado e importação; coerção explícita |
| dnd-kit | Preferencial se React aprovado | drag/drop e teclado; testar foco e painel estreito |
| Chart.js | Preferencial | gráficos simples, alternativa tabular acessível, volume |
| Lucide | Preferencial | ícones consistentes, importação seletiva |
| Node test runner | Manter | baseline sem dependências |
| Vitest | Avaliar | testes TypeScript/componentes, não eliminar baseline |
| Playwright | Preferencial | E2E site/demo; não equivale a host Office real |
| axe-core | Preferencial | acessibilidade automatizada + manual |
| ESLint/Prettier | Preferencial | qualidade e formatação incremental |
| MSAL/NAA | Adiado/condicional | não alterar SSO sem consentimento e viabilidade |

Processo: ADR de escolha, prova isolada, licença/SPDX e dependências transitivas, auditoria, bundle comprimido, acessibilidade, lockfile, build reproduzível. Não instalar na F0. Evitar novo backend, API de IA, plugins de ChatGPT ou outro suplemento. GitHub e Vercel existentes; conectores adicionais não são requisito.
