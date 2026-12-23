# Pendências

Situação em 23/12/2026. O que falta para terminar e publicar o site. Quando um item fechar, ele sai daqui; se virar decisão, entra em `docs/DECISOES.md`.

## 1. Roteiro

Toda fase só começa por ordem expressa do dono (`AGENTS.md`). Ela termina quando cumpre o critério de aceite do plano, com `npm run verify` verde.

| Fase                 | Objetivo                                                                       | Situação                                                                                                                                                                                                                                                         | Depende de                                                                                                                  |
| -------------------- | ------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| 0. Planejamento      | Plano, auditoria e decisões                                                    | Feita                                                                                                                                                                                                                                                            | —                                                                                                                           |
| 1. Repositório novo  | Base do zero: Astro, TypeScript, Tailwind, testes, CI                          | Feita (`main`), CI verde                                                                                                                                                                                                                                         | —                                                                                                                           |
| 2. Regras para IA    | `AGENTS.md`, `CLAUDE.md`, documentos de `docs/`, `.claude/`                    | Feita (`main`), CI verde                                                                                                                                                                                                                                         | —                                                                                                                           |
| 3. Fundação visual   | Tokens, fontes, favicon, teste dos pares de cor proibidos                      | Feita (`main`), CI verde                                                                                                                                                                                                                                         | Fase 2                                                                                                                      |
| 4. Interatividade    | Menu, barra fixa, abertura do hero, efeito 3D (three.js ou CSS)                | Feita (`main`), CI verde, sem o efeito 3D                                                                                                                                                                                                                        | Fase 3; efeito 3D (seção 2)                                                                                                 |
| 5. Seções e conteúdo | Todas as seções do design, modo de publicação `SITE_RELEASE=1`                 | Feita (`main`), CI verde                                                                                                                                                                                                                                         | Fase 4. Os textos que o Dr. não validou estão com `PENDENTE`; o `SITE_RELEASE=1` barra a publicação enquanto eles existirem |
| 6. Otimização        | Lighthouse no CI, CSP, cabeçalhos, `robots.txt`, WebKit                        | Feita (`main`), CI verde                                                                                                                                                                                                                                         | Fase 5                                                                                                                      |
| 7. Revisão final     | Aval do Dr., do CRO-SP e do advogado; teste em celular real                    | A parte da IA está na branch `feat/fase-7-revisao-final`: revisão de conformidade, correções nos textos, documentos para cada pessoa e roteiro do teste no celular. Faltam as respostas, as aprovações e o teste (seções 3, 4 e 6)                               | Fase 6; seções 3, 4 e 6                                                                                                     |
| 8. Publicação        | Domínio, deploy na Cloudflare, sitemap, JSON-LD, `llms.txt`, tirar o `noindex` | A preparação está na branch `feat/fase-8-publicacao`: endereço do site, prévia do link, JSON-LD, `llms.txt`, mapa, envio pelo GitHub, verificador do site no ar e o guia `docs/PUBLICACAO.md`. Nada foi publicado. Faltam o domínio, as contas e a ordem do dono | Fase 7; domínio, contas e modo de publicar (seção 2)                                                                        |

## 2. Decisões do dono em aberto

