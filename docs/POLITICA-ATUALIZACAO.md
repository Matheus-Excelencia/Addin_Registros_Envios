# Política de atualização do suplemento

> **Atualização de situação — 27/11/2026:** este documento preserva o histórico da Alpha 2.0. O aceite funcional mais recente é o da [Alpha 2.1.5](ALPHA-215-HOMOLOGACAO-FINAL.md), com 31/31 itens declarados aprovados e 132/132 testes automatizados. SSO, fallback, segurança, interface e concorrência foram aprovados no escopo declarado. Registros antigos de pendência abaixo são históricos; não equivalem ao estado atual. Aprovação documental corporativa e autorização de distribuição/reabertura foram concedidas pelo responsável; arquivamento confirmado. O histórico abaixo permanece preservado. Riscos residuais e procedimentos de segurança continuam aplicáveis.


Manifesto de produção preparado: 2.0.0.0 (Alpha 2.0). Este número representa o contrato do manifesto, não a versão de cada atualização web. A publicação da Alpha 2.0 continua sujeita a autorização.

## Contrato estável
- ID do suplemento: 8f4a2e7d-5c71-4b1a-9f36-3b8f0c7d2146.
- Origem HTTPS: https://addin-registros-envios.vercel.app.
- Entradas: /taskpane.html e /commands.html. Não apontar para URLs temporárias de deploy ou para a demo.
- Ícones: /assets/icon-16.png, /assets/icon-32.png, /assets/icon-80.png.
- Preservar ReadWriteDocument, identidade do aplicativo Microsoft, escopos SSO e requisitos Office até revisão explícita.

## Releases web
1. Desenvolver e testar em branch; validar CI, segurança e homologação.
2. Após aprovação, publicar a versão no domínio permanente. Não alterar o manifesto apenas para acompanhar a versão do produto.
3. O Excel carrega os recursos web atualizados; reabrir o painel/atualizar Excel Web pode ser necessário. Não interromper sessões em uso ou forçar recarregamento durante gravações.
4. Validar produção e manter possibilidade de rollback do deploy. Ícones podem ficar no cache do Office.

## Alterações no XML
Incrementar a versão do manifesto e distribuir o XML atualizado quando houver mudança no contrato, como rótulos de comandos, permissões, escopos, requisitos ou endereços. A implantação centralizada pode exigir consentimento administrativo. Não prometer atualização automática do próprio XML instalado manualmente. Não modificar ID ou Resource SSO sem planejamento de migração.

## Homologação
O domínio permanente ainda aponta para a produção atual até publicação autorizada. Um ambiente de teste real exige origem HTTPS e configuração Microsoft próprias; a demo não valida SSO.

Referência: https://learn.microsoft.com/office/dev/add-ins/publish/maintain-breaking-changes

## Estrutura e distribuição
O código web está em `public/`; a Vercel publica seu conteúdo na raiz do domínio, sem alterar URLs existentes. O download oficial aponta para https://addin-registros-envios.vercel.app/manifest.xml, servido sem cache após publicação autorizada. Testes e documentos ficam fora da pasta publicada. Validar preview e produção separadamente; não confundir o XML da branch com o publicado.

## Nomenclatura aprovada
Suplemento: Registra. Guia Início, grupo Excelência, botão Novo registro. O workbook `Registros de Envios.xlsx`, os identificadores do Office, as URLs públicas e a configuração SSO permanecem inalterados. A versão 2.0.0.0 do XML continua reservada para a primeira publicação da Alpha 2.0.


## Autorização do responsável — 27/11/2026

O responsável técnico confirmou sua autorização para concluir as pendências, incluindo aprovação documental do DOC-REG-008 e MAN-REG-002 e distribuição/reabertura operacional (REL-001). Aceite funcional de 31/31 itens e baseline de 132/132 testes preservados. Os documentos corporativos DOC-REG-008, MAN-REG-002 e REL-REG-001 foram emitidos em Word e PDF e seu arquivamento na pasta oficial do SharePoint foi confirmado pelo responsável na conversa; registro de encerramento em 30/11/2026. Não houve inspeção independente dos arquivos no SharePoint. Não alterar manifesto, SSO, versão, código funcional ou escopo da Alpha 3.0. Em cada atualização futura, revisar README, documentação técnica, manual de instalação/uso, versões Word e necessidade de republicação no SharePoint, preservando histórico e evidências.
