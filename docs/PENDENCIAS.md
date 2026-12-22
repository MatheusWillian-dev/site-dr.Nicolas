# Pendências

Situação em 22/12/2026. O que falta para terminar e publicar o site. Quando um item fechar, ele sai daqui; se virar decisão, entra em `docs/DECISOES.md`.

## 1. Roteiro

Toda fase só começa por ordem expressa do dono (`AGENTS.md`). Ela termina quando cumpre o critério de aceite do plano, com `npm run verify` verde.

| Fase                 | Objetivo                                                                       | Situação                                                      | Depende de                                                                                                                                                                                                                                |
| -------------------- | ------------------------------------------------------------------------------ | ------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 0. Planejamento      | Plano, auditoria e decisões                                                    | Feita                                                         | —                                                                                                                                                                                                                                         |
| 1. Repositório novo  | Base do zero: Astro, TypeScript, Tailwind, testes, CI                          | Feita (`main`), CI verde                                      | —                                                                                                                                                                                                                                         |
| 2. Regras para IA    | `AGENTS.md`, `CLAUDE.md`, documentos de `docs/`, `.claude/`                    | Feita (`main`), CI verde                                      | —                                                                                                                                                                                                                                         |
| 3. Fundação visual   | Tokens, fontes, favicon, teste dos pares de cor proibidos                      | Feita (`main`), CI verde                                      | Fase 2                                                                                                                                                                                                                                    |
| 4. Interatividade    | Menu, barra fixa, abertura do hero, efeito 3D (three.js ou CSS)                | Feita na branch `feat/fase-4-interatividade`, sem o efeito 3D | Fase 3; efeito 3D (seção 2)                                                                                                                                                                                                               |
| 5. Seções e conteúdo | Todas as seções do design, modo de publicação `SITE_RELEASE=1`                 | Não começou                                                   | Fase 4. Os textos que o Dr. não validou entram com `PENDENTE`. O `SITE_RELEASE=1` falha com o número provisório do WhatsApp (`numeroProvisorio`), com o aviso "Conteúdo em preparação." e sem o link da política de privacidade no rodapé |
| 6. Otimização        | Lighthouse no CI, CSP, cabeçalhos, `robots.txt`, WebKit                        | Não começou                                                   | Fase 5                                                                                                                                                                                                                                    |
| 7. Revisão final     | Aval do Dr., do CRO-SP e do advogado; teste em celular real                    | Não começou                                                   | Fase 6; seções 3 e 4                                                                                                                                                                                                                      |
| 8. Publicação        | Domínio, deploy na Cloudflare, sitemap, JSON-LD, `llms.txt`, tirar o `noindex` | Não começou                                                   | Fase 7; domínio (seção 2)                                                                                                                                                                                                                 |

## 2. Decisões do dono em aberto

- [ ] **Efeito 3D (fase 4):** qual efeito, em que seção e se usa three.js ou CSS 3D. Também pode sair do projeto.
- [ ] **Domínio (fase 8):** qual nome, e se fica no nome do Dr. ou com acesso dele.

## 3. Perguntas para o Dr. Nicolas

Enviadas no PDF de 14/12/2026. Nenhuma resposta registrada até agora.

- [ ] Validar o título do hero escolhido pelo dono (decisão 13). Não está no PDF
- [ ] Comprovante do CRO-SP e nome completo exatamente como no registro
- [ ] Especialidades inscritas no CRO-SP; o que é o certificado "ILAPEO"
- [ ] Ano de formatura e ano da inscrição no CRO-SP
- [ ] Cidade ou região de atendimento; onde atende sem consultório
- [ ] Urgência 24 horas: atende de fato e como funciona
- [ ] Convênios: atende algum, quais
- [ ] Duração média da avaliação
- [ ] Sessões e prazos de cada tratamento (lentes, implantes, próteses, clareamento)
- [ ] Número do WhatsApp. Até ele confirmar, o site usa um número provisório (`src/data/contato.ts`), que não pode ser publicado
- [ ] WhatsApp Business ou conta pessoal
- [ ] Orienta pacientes pelo WhatsApp ou só agenda (TCLE de teleorientação, Res. CFO-278/2025)
- [ ] Prazo de guarda das conversas, fotos e exames recebidos no WhatsApp
- [ ] Aprovação da bio e dos textos de tratamento
- [ ] Foto profissional para o site
- [ ] Autorizações escritas: nome, foto e CRO no site; conteúdo; domínio no nome dele ou com acesso dele
- [ ] Fotos de casos e depoimentos: se quer usar (exige TCLE e consulta ao CRO-SP)
- [ ] Consulta ao CRO-SP sobre antes e depois e depoimentos: se ele faz
- [ ] Advogado para revisar a política de privacidade
- [ ] Aviso perto do botão do WhatsApp pedindo para não enviar dado de saúde por escrito: se ele quer (`docs/COMPLIANCE.md` §7.2)

## 4. Validações externas que bloqueiam a publicação

Detalhes em `docs/COMPLIANCE.md` §8.

- [ ] CRO-SP: textos de identificação e "clínico geral"
- [ ] CRO-SP: antes e depois; depoimentos e nota do Google
- [ ] CRO-SP: pagamento e descontos depois da Res. CFO-271/2025
- [ ] Advogado: política de privacidade, pequeno porte e encarregado, base legal das conversas
- [ ] Dr.: plano escrito de resposta a incidentes

## 5. Itens técnicos para acompanhar

- [ ] Confirmar 2FA no GitHub e na Cloudflare
- [ ] `npm audit`: revisar a decisão 19 a cada atualização do Astro
- [ ] Conferir a Res. CD/ANPD 19/2024 antes de redigir a política de privacidade
- [ ] Acompanhar o novo Código de Ética (Decisão CFO-SEC-13/2026) e revisar `docs/COMPLIANCE.md` quando ele sair
- [ ] Conferir se o Claude Code aplica as regras `PowerShell(...)` de `.claude/settings.json`. As regras `Bash(...)` seguem a sintaxe documentada; as de PowerShell seguem o mesmo padrão, sem confirmação
