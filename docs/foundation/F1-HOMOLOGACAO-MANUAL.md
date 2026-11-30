# F1 — roteiro de homologação manual (planejado, não executado)
Pré-condição: ambiente autorizado e isolado, cópia fictícia do workbook com abas Email, SMS, Config; backup de teste; nunca usar manifesto ou origem de produção para validar a branch. Registrar SHA, navegador, data, conta de teste pseudonimizada, resultado e evidência sem tokens/PII. Se instalação bloqueada, parar e registrar.
| ID | Ação | Resultado esperado |
|---|---|---|
| M01 | Abrir add-in em Edge e Chrome Excel Web | Menu e navegação carregam; sem erro de host |
| M02 | Verificar SSO com conta de teste autorizada e negar identificação em cenário separado | Identificação correta ou fallback manual; sem novo consentimento não autorizado |
| M03 | Abrir dois workbooks fictícios, alterar visualização e ordem em A | B não herda A; recarregar A restaura escolhas |
| M04 | Usar duas contas autorizadas no mesmo navegador em sessões separadas | Nenhuma preferência de outra conta; reabrir painel ao trocar |
| M05 | Bloquear armazenamento em perfil de teste | Interface permanece utilizável; preferências apenas memória; sem prometer persistência |
| M06 | E-mail e SMS: campos vazios, quantidade zero/fracionada, endereço inválido | Erro local e foco; nenhuma gravação |
| M07 | Perguntas personalizadas: moeda, zero, data, hora, inválidos | Tipagem correta, foco e mensagem específica; nenhum dado inválido |
| M08 | Gravar registros fictícios válidos, conferir ID e destino | Uma linha correta por ação; não enviar mensagens reais |
| M09 | Simular falha de conexão em workbook descartável | Mensagem controlada; conferir histórico/ID antes de repetir |
| M10 | Config: criar valor duplicado, pergunta duplicada, coluna reservada | Mensagem útil; nenhuma duplicação |
| M11 | Config: aba inexistente/cabeçalho inválido, falha de conexão | Mensagem fixa sem URL/token/stack; não repetir gravação às cegas |
| M12 | Histórico e duplicação entre arquivos e após expiração | Bloquear escopo incorreto; consumo único |
| M13 | Resumo cards/lista/gráfico, valor e volume | Preferências restauradas e cálculos conferidos com fixture |
| M14 | Teclado Tab/Shift+Tab, foco, leitor de tela, contraste claro/escuro, movimento reduzido | Controles identificáveis, foco visível, erros anunciados |
| M15 | Demo reset, navegação e dados fictícios | Sem acesso a workbook real nem SSO real |
| M16 | Medir abertura, gravação, busca e resumo com 1k/10k/50k conforme VALIDACAO | Reportar p50/p95 e ambiente; não confundir com safeCell |
| M17 | Avaliar headers em origem de teste aprovada | MIME correto, XML baixável, Office iframe, SSO e diálogos preservados |
| M18 | Confirmar rollback e separar instalação de teste da produção | Remover somente teste; produção permanece utilizável |
## Ambiente gratuito
Opção A: demo estática local/preview existente, sem acesso Office real; útil para UI, não homologa SSO. Opção B: servidor local HTTPS com certificado confiável e sideload conforme política Microsoft; depende de máquina e acesso, não assume permissão. Opção C: preview separado gratuito aprovado (Netlify candidata), com manifesto exclusivo e eventual app Entra de teste autorizado; não reutilizar identidade/Resource de produção. Preview protegido anterior falhou no Excel. Não desabilitar proteção nem criar conta/manifesto/credencial agora. Referência para conferir procedimento: https://learn.microsoft.com/en-us/office/dev/add-ins/testing/sideload-office-add-ins-for-testing . Sem alteração de infraestrutura. INFRA-002 e autorização STD-005 continuam abertos.
