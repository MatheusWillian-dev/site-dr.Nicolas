# Pendências

Situação em 22/12/2026. O que falta para terminar e publicar o site. Quando um item fechar, ele sai daqui; se virar decisão, entra em `docs/DECISOES.md`.

## 1. Roteiro

Toda fase só começa por ordem expressa do dono (`AGENTS.md`). Ela termina quando cumpre o critério de aceite do plano, com `npm run verify` verde.

| Fase                 | Objetivo                                                                       | Situação                                                                | Depende de                                                                                                                  |
| -------------------- | ------------------------------------------------------------------------------ | ----------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| 0. Planejamento      | Plano, auditoria e decisões                                                    | Feita                                                                   | —                                                                                                                           |
| 1. Repositório novo  | Base do zero: Astro, TypeScript, Tailwind, testes, CI                          | Feita (`main`), CI verde                                                | —                                                                                                                           |
| 2. Regras para IA    | `AGENTS.md`, `CLAUDE.md`, documentos de `docs/`, `.claude/`                    | Feita (`main`), CI verde                                                | —                                                                                                                           |
| 3. Fundação visual   | Tokens, fontes, favicon, teste dos pares de cor proibidos                      | Feita (`main`), CI verde                                                | Fase 2                                                                                                                      |
| 4. Interatividade    | Menu, barra fixa, abertura do hero, efeito 3D (three.js ou CSS)                | Feita (`main`), CI verde, sem o efeito 3D                               | Fase 3; efeito 3D (seção 2)                                                                                                 |
| 5. Seções e conteúdo | Todas as seções do design, modo de publicação `SITE_RELEASE=1`                 | Feita (`main`), CI verde                                                | Fase 4. Os textos que o Dr. não validou estão com `PENDENTE`; o `SITE_RELEASE=1` barra a publicação enquanto eles existirem |
| 6. Otimização        | Lighthouse no CI, CSP, cabeçalhos, `robots.txt`, WebKit                        | Feita na branch `feat/fase-6-otimizacao`, à espera da aprovação do dono | Fase 5                                                                                                                      |
| 7. Revisão final     | Aval do Dr., do CRO-SP e do advogado; teste em celular real                    | Não começou                                                             | Fase 6; seções 3 e 4                                                                                                        |
| 8. Publicação        | Domínio, deploy na Cloudflare, sitemap, JSON-LD, `llms.txt`, tirar o `noindex` | Não começou                                                             | Fase 7; domínio (seção 2)                                                                                                   |

## 2. Decisões do dono em aberto

- [ ] **Efeito 3D (fase 4):** qual efeito, em que seção e se usa three.js ou CSS 3D. Também pode sair do projeto.
- [ ] **Domínio (fase 8):** qual nome, e se fica no nome do Dr. ou com acesso dele.
- [ ] **Botão do WhatsApp na primeira tela (PROPOSTA da IA):** o design foi aprovado em 360 × 800 px, onde o botão aparece inteiro. Com as barras do navegador, a tela é mais baixa e corta o botão: no iPhone 15 aparecem 30 dos 56 px dele. A proposta é diminuir o selo do hero só em telas baixas.
- [ ] **Vigilância do repositório (PROPOSTA da IA):** o plano pede Dependabot, gitleaks e `npm audit` no CI. A proposta é ligar o Dependabot, que avisa quando surge falha numa dependência, e pôr o gitleaks no CI, que procura segredo em cada envio. O `npm audit` ficaria fora, porque falharia sempre, pelas falhas aceitas na decisão 19.

## 3. Perguntas para o Dr. Nicolas

Enviadas no PDF de 14/12/2026. Nenhuma resposta registrada até agora.

