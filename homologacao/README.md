# Registra — ambiente de homologação Alpha 2.0

- Preview Vercel (alias de branch): https://addin-registros-envios-git-feat-alpha-20-acme-vs-coyote.vercel.app/
- Demo fictícia: https://addin-registros-envios-git-feat-alpha-20-acme-vs-coyote.vercel.app/demo/index.html
- Manifesto separado: [manifest-homologacao.xml](manifest-homologacao.xml).
- Identificador Office exclusivo: c5a78e19-6792-4e98-9c25-c67eb6e7db21. Grupo Excelência - Teste; botão Novo registro (teste).

## Instalação controlada
1. Acesse o preview com sua conta autorizada Vercel. A proteção de deploy permanece ativa; confirme que o Excel Web consegue carregar iframe e ícones. A autenticação no navegador não garante acesso no iframe. Não insira tokens de bypass em XML, URLs ou código.
2. Use uma cópia de teste do workbook com abas Email, SMS e Config, somente dados fictícios, nunca a planilha operacional. Baixe o XML desta pasta no GitHub e carregue em Início > Suplementos > Carregar meu suplemento (se permitido pelo Microsoft 365).
3. Abra Excelência - Teste > Novo registro (teste). O aviso HOMOLOGAÇÃO e identificação manual devem aparecer. A versão de teste não pede token Microsoft SSO; não valida autenticação de produção.
4. Execute [roteiro de homologação](../docs/ALPHA-20-HOMOLOGACAO.md) e registre commit, navegador, resultado e evidência. Não testar em dados reais. Remova apenas a instalação de teste ao finalizar.

## SSO e proteção
O WebApplicationInfo de produção não pode ser reutilizado com o domínio de preview. O teste exige app Entra separado, Resource e consentimento configurados pelo responsável autorizado para validar SSO real em outra origem. Nesta fase não há credenciais fictícias nem alteração no app de produção. Não desativar Deployment Protection globalmente. Se o Office não carregar o preview protegido, avaliar acesso restrito específico com administrador; não promover o preview para produção.

O manifesto de homologação fica fora de public/ para não ser publicado no site oficial. O alias acompanha a branch; para evidência de teste use o SHA do deploy registrado. A URL de produção e o manifesto oficial permanecem os mesmos.

## Resultado relatado
26/11/2026: Excel recusou carregar o suplemento apontado ao preview. Homologação isolada suspensa por decisão do usuário; causa provável proteção/iframe, não comprovada. Não remover proteção nem reutilizar SSO de produção. Alternativa condicionada: [publicação controlada](../docs/PLANO-PUBLICACAO-ALPHA-20.md).

## Revisão da ordem aprovada — 16/12/2026
Responsável dispensou encerramento simulado prévio MAP-003: auditoria 311/311 (CI 49825248857) e 18/18 visual inicial mantidos; seis critérios de reteste serão incorporados à homologação real, não considerados aprovados. Ordem vigente: preparar INFRA-HML → gate conformidade Hobby → implantação autorizada → Excel Web real MAP-001/002/003, incluindo reteste → aceite técnico/funcional MAP-003 → autorização REV-002. Substitui ordem anterior, sem dispensar testes, autorização, identidade real ou SSO. develop preparada a partir de 2bd54ef; build inicial de prova de host estático, somente Office.onReady e requirement sets, sem Excel.run/células, sem adaptação de identidade fictícia para Office. Manifesto template independente ReadDocument, sem SSO, host exigido por REGISTRA_HML_HOST; não instalável até build com domínio confirmado. Build allowlist hml-dist, sem copiar public integral, API, writer, demo, jogos ou credenciais; portal oficial não substituído. vercel.json exclusivo develop desativa Git deployments (git.deploymentEnabled=false), build falha sem host explícito; CI inclui develop. Não publicar nem criar projeto; antes de habilitar deploy revisar isolamento, gate Hobby, domínio e configuração independente. Integração completa F2, identidade confiável, segurança de host, compatibilidade XML/Office real e SSO permanecem pendentes. Fliperama/Retrô e agenda preservados no escopo; não integrar ou remover da produção. Main e foundation não alteradas nesta preparação.

### Ajuste de separação de configuração HML
CI inicial 49845700030: 311/313, dois testes legados falharam por mudança de outputDirectory e ausência de redirects de produção em vercel.json. Preservados todos os testes legados sem alteração: vercel.json volta à configuração pública original com git.deploymentEnabled=false nesta branch. Configuração HML separada em homologacao/vercel-hml.json (referência, não descoberta automática pelo Vercel). Antes de qualquer publicação autorizada, configurar explicitamente buildCommand node scripts/build-hml.cjs e outputDirectory hml-dist e headers HML no projeto/artefato isolado; não presumir que overrides do painel prevalecem sobre vercel.json. Preferir artefato estático pré-construído isolado com configuração própria, sem pasta api/ nem código legado. Não habilitar Git deployment até comprovar seleção de configuração correta; não publicar a raiz do repo com configuração legada. CI deve validar correção. Nenhum deploy solicitado.