- [ ] **Efeito 3D (fase 4):** qual efeito, em que seção e se usa three.js ou CSS 3D. Também pode sair do projeto.
- [ ] **Domínio (fase 8):** qual nome, qual terminação e em nome de quem. **PROPOSTA** da IA: registrado pelo Dr., com o CPF dele, e o dono como contato técnico; `.com.br`, que o público já conhece. A outra opção é `.odo.br`, a terminação dos dentistas. As duas custam R$ 40 por ano no Registro.br. Como registrar: `docs/PUBLICACAO.md` §3.
- [ ] **Modo de publicar (PROPOSTA da IA):** Cloudflare Workers só com os arquivos do site, plano gratuito, por um botão no GitHub. A Cloudflare indica esse caminho para site novo, no lugar do Pages. Falta também decidir de quem é a conta da Cloudflare (`docs/PUBLICACAO.md` §4).
- [ ] **Imagem da prévia do link (PROPOSTA da IA):** o design não tem uma. A proposta é `public/imagem-do-link.png`: monograma, nome, profissão e CRO sobre azul-petróleo. É o que aparece quando alguém manda o link no WhatsApp. O dono aprova o visual; o Dr., o nome, a profissão e o CRO (trecho H1).
- [ ] **O que vale como aprovação escrita do CRO (decisão 21):** não encontramos um serviço do CRO-SP que aprove a divulgação antes de ela ir ao ar; ele responde a consultas. **PROPOSTA** da IA: vale a resposta escrita à consulta do Dr., sem objeção aos textos.
- [ ] **Repositório público ou privado (PROPOSTA da IA):** ele é público desde 21/12/2026, e `docs/` mostra o que ainda está em aberto. A proposta é deixá-lo privado antes de publicar o site. Num repositório privado, o plano gratuito do GitHub limita o uso dos testes automáticos por mês; o deste projeto cabe com folga.
- [ ] **Botão do WhatsApp na primeira tela (PROPOSTA da IA):** o design foi aprovado em 360 × 800 px, onde o botão aparece inteiro. Com as barras do navegador, a tela é mais baixa e corta o botão: no iPhone 15 aparecem 30 dos 56 px dele. A proposta é diminuir o selo do hero só em celular com menos de 740 px de altura visível: a foto passa de 144 para 112 px, e o botão aparece inteiro. O dono tem uma imagem de antes e depois.
- [ ] **Vigilância do repositório (PROPOSTA da IA):** o plano pede Dependabot, gitleaks e `npm audit` no CI. A proposta é ligar o Dependabot, que avisa quando surge falha numa dependência, e pôr o gitleaks no CI, que procura segredo em cada envio. O `npm audit` ficaria fora, porque falharia sempre, pelas falhas aceitas na decisão 19.

## 3. Perguntas para o Dr. Nicolas

Nenhuma resposta registrada até agora. As perguntas 1 a 19 foram no PDF de 14/12/2026. As perguntas 20 a 33 e os textos para aprovar (trechos A1 a J1) estão no documento 1 da fase 7, de 23/12/2026. Os documentos ficam na pasta de trabalho do dono, fora deste repositório.

Do PDF de 14/12/2026:

- [ ] **1.** Comprovante do CRO-SP e nome completo exatamente como no registro
- [ ] **2 e 3.** Especialidades inscritas no CRO-SP; o que é o certificado "ILAPEO"
- [ ] **4.** Ano de formatura e ano da inscrição no CRO-SP. Até ele confirmar, a seção Sobre não diz há quanto tempo ele atende
- [ ] **5.** Cidade ou região de atendimento; onde atende sem consultório. O site ainda não diz a cidade e não deve ser publicado sem ela
- [ ] **6.** Urgência 24 horas: atende de fato e como funciona. Até ele confirmar, o site não fala em urgência
- [ ] **7.** Convênios: atende algum, quais. A pergunta do design sobre convênio ficou fora das Dúvidas
- [ ] **8.** Duração média da avaliação. A pergunta do design sobre duração ficou fora das Dúvidas
- [ ] **9.** Sessões e prazos de cada tratamento (lentes, implantes, próteses, clareamento)
- [ ] **10.** WhatsApp Business ou conta pessoal
- [ ] **11.** Orienta pacientes pelo WhatsApp ou só agenda (TCLE de teleorientação, Res. CFO-278/2025)
- [ ] **12.** Prazo de guarda das conversas, fotos e exames recebidos no WhatsApp. A política de privacidade tem o campo `[PRAZO DE GUARDA]` à espera dessa resposta
- [ ] **13.** Aprovação dos textos: agora estão no documento 1
- [ ] **14.** Foto profissional para o site
- [ ] **15 e 16.** Autorizações escritas: nome, foto e CRO no site; conteúdo; domínio no nome dele ou com acesso dele
- [ ] **17.** Fotos de casos e depoimentos: se quer usar (exige TCLE e consulta ao CRO-SP)
- [ ] **18.** Consulta ao CRO-SP: se ele faz. O pedido está pronto no documento 2, e só ele pode enviar
- [ ] **19.** Advogado para revisar a política de privacidade. O material está pronto nos documentos 3 e 4 e no anexo do documento 2, com os textos de tratamento

