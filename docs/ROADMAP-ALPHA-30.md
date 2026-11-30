# Registra Alpha 3.0 — proposta, não implementada

## Objetivo
Evoluir de um registrador específico de E-mail/SMS para uma plataforma configurável de formulários conectados a pastas de trabalho Excel, inspirada na identificação e seleção de planilhas do projeto Campanhas.

## Escopo proposto
1. Identificador de workbook, abas, tabelas, cabeçalhos e tipos. Detectar possíveis colunas automaticamente, mostrar confiança e alternativas; confirmar mapeamento manualmente. Prévia somente leitura, nunca criar/alterar dados sem confirmação.
2. Construtor visual: criar múltiplos formulários do zero ou por modelo; adicionar, remover, reordenar e nomear campos; texto, número, moeda, porcentagem, data/hora, sim/não, seleção única/múltipla. Campos padrão atuais são apenas modelo legado, não obrigatórios em outros perfis. Data/hora automática ou manual, operador SSO ou seleção manual, ID automático, valores padrão, campo calculado somente com regras seguras e sem injetar fórmulas arbitrárias. Regras de obrigatoriedade, dependência/visibilidade condicional, validação por tipo/faixa, listas oriundas de outra aba, prévia antes de salvar.
3. Perfil compartilhado versionado por workbook: formulário, esquema, colunas, destino, regras e modelos. Preferências pessoais independentes. Histórico de revisões, rascunho/publicação, permissões administrativas a definir com Microsoft 365; não confundir UI com autorização.
4. Histórico e indicadores dinâmicos: filtros e agrupamentos com base nos tipos definidos, soma/contagem/média, campos visíveis por usuário, duplicação segura, busca e exportação autorizada.
5. Segurança e robustez: detecção de mudanças de cabeçalho, mapeamento inválido bloqueia gravação, IDs estáveis, confirmação de destino, prevenção de fórmulas, isolamento de workbook, concorrência, registro de revisão e recuperação de configurações. Compatibilidade com o workbook atual, sem migração destrutiva.
6. Modelos reutilizáveis: E-mail/SMS, atividades, produtividade, controle de qualidade, atendimento, sem obrigar campos não utilizados. Importar/exportar apenas configuração sem dados de clientes, com revisão e versão.

## Fases sugeridas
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
