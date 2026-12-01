# F2 — MAP-002: plano de transição (não implementado)
Data 01/12/2026. P0, 3.0.0-alpha.2. Dependência MAP-001/SUP-003; gate técnico em fixtures disponível (222 testes), aceite integral e homologação Office permanecem abertos. Esta preparação não autoriza iniciar implementação; solicitar autorização específica. Não iniciar F3.
## Objetivo
Converter descoberta em rascunho de vínculo explícito pergunta/campo → coluna de uma aba/tabela do workbook selecionado. Separar nome da pergunta, cabeçalho e ID estável do campo. Tipos sugeridos são editáveis; não alterar tipos/células do Excel. UI definitiva no Studio F3; eventual interface de teste somente local mediante autorização. Operadores não configuram vínculos no menu normal.
## Auditoria dos contratos existentes
packages/core/src/workbook.ts já declara FieldDefinition (id,label,type,required), ColumnMapping (fieldId,columnIndex,header), Destination (worksheetId,schemaSignature,columns), FormDefinition e Profile versionado com WorkbookScope. Falta representar explicitamente a tabela/intervalo e linha de cabeçalho, estado de rascunho/confirmado, diagnóstico de conflitos e proveniência da escolha. Não confundir ID do campo com índice de coluna ou texto da pergunta. Assinatura real e revalidação antes de escrita são MAP-003; não inventar assinatura válida. Compatibilidade datetime/duration inferidos versus FieldType atual requer decisão: não converter silenciosamente, sinalizar necessidade de tipo suportado/definição posterior. Não alterar contratos legados sem teste e documentação.
## Incremento proposto (somente após autorização)
1. Auditar contratos e modelar destino e rascunho tipado por workbook/aba/tabela/cabeçalho, coordenadas absolutas zero-based, sem persistência.
2. Receber candidatos MAP-001, permitir seleção explícita, inclusão/exclusão de colunas, rótulos de perguntas independentes, tipos suportados e obrigatoriedade; distinguir sugestão e confirmação. Não criar novos cabeçalhos, abas ou tabelas. 
3. Validar IDs únicos e não vazios, coluna existente e pertencente à região, destino e escopo corretos, vínculo explícito de cada campo destinado a registro. Política conservadora proposta: rejeitar duas perguntas graváveis na mesma coluna, cabeçalhos ausentes/ambíguos sem resolução explícita e tipos incompatíveis não reconhecidos; não remapear automaticamente por nome parecido. Não exigir mapeamento de toda coluna do Excel. Campos calculados, automáticos e listas externas ficam conforme STD/SUP futuros.
4. Preparar diagnóstico para renomeação, reordenação, exclusão, inserção e troca de workbook, sem aceitar índice antigo como prova de identidade. Para F2 inicial, detectar divergência e exigir revisão; assinatura e revalidação final MAP-003. IDs de campos permanecem estáveis ao editar rótulo/ordem. 
5. Testes cumulativos com fixtures e contratos tipados, sem Office real, gravação, persistência compartilhada ou publicação. Manter testes antigos e evidências CI; solicitar revisão antes de prosseguir MAP-003.
## Critérios de aceite propostos
- Destino único selecionado explicitamente; zero gravações, inclusive ao cancelar, alterar tipo ou confirmar rascunho.
- Pergunta pode ter texto diferente do cabeçalho; reordenar perguntas não muda vínculo; coluna não utilizada permanece intacta.
- Seleção válida de tabela e cabeçalho, coordenadas deslocadas, tipos/alternativas e zeros à esquerda preservados; confiança não confirma automaticamente.
- Rejeitar IDs duplicados, coluna duplicada, fora da região, destino inexistente ou escopo divergente; não criar cabeçalhos implicitamente.
- Renomeação/reordenação/exclusão/inserção e mudança de tabela/workbook detectadas com diagnóstico e revisão explícita; sem remapeamento silencioso.
- Formato desconhecido e tipos ainda não suportados exigem revisão; sem coerção de dados; falha tipada e mensagem simples.
- Testar ausência de porta de escrita, isolamento, cancelamento, determinismo e regressões 222 testes; nenhum dado real.
## Gates
MAP-001 visual parcial não encerra homologação; pendências reais permanecem vinculadas ao faseamento F1. MAP-002 pode ser desenvolvido isoladamente somente com autorização expressa do gate intermediário; não liberar produto real. MAP-003, REV-002/003, STD-005, F3 e publicação dependem de gates próprios. Sem Graph, arquivos externos, dependências novas, contratação, mudanças main, manifesto ou SSO. 
