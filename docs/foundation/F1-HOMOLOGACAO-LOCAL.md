# F1 — ambiente local gratuito, simulado e isolado
Estado: preparado nesta branch; execução no computador do responsável ainda pendente. Não é Excel real, nem prova de SSO. Servidor Node sem dependências adicionais, escuta apenas 127.0.0.1:4173, serve HTML somente de demo e recursos locais; bloqueia manifesto e páginas reais. CSP específica da demo permite scripts/estilos inline legados, restringe conexões e frames à origem local; não reutilizar no Office real. Não publicar este servidor na internet. Dados somente fictícios. 
## Windows PowerShell
1. Abra PowerShell. Execute `git --version` e `node --version`. Node 22 é baseline CI; Node 24 pode executar demo, não é homologação oficial do CI.
2. Execute `New-Item -ItemType Directory -Force C:\Projetos | Out-Null`, depois `Set-Location C:\Projetos`.
3. Clone em diretório separado: `git clone --branch feat/registra-3-foundation --single-branch https://github.com/Matheus-Excelencia/Addin_Registros_Envios.git Registra-F1-HML`. Se pedir login, use acesso GitHub corporativo autorizado; não envie credenciais pelo chat. Se pasta já existir, não sobrescrever: escolher outro nome ou verificar status e branch.
4. `Set-Location .\Registra-F1-HML`; `git branch --show-current`; `git rev-parse HEAD`. Confirmar branch de fundação.
5. `node scripts/serve-demo.cjs`. Sem npm install para demo. Abrir http://127.0.0.1:4173/demo/ no Edge/Chrome; não usar URL de produção.
6. Testar M06/M07/M08/M10/M13/M14/M15 do roteiro, limitados à simulação; usar Empresa Teste e dados fictícios. Reiniciar demo para limpar registros/preferências da sessão. Ctrl+C no PowerShell para encerrar. Se porta ocupada, parar e reportar; não matar processos desconhecidos.
7. Opcional testes locais: `npm.cmd ci --ignore-scripts --no-audit --no-fund`, `npm.cmd run typecheck`, `npm.cmd run build:foundation`, `node --test tests/*.test.cjs`, `node scripts/benchmark-foundation.cjs`. npm requer rede e política corporativa; não executar como administrador nem alterar política PowerShell.
## Excel real — gate não atendido
Ambiente local demo não instala suplemento. Para Office real, definir origem HTTPS confiável e manifesto exclusivo de teste (ID diferente) com autorização Microsoft 365, sem reutilizar Resource/SSO de produção; decidir se teste inicial pode usar fallback sem SSO, e se administrador pode provisionar identidade de teste. Não gerar/instalar manifesto agora. Não desativar proteção de preview. Confirmar com responsável acesso a workbook descartável e sideload autorizado. Netlify/alternativa gratuita ainda condicionada a termos e autorização. Sem contas novas.
## Evidência
Enviar SHA, navegador e resultados por ID Mxx, sem capturas contendo dados reais/tokens. Marcar PASS/FAIL/BLOQUEADO/NÃO EXECUTADO. Simulação não equivale a homologação Office.
