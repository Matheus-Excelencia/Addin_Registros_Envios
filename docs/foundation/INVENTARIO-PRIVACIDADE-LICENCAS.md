# Inventário preliminar LEG-008/009/010/012
Estado: rascunho técnico, sem aprovação jurídica; não implementar componentes LEG. Base: inspeção estática de Email, SMS, Resumo, PersonalPrefs, RegistroSecurity (baseline), Feedback, portal, artigo, manifesto, brand e demo; não captura tráfego real.
| Dados | Finalidade / destino | Acesso / retenção preliminar |
|---|---|---|
| Identidade Microsoft, claims/token | identificar operador; Office/Entra, memória do painel | não persistir token; verificar consentimento, escopos e logs do fornecedor |
| Identificação manual, registros Email/SMS, empresa, supervisor, texto e respostas | registrar atividade; workbook Excel/SharePoint | permissões Microsoft; pode conter dados pessoais de clientes e funcionários; retenção conforme política da empresa, não excluir unilateralmente |
| Identificadores derivados de conta/workbook, preferências | personalização; localStorage por escopo ou sessionStorage/memória | pseudonimização, não anonimização; duração do armazenamento local ainda a aprovar, limpar em dispositivo compartilhado conforme política |
| Tema visual | preferência de interface; localStorage registros.theme | global por origem; sem identidade explícita; duração indeterminada até limpeza |
| Duplicação | transportar registro temporário; sessionStorage | TTL lógico de 120s, consumo único; verificar limpeza de expirado, não confundir TTL com exclusão física |
| Demo | dados fictícios; sessionStorage demoWorkbookV1 | sessão/reset; não inserir dados reais |
| Logs e hospedagem | operação/segurança; possíveis IP, navegador, requisições | retenção, localização, acesso e terceiros não verificados |
| Aceites, rascunhos, exportações | futuros, não implementados | definir finalidade, acesso, prazo e descarte antes de implementar |
| Backups | recuperação operacional | responsabilidade e política corporativa a confirmar; nenhuma exclusão automática |
## Origens identificadas
appsforoffice.microsoft.com (Office.js nos HTML), addin-registros-envios.vercel.app (manifesto e download), go.microsoft.com (referências manifesto), github.com e www.excelenciagrupo.com.br (links), commons.wikimedia.org, creativecommons.org e doi.org (referências artigo); schemas.microsoft.com e www.w3.org em namespaces não comprovam chamadas de rede. Distinguir navegação voluntária de carregamento de recurso. Entra, Office host e SharePoint efetivos dependem do tenant; confirmar via tráfego autorizado com fixtures e sem exportar tokens. CSP por rota e report-only condicionadas a inventário completo; não aplicar headers nesta etapa.
## Licenças
LICENSE: aviso corporativo restrito, não open source. TypeScript 5.8.3 Apache-2.0 conforme lockfile e CI 46478889753, dev-only sem transitivas; preservar avisos quando redistribuído. Office.js/Microsoft 365, GitHub Actions e Vercel: termos dos fornecedores, não inferir licença de redistribuição. Marca corporativa, ícones locais, imagens e conteúdo do artigo (referências Creative Commons identificadas): verificar autoria, licença exata, atribuição e permissão por recurso antes de release. Não declarar inventário completo de ativos ou certificação.
## LGPD e retenção
Controlador/operador, autorização empresarial, base legal por finalidade, canal de direitos, contratos, transferências internacionais e prazos ainda pendentes. Revisão competente exigida. Não presumir consentimento do empregado nem isenção por uso restrito. Sem analytics identificado nesta amostra, mas não afirmar ausência de cookies sem inspeção de rede/storage. Não criar banner, aceites, textos definitivos ou banco agora. T10 planejado. Revisar após cada fase.