Do documento 1, de 23/12/2026:

- [ ] **A1 a J1.** Aprovação dos textos: título do hero (decisão 13) e texto do hero (decisão 23), bio (inclusive "acompanha pessoalmente cada etapa"), tratamentos, primeira consulta, Dúvidas, contato, rodapé, descrição no Google e imagem da prévia do link, página 404 e textos pequenos (menu, leitor de tela)
- [ ] **C1 a C5.** Riscos e etapas de cada tratamento: conferir se é assim que ele atende e se a lista está completa. A IA completou os riscos em 22 e 23/12/2026 e escreveu o cartão "Clínica geral" inteiro, porque o design não o explicava
- [ ] **20.** Número do WhatsApp. Até ele confirmar, o site usa um número provisório (`src/data/contato.ts`), que não pode ser publicado
- [ ] **21.** Quem responde o WhatsApp: ele mesmo ou outra pessoa. Até ele dizer, o site não promete que a resposta é dele. Se for outra pessoa, a política precisa dizer que ela lê as mensagens, e são revistos "Fale com o Dr. Nicolas" (barra fixa e Contato) e, na política, "Falar com o Dr. Nicolas" e "fale com ele pelo WhatsApp"
- [ ] **22.** Horários de atendimento. O site mostra os do design (segunda a sexta, 8h às 17h; sábado, 8h às 12h; domingo, com hora marcada), com `PENDENTE`. Falta dizer se são de atendimento ou de resposta no WhatsApp, e se nos outros dias também precisa marcar hora: "com hora marcada" só no domingo sugere que não. Conforme a resposta, o título "Horários de atendimento", hoje só para leitor de tela, passa a aparecer. Se forem de atendimento num lugar fixo, eles entram também nos dados estruturados, com o endereço (`src/seo/dados-estruturados.ts`). Se não, ficam só no Contato
- [ ] **23.** Se usa a conta pessoal, passar para o WhatsApp Business (`docs/COMPLIANCE.md` §7.6)
- [ ] **24.** Termo de consentimento: se ele entrega por escrito em todo tratamento, com os riscos e a durabilidade. O site diz que sim
- [ ] **25 e 26.** Riscos que ele decide se entram. Implantes: seio da face, dente vizinho, dormência na língua e paciente em crescimento. Implantes e extrações: remédios para osteoporose e radioterapia na cabeça ou no pescoço. Clareamento: uso do gel além do orientado e intervalo antes da resina
- [ ] **27.** Dados ou fotos de pacientes que vão para fora: laboratório de prótese, clínica de radiologia, Instagram. É o campo `[OUTROS DESTINATÁRIOS]` da política de privacidade. Se ele marcar Instagram, a frase "nem os usa em anúncios", nas Dúvidas, e a parecida, na política, precisam mudar
- [ ] **28.** Se atende menores de idade: a política pode precisar de um trecho próprio (LGPD, art. 14)
- [ ] **29.** Autorizar o link para o Instagram @gonfiantinick. O dono decidiu manter (decisão 20). Antes, o Dr. confere se o perfil segue `docs/COMPLIANCE.md` §2
- [ ] **30.** Aviso perto do botão do WhatsApp pedindo para não enviar dado de saúde por escrito: se ele quer (`docs/COMPLIANCE.md` §7.2)
- [ ] **31.** Se consegue cumprir o que a política promete em nome dele: prazos de resposta, guarda do prontuário, apagar as conversas também do backup, avisar de um incidente
- [ ] **32.** Se a avaliação é cobrada. O site não diz, e o CRO-SP responde se pode dizer sem o valor
- [ ] **33.** Onde ficam os prontuários e quem tem acesso a eles

## 4. Validações externas que bloqueiam a publicação

