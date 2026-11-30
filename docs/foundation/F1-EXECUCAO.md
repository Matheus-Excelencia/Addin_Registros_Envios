# F1 — execução incremental (3.0.0-alpha.1)
F0 aprovada pelo responsável. Implementação isolada em feat/registra-3-foundation. Código de produção, manifesto, SSO e configuração Vercel não alterados.

## Incrementos
Contratos TypeScript de workbook, schema, mapeamento, resultado e futura escrita; neutralização de células em módulo isolado; detecção de capability Office injetada sem ler dados. Estrutura inicial packages e configuração strict. Mensagens de erro fixas sem exceções brutas, política conservadora de não repetir escrita desconhecida e contrato de chaves pessoais isoladas por identificadores opacos. Não há migração de preferências existentes nem conexão dos módulos novos a public. Não é motor de planilhas funcional nem Studio.
## Dependências e evidência
TypeScript 5.8.3, única dependência de desenvolvimento, sem transitivas na árvore npm ls. Licença Apache-2.0 declarada no pacote. Node 22. Lockfile v3 reproduzido do log do npm (registro oficial e SHA-512), não inventado. Run [46478642568](https://github.com/Matheus-Excelencia/Addin_Registros_Envios/actions/runs/46478642568), commit 8c5cfe6bf7aa114c8570a568e895f60b0532ca3a: npm ci aprovou, npm audit encontrou 0 vulnerabilidades conhecidas, typecheck aprovou. Ambiente local sem DNS npm; CI conseguiu acessar. Auditoria pontual não certifica toda a aplicação nem bibliotecas CDN. Preservar avisos de licença do compilador se redistribuído; não redistribuído no site.
## Validação permanente
CI da branch passa a instalar a partir do lockfile, auditar, executar typecheck, compilar para foundation-dist (fora de public), validar paridade demo e executar todos os testes cumulativos, incluindo testes diretos dos módulos novos. A confirmação do resultado do novo commit deve ser obtida no Actions, não presumida.
## Gates ainda abertos
Autorização administrativa real Studio, homologação Office, baseline de desempenho no host, política de hospedagem, CSP compatível com iframe/SSO, acessibilidade, integração de tratamento de erros e extração gradual de lógica legada. F1 não concluída. Não iniciar F2 nem publicar produção.
