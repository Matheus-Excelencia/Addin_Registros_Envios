# F1 — execução inicial (3.0.0-alpha.1)
F0 aprovada pelo responsável. Implementação isolada em feat/registra-3-foundation. Código de produção, manifesto, SSO e Vercel não alterados.
## Incremento
Contratos TypeScript de workbook, schema, mapeamento, resultado e futura escrita; neutralização de células em módulo isolado; detecção de capability Office injetada sem ler dados. Estrutura inicial packages e configuração strict. Nenhum módulo novo conectado ao public. CI habilitado na branch, testes de isolamento e baseline. Não é motor de planilhas funcional nem Studio.
## Dependências
TypeScript é a primeira candidata necessária para typecheck. Não declarar instalação, licença transitiva, auditoria ou typecheck concluídos sem lockfile verificado e execução. Não adicionar React/Vite/Zod ou demais dependências até prova de necessidade. Sem contrato pago. A configuração TS é preparatória.
## Gates ainda abertos
Lockfile e auditoria de TypeScript; execução typecheck e testes diretos dos módulos novos; revisão de licenças; autorização administrativa real Studio, homologação Office, desempenho, política de hospedagem, cabeçalhos CSP, acessibilidade, tratamento de erros e extração gradual de lógica legada. F1 não concluída. Não iniciar F2 nem publicar produção.
