# F2 — MAP-003 / SUP-019: plano, não implementado
Data 03/12/2026. P0. Depende de MAP-002 e MAP-001. Gate intermediário proposto exclusivamente em fixtures, sujeito a autorização explícita e aceite técnico MAP-002. Office real não homologado.
## Objetivo
Representar esquema versionado do destino e diagnosticar divergência antes de futura gravação. Separar identidade do workbook/aba/tabela, coordenadas absolutas, cabeçalho normalizado e original, campos/vínculos, tipos e formatos relevantes. Não tratar índice, nome ou hash como prova de identidade/autorização. Definir representação canônica determinística e versão, avaliar algoritmo de assinatura e colisões; não assinar conteúdo dos registros ou dados pessoais. Não implementar escrita.
## Incrementos propostos
1. Revisar Destination e Profile legados e contratos MAP-002; definir snapshot tipado e representação canônica, limites e comparação determinística em fixtures.
2. Detectar renomeação, reordenação, inserção/exclusão, mudança de tabela/escopo/formato e versão; distinguir crescimento normal de linhas; falhar fechado em ambiguidade, truncamento que impeça comprovação e metadados inconsistentes.
3. Diagnóstico de reparo explícito, sem remapeamento automático; revalidar origem e destino antes de aceitar novo vínculo. Integrar somente demo local mediante autorização.
4. Preparar contrato de revalidação para REV-002, sem writer nem garantia transacional; Office real, identidade/binding e concorrência em ambiente autorizado posterior.
## Aceite proposto
Determinismo, versão incompatível rejeitada, escopo divergente bloqueado, duplicidade/ausência de cabeçalho detectada, alteração de tipo/estrutura exige revisão, crescimento normal não invalida por si só, limites de leitura e ausência de dados de registros na assinatura, nenhuma escrita, regressões cumulativas. Testar falhas de leitura e mudanças entre snapshots; não prometer detectar substituições estruturalmente idênticas sem identidade estável. Não usar hash como controle de acesso. Preservar main, Alpha 2.1.5, manifesto, SSO; sem publicação, F3/F4, serviços ou dados reais.