- [ ] Validar o título do hero escolhido pelo dono (decisão 13). Não está no PDF
- [ ] Comprovante do CRO-SP e nome completo exatamente como no registro
- [ ] Especialidades inscritas no CRO-SP; o que é o certificado "ILAPEO"
- [ ] Ano de formatura e ano da inscrição no CRO-SP. Até ele confirmar, a seção Sobre não diz há quanto tempo ele atende
- [ ] Cidade ou região de atendimento; onde atende sem consultório
- [ ] Urgência 24 horas: atende de fato e como funciona. Até ele confirmar, o site não fala em urgência
- [ ] Convênios: atende algum, quais. A pergunta do design sobre convênio ficou fora das Dúvidas
- [ ] Duração média da avaliação. A pergunta do design sobre duração ficou fora das Dúvidas
- [ ] Sessões e prazos de cada tratamento (lentes, implantes, próteses, clareamento)
- [ ] Número do WhatsApp. Até ele confirmar, o site usa um número provisório (`src/data/contato.ts`), que não pode ser publicado
- [ ] WhatsApp Business ou conta pessoal
- [ ] Orienta pacientes pelo WhatsApp ou só agenda (TCLE de teleorientação, Res. CFO-278/2025)
- [ ] Prazo de guarda das conversas, fotos e exames recebidos no WhatsApp. A política de privacidade tem o campo `[PRAZO DE GUARDA]` à espera dessa resposta
- [ ] Aprovação da bio (inclusive "acompanha pessoalmente cada etapa"), dos textos de tratamento, das etapas da primeira consulta e das respostas das Dúvidas. Não estão no PDF
- [ ] Riscos de cada tratamento: conferir a lista, que a IA completou na revisão de conformidade de 22/12/2026. Ele também decide se entram: nos implantes, seio da face, dente vizinho, remédios para osteoporose, radioterapia na cabeça ou no pescoço e paciente em crescimento; no clareamento, uso do gel além do orientado e intervalo antes da resina. Não está no PDF
- [ ] Termo de consentimento: se ele entrega por escrito em todo tratamento, com os riscos e a durabilidade. O site diz que sim. Não está no PDF
- [ ] Quem responde o WhatsApp: ele mesmo ou outra pessoa. Até ele dizer, o site não promete que a resposta é dele. Se for outra pessoa, a política precisa dizer que ela lê as mensagens, e "Fale com o Dr. Nicolas" é revisto. Não está no PDF
- [ ] Dados ou fotos de pacientes que vão para fora: laboratório de prótese, clínica de radiologia, Instagram. A política de privacidade precisa citar. Não está no PDF
- [ ] Horários de atendimento. O site mostra os do design (segunda a sexta, 8h às 17h; sábado, 8h às 12h; domingo, com hora marcada), com `PENDENTE`. Falta dizer se são de atendimento ou de resposta no WhatsApp, e se nos outros dias também precisa marcar hora: "com hora marcada" só no domingo sugere que não. Conforme a resposta, o título "Horários de atendimento", hoje só para leitor de tela, passa a aparecer. Não está no PDF
- [ ] Autorizar o link para o Instagram @gonfiantinick no site. O dono decidiu manter (decisão 20). Não está no PDF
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
- [ ] Advogado: política de privacidade (redigida na fase 5), pequeno porte e encarregado
- [ ] Advogado, na mesma política: países e mecanismo da transferência internacional (campo `[MECANISMO E PAÍSES]`); base legal do dado de saúde numa conversa que não vira atendimento; responsabilidade da Cloudflare e da Meta (LGPD, art. 9º, VI); dados de pacientes menores de idade (art. 14); texto dos prazos de resposta ao titular
- [ ] Dr.: plano escrito de resposta a incidentes

## 5. Itens técnicos para acompanhar

- [ ] Confirmar 2FA no GitHub e na Cloudflare
- [ ] Fase 8, na Cloudflare: conferir por quanto tempo ela guarda os registros de acesso (campo `[PRAZO DOS REGISTROS DE ACESSO]` da política) e se ela põe cookie ou script nas páginas (Web Analytics automático, Rocket Loader, Bot Fight Mode)
- [ ] `npm audit`: revisar a decisão 19 a cada atualização do Astro
- [ ] Acompanhar o novo Código de Ética (Decisão CFO-SEC-13/2026) e revisar `docs/COMPLIANCE.md` quando ele sair
- [ ] Conferir se o Claude Code aplica as regras `PowerShell(...)` de `.claude/settings.json`. As regras `Bash(...)` seguem a sintaxe documentada; as de PowerShell seguem o mesmo padrão, sem confirmação
