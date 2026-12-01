# F1 — registro de evidências e aceite funcional simulado
Data: 01/12/2026. Versão de desenvolvimento 3.0.0-alpha.1. Branch feat/registra-3-foundation. Registro documental autorizado pelo responsável.
## Evidência operacional
Responsável relatou instalação Git 2.56.1.windows.1, Node portátil 22.23.5 após instalador exigir administrador, clone da branch em pasta do usuário e execução de scripts/serve-demo.cjs com sucesso (127.0.0.1:4173). Não foram alteradas políticas de segurança nem solicitada elevação adicional. Imagem fornecida no chat mostra planilha simulada, dados fictícios, tela Bem-vindo, Demo e rótulo legado Alpha 2.1.5. Responsável declarou que a entrada permanece igual e todas as funções funcionam; confirmou aceite funcional geral da demo. Não anexar imagem, caminhos pessoais, credenciais ou dados identificáveis ao GitHub. SHA do clone não foi informado por git rev-parse HEAD; branch confirmada pelo responsável. Último commit funcional conhecido aa3b00f0634271ccaf36c7e0debcfaf4c81c4ea4; SHA documental 7c7bb418ff64b88634cdd94171dcf8dfa85193f5 acrescenta SUP-021..023 sem código.
## Evidência automatizada
CI 46632356743, SHA 7c7bb418ff64b88634cdd94171dcf8dfa85193f5: 163/163 aprovados, 0 falhas/ignorados/cancelados, npm audit zero vulnerabilidades conhecidas no momento, TypeScript Apache-2.0. Link https://github.com/Matheus-Excelencia/Addin_Registros_Envios/actions/runs/46632356743. Benchmark local safeCell, quatro campos, 5 aquecimentos/30 amostras, Node 22.23.5: 1k p50 0.040660 ms / p95 0.413245 ms; 10k 0.459453 / 0.514926; 50k 2.179013 / 2.411267. Não medir desempenho Office por inferência.
## Estado dos gates
| Gate | Estado | Evidência ou bloqueio |
|---|---|---|
| Fundação automatizada e demo HTTP | Aprovado na baseline | CI 163 testes e servidor iniciado |
| Demo funcional geral | Aceite declarado | Screenshot e confirmação do responsável; sem resultados individuais |
| M01–M18 | Não homologados individualmente | M06/07/08/10/13/14/15 elegíveis a evidência parcial em demo, não presumir execução específica; demais exigem ambiente e condições apropriadas |
| Office Web isolado e SSO | Bloqueado por ambiente ainda não definido | Confirmar política sideload, origem HTTPS confiável e autorização para identidade teste; preservar manifesto e SSO produção |
| Preferências e acessibilidade reais | Pendente | Duas contas/workbooks, fallback e storage, teclado/leitor/contraste; registrar evidência por caso |
| Desempenho e headers Office | Pendente | Medir no host real e testar por origem, sem impor CSP de demo |
| STD-005 | Pendente | Autoridade administrativa real; avaliar ACL independente com responsável TI, sem assumir Graph ou backend aprovado |
| INFRA-002 | Pendente | Termos e autorização empresarial, limites gratuitos, origem e rollback; sem contratar |
| LEG | Planejamento/inventário preliminar | Não implementar componentes agora |
| SUP-021..023 | Planejados F4 | Não antecipar |
## Próxima decisão operacional
Responsável sem acesso administrador local declarado. Confirmar primeiro se o Excel Web disponibiliza instalação de suplemento personalizado e se a política corporativa autoriza teste com arquivo fictício. Apenas verificar menus, não instalar XML, alterar tenant, usar arquivo operacional ou contornar controles. Se indisponível, consultar TI responsável sobre sideload autorizado, origem HTTPS de teste e possibilidade de identidade Entra separada; nenhuma solicitação enviada automaticamente. Teste em PC pessoal só com código/dados cuja utilização fora da empresa esteja autorizada. Não copiar dados reais. Sem permissão, manter bloqueio e apresentar decisão formal de faseamento ou ambiente alternativo; não declarar F1 encerrada nem iniciar F2 sem aprovação expressa. 
Main de referência fafab123404933c39831f8ca841a0d47fe0d2667. Alteração exclusivamente documental, sem publicação, contratação ou mudança de manifesto/SSO.

## Decisão de continuidade aprovada — 01/12/2026
Preservar SSO e fallback operacional; edição Studio somente Backoffice autenticado Microsoft; manter Vercel condicionada à conformidade antes de publicação. Ver [preparação do encerramento](F1-ENCERRAMENTO-TECNICO.md) para faseamento vigente. Não converter pendências em testes aprovados; não iniciar F2 sem autorização.