Detalhes em `docs/COMPLIANCE.md` §8. Os pedidos estão prontos: documento 2 para o CRO-SP; documentos 3 e 4, com o anexo do 2, para o advogado.

- [ ] CRO-SP: textos de identificação, "clínico geral" e cartões de tratamento
- [ ] CRO-SP: antes e depois; depoimentos, nota do Google e Perfil da Empresa
- [ ] CRO-SP: pagamento e descontos depois da Res. CFO-271/2025; se o site pode dizer que a avaliação é cobrada, sem o valor
- [ ] Advogado: política de privacidade e o alcance dela (só o site e o primeiro contato, ou também o atendimento e o Instagram); pequeno porte e encarregado; canal do titular
- [ ] Advogado: mecanismo da transferência internacional para os Estados Unidos e os outros países (campo `[MECANISMO]`); prazo de guarda dos registros de acesso e orientação sobre o das conversas, que o Dr. decide (pergunta 12)
- [ ] Advogado: base legal do dado de saúde numa conversa que não vira atendimento; responsabilidades da Cloudflare, do WhatsApp e de quem mantém o site (LGPD, arts. 9º, VI, e 39), lembrando que a política nova da Cloudflare, de 15/01/2027, a declara controladora dos dados de rede; quem é o controlador do prontuário, se o Dr. atender na clínica de outra pessoa; dados de pacientes menores de idade (art. 14); prazos de resposta ao titular e como confirmar quem pede
- [ ] Advogado e Dr.: plano escrito de resposta a incidentes (rascunho no documento 4), inclusive quem o envia à ANPD em nome do Dr., com a procuração pronta antes

## 5. Itens técnicos para acompanhar

- [ ] Verificação em duas etapas em todas as contas de `docs/PUBLICACAO.md` §4
- [ ] Fase 8, prazo dos registros de acesso (campo `[PRAZO DOS REGISTROS DE ACESSO]` da política): a documentação da Cloudflare fala em 31 dias ou mais nos painéis e, nos registros da rede, só em "período limitado". O campo é preenchido antes de publicar, com a orientação do advogado
- [ ] Fase 8, com a conta aberta: conferir quais dados ela guarda e por quanto tempo, e se ela põe cookie, script ou relatório nas páginas. O que desligar está em `docs/PUBLICACAO.md` §5
- [ ] `npm audit`: revisar a decisão 19 a cada atualização do Astro
- [ ] Acompanhar o novo Código de Ética (Decisão CFO-SEC-13/2026) e revisar `docs/COMPLIANCE.md` quando ele sair
- [ ] Conferir se o Claude Code aplica as regras `PowerShell(...)` de `.claude/settings.json`. As regras `Bash(...)` seguem a sintaxe documentada; as de PowerShell seguem o mesmo padrão, sem confirmação

## 6. Aprovações escritas

O critério de aceite da fase 7 é ter estas aprovações registradas aqui. O formato da tabela é **PROPOSTA** da IA. O documento assinado fica na pasta de trabalho do dono, nunca neste repositório: aqui entram só a data e a versão aprovada. Se um texto aprovado mudar, ele volta a ser `PENDENTE` (decisão 16).

| Quem        | O que aprova                                                              | Versão aprovada | Data | Situação |
| ----------- | ------------------------------------------------------------------------- | --------------- | ---- | -------- |
| Dr. Nicolas | Textos do site e uso do nome, do CRO e da foto (documento 1)              | —               | —    | Falta    |
| CRO-SP      | Resposta à consulta (documento 2)                                         | —               | —    | Falta    |
| Advogado    | Política de privacidade (documento 3) e plano de incidentes (documento 4) | —               | —    | Falta    |
| Dr. Nicolas | Política de privacidade e plano de incidentes, depois do advogado         | —               | —    | Falta    |
| Dono        | Teste no celular de verdade (`docs/TESTE-CELULAR.md`)                     | —               | —    | Falta    |

A versão dos textos é o código no fim do documento 1, junto com o commit do site que ele retrata.
