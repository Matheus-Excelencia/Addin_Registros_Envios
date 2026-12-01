# F0 — Fundação Registra 3.0
Data de registro: 30/11/2026. Estado: F0 aprovada; F1 encerrada tecnicamente por aceite explícito em 01/12/2026; F2 autorizada, MAP-001 em fixtures com homologação visual parcial; transição MAP-002 preparada, aguardando autorização. Validações reais, STD-005 e INFRA-002 abertas conforme faseamento. Grupo LEG aprovado somente para planejamento.
Baseline funcional Alpha 2.1.5: ba1b10c3530e18ad36e5a5da5f534569472308d0. Base documental desta branch: fafab123404933c39831f8ca841a0d47fe0d2667. Main e produção não serão alteradas nesta fase. Aceite histórico: 132 testes automatizados e 31 manuais declarados pelo responsável; não são novos resultados desta etapa.

## Índice
- [Inventário e limpeza](INVENTARIO.md)
- [Arquitetura e decisões ADR](ARQUITETURA-ADR.md)
- [Bibliotecas e critérios de seleção](BIBLIOTECAS.md)
- [Desempenho, testes e compatibilidade](VALIDACAO.md)
- [Hospedagem, branches e publicação](INFRAESTRUTURA.md)
- [Privacidade, conformidade e governança (LEG-001 a LEG-012)](PRIVACIDADE-CONFORMIDADE.md)
- [Execução F1](F1-EXECUCAO.md)
- [Incremento F1 — extração e interface](F1-INCREMENTO-03.md)
- [Avaliação de cabeçalhos](SEGURANCA-HEADERS.md)
- [Incremento F1 — robustez](F1-INCREMENTO-04.md)
- [Inventário preliminar LEG](INVENTARIO-PRIVACIDADE-LICENCAS.md)
- [Revisão e gates F1](F1-REVISAO-GATES.md)
- [Consolidação F1](F1-INCREMENTO-06.md)
- [Roteiro de homologação manual](F1-HOMOLOGACAO-MANUAL.md)
- [Ambiente local de homologação](F1-HOMOLOGACAO-LOCAL.md)
- [Auditoria final e gates](F1-AUDITORIA-FINAL.md)
- [Registro de evidências e decisão de encerramento F1](F1-EVIDENCIAS-ACEITE.md)
- [Preparação do encerramento técnico F1](F1-ENCERRAMENTO-TECNICO.md)
- [F2 — arquitetura e incremento MAP-001](../motor-planilhas/F2-MAP-001.md)
- [F2 — plano de transição MAP-002](../motor-planilhas/F2-MAP-002-PLANO.md)
- [Roadmap aprovado](../ROADMAP-ALPHA-30.md)

## Gate F0 → F1
Revisar os ADRs, metas e escopo; aceitar explicitamente a fundação antes de instalar dependências ou alterar código. Confirmar em F1 a viabilidade de autorização administrativa real do Studio dentro do suplemento, ambiente de teste Office isolado e hospedagem compatível de custo zero. Não presumir consentimento Entra, disponibilidade de domínio ou privilégios administrativos. Se um gate não puder ser cumprido, bloquear a entrega afetada e propor alternativas. Não migrar produção automaticamente.
Backlog pós-3.0.0: lembrar expressamente ao responsável sobre Studio administrativo no portal, Graph/arquivos externos, banco independente, IA e automações externas. Nenhum deles autorizado agora.
