# Conformidade: CFO/CRO e LGPD

Fonte única das regras de conteúdo e de dados do site. Quem mexer em texto, imagem, metadado, link ou coleta de dados lê este arquivo antes.

Este documento não é parecer jurídico. As normas foram consultadas em fontes oficiais em 11/12/2026 (lista na seção 9). O que depende do Dr., do CRO-SP ou de um advogado está marcado como tal e não é publicado sem a validação deles.

O Dr. Nicolas é cirurgião-dentista **autônomo** (pessoa física). Valem as regras de pessoa física: nome, inscrição e "cirurgião-dentista" em toda peça de divulgação, sem responsável técnico. Nome, profissão e CRO ficam só em `src/data/profissional.ts`.

## 1. Regras fixas do site

| Regra                                                                                                                                              | Base                                                                                                                                                                                     | Garantia automática                                                        |
| -------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| Toda página traz o nome civil completo, a expressão "cirurgião-dentista" e o número do CRO                                                         | Código de Ética, art. 43                                                                                                                                                                 | Sim (`tests/compliance/regras.ts`)                                         |
| O único contato é o WhatsApp do Dr. Nada de link `tel:` nem `mailto:`                                                                              | Decisão 20                                                                                                                                                                               | Em parte (links `tel:` e `mailto:`). Outro contato escrito: revisão humana |
| O nome "Santa Rita" nunca aparece no site                                                                                                          | Pedido do Dr. (decisão 17)                                                                                                                                                               | Sim, no HTML e nos arquivos de texto de `dist/`                            |
| Sem endereço, e sem "no consultório", até o Dr. informar onde atende e autorizar a publicação                                                      | Ele ainda não tem consultório; art. 44, I (publicidade enganosa)                                                                                                                         | Em parte: a palavra "consultório" é barrada. Endereço: revisão humana      |
| O site sai com `noindex` enquanto a decisão 21 não for cumprida                                                                                    | Decisão 21                                                                                                                                                                               | Sim (`tests/compliance/regras.ts`)                                         |
| A mensagem pré-preenchida do WhatsApp é neutra: "Olá, vim pelo site e gostaria de informações." Nunca cita tratamento, sintoma ou parâmetro na URL | LGPD, art. 5º, II e art. 11 (dado de saúde é sensível)                                                                                                                                   | Sim (`tests/compliance/regras.ts` e `tests/e2e/interacao.spec.ts`)         |
| Sem cookies não necessários, sem scripts nem pedidos a terceiros                                                                                   | Cookies: decisão 15 e Guia de Cookies da ANPD. Scripts e pedidos a terceiros: plano, "Estratégias de desempenho" ("Terceiros: nenhum no lançamento"), e LGPD, art. 6º, III (necessidade) | Não. Teste previsto para a fase 6                                          |

## 2. Publicidade odontológica

Base: Código de Ética Odontológica (Res. CFO-118/2012), com a alteração da Res. CFO-271/2025, e a Res. CFO-196/2019.

| Proibido                                                     | Base                                                                                                                                                                       | Garantia automática                                                                                                                                                  |
| ------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Preço, forma de pagamento, parcelamento, gratuidade          | Art. 44, I; Lei 5.081/1966, art. 7º                                                                                                                                        | Em parte: preço, "R$" com número, parcelamento, "sem juros", gratuidade, "forma de pagamento", Pix e cartão de crédito. Outras formas de escrever: revisão humana    |
| "Gratuito", "sem compromisso"                                | Art. 20, IX                                                                                                                                                                | Sim                                                                                                                                                                  |
| Desconto, promoção, "barato"                                 | A Res. CFO-271/2025 tirou os descontos do art. 20, VIII, mas o art. 44, I continua proibindo preço e modalidade de pagamento. **Vetado por precaução até consulta ao CRO** | Sim                                                                                                                                                                  |
| Brinde, sorteio, premiação, vale-presente                    | Art. 20, VIII e X                                                                                                                                                          | Sim (brinde e sorteio)                                                                                                                                               |
| "Popular"                                                    | Art. 44, VII                                                                                                                                                               | Sim                                                                                                                                                                  |
| Promessa de resultado, sensacionalismo, alarmismo            | Art. 44, I; Res. CFO-196/2019                                                                                                                                              | Em parte ("garant", "sem dor", "indolor" e "para sempre"). O resto é revisão humana                                                                                  |
| Superlativo e comparação com colegas                         | Art. 44                                                                                                                                                                    | Em parte ("melhor dentista" e variações)                                                                                                                             |
| Título ou especialidade sem registro no CRO-SP               | Arts. 24 e 44, II                                                                                                                                                          | Em parte ("especialista", "especializado", "implantodontia" e "ILAPEO"). Os nomes das outras especialidades entram na lista quando o Dr. informar quais tem          |
| Área de atuação sem "clínico geral" ou a especialidade antes | Art. 43, §1º                                                                                                                                                               | Em parte (`tests/compliance/regras.ts`): "clínico geral" antes da primeira área, no texto visível, no título e na descrição da página. A especialidade não é testada |
| "Antes e depois" e imagens "antes, durante e depois"         | Art. 44, I e XII; Res. CFO-196/2019                                                                                                                                        | Em parte: "antes e depois", "antes, durante e depois" e "antes/depois". As imagens: revisão humana                                                                   |
| Paciente identificável sem TCLE, ou usado para autopromoção  | Art. 14, III; art. 44, VI                                                                                                                                                  | Não. Revisão humana                                                                                                                                                  |
| Técnica sem comprovação científica                           | Art. 44, III                                                                                                                                                               | Não. Revisão humana                                                                                                                                                  |
| Procedimento não odontológico                                | Res. CFO-230/2020                                                                                                                                                          | Não. Revisão humana                                                                                                                                                  |

Os termos são procurados no HTML inteiro, com atributos e metadados, e também no texto sem as tags, para achar um termo partido por uma delas. "24 horas" e "24h" também são barrados, até o Dr. confirmar a urgência.

Omitir um risco também pode ser publicidade enganosa (art. 44, I). Todo texto de tratamento traz os riscos (art. 11, IV: esclarecer propósitos, riscos, custos e alternativas), e o termo de consentimento vem antes de qualquer desgaste ou cirurgia (art. 11, X).

Também vale para títulos e descrições no Google, JSON-LD, `llms.txt`, `robots.txt`, textos alternativos de imagens e o Perfil da Empresa no Google. Ao responder avaliações, nunca confirmar que alguém é paciente.

## 3. Identificação, títulos e formação

- Nome curto no site: o de `profissional.nome` (decisão 4). O rodapé traz o nome civil completo, igual ao registro no CRO-SP.
- As áreas de atuação vêm depois de "Clínico geral", até o Dr. comprovar uma especialidade inscrita no CRO-SP. "Implantodontia" e qualquer outra especialidade só com comprovante.
- Na formação entram só graduação, especialidade inscrita, mestrado e doutorado (art. 43, §1º, III). Cursos livres não entram. O certificado "ILAPEO" está em aberto: o Dr. precisa dizer o que é.
- Anos de atuação só com o número exato confirmado pelo Dr.

## 4. Imagens de pacientes, casos e depoimentos

A seção de casos e a de depoimentos **não existem** no lançamento. Nenhum espaço reservado para elas é publicado.

Se um dia entrarem, só depois da consulta ao CRO-SP e com nova aprovação:

- só casos do próprio Dr.;
- TCLE assinado antes da publicação;
- imagem de diagnóstico e de conclusão, nunca de procedimento em andamento, equipamentos ou tecidos;
- nome e CRO em cada imagem;
- aviso de que os resultados variam; sem controle deslizante de comparação;
- paciente nunca identificável sem consentimento específico.

Duas zonas cinzentas ficam para o CRO decidir. A primeira são imagens lado a lado com o rótulo "antes/depois": o CFO diz que isso "não está liberado indiscriminadamente". A segunda são depoimentos e a nota do Google: não há norma expressa, e eles provavelmente caem em autopromoção (art. 44, VI).

## 5. Checklist por seção

| Seção                          | O que conferir                                                                                                                                                                                  | Situação                                                                                                                             |
| ------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| Header                         | Nome curto conforme a decisão 4; nenhum título de especialista                                                                                                                                  | —                                                                                                                                    |
| Hero                           | Selo com nome, "cirurgião-dentista" e CRO; título sem promessa                                                                                                                                  | Título `PENDENTE — validação Dr. Nicolas` (decisão 13)                                                                               |
| Tratamentos                    | "Clínico geral" antes das áreas; nenhuma especialidade sem registro; sem prometer duração, ausência de dor ou estética; cuidado com atenuantes ("pequena cirurgia", "pouco ou nenhum desgaste") | Textos `PENDENTE`. Sem atenuantes, sem casos tratados e sem prazo (fase 5). Riscos completados pela IA em 22/12/2026: o Dr. confere  |
| Por que cuidar                 | Educativo, sem alarmismo nem promessa                                                                                                                                                           | Não está no design aprovado; ficou fora (fase 5)                                                                                     |
| Sobre                          | Só formação registrada (seção 3); bio aprovada pelo Dr.                                                                                                                                         | Bio `PENDENTE`, sem anos de atuação nem ILAPEO                                                                                       |
| Primeira consulta              | Não sugerir gratuidade. Pode dizer que os valores são explicados na consulta, sem citar valor. Não sugerir agenda on-line, que não existe                                                       | Etapas `PENDENTE`                                                                                                                    |
| Dúvidas                        | Sem pagamento nem parcelamento. Pergunta sobre valores fica fora. Convênios só se o Dr. informar (art. 43, §1º, IV permite)                                                                     | Valores, convênio e duração ficaram fora. Respostas `PENDENTE`                                                                       |
| Contato                        | Só o WhatsApp. "Urgência 24 horas" só se for real, confirmada pelo Dr.                                                                                                                          | Só o WhatsApp e o link do Instagram, que ainda depende do dono (`docs/PENDENCIAS.md` §2). Sem urgência 24 horas. Horários `PENDENTE` |
| Rodapé                         | Nome completo, "cirurgião-dentista", CRO, link para a política de privacidade                                                                                                                   | Feito. O link da política é exigido pelo teste de conformidade e pelo modo release                                                   |
| Política de privacidade        | Itens da seção 7.3                                                                                                                                                                              | Redigida (fase 5), com três campos entre colchetes. Revisão por advogado                                                             |
| Metadados, JSON-LD, `llms.txt` | As mesmas regras das seções 1 e 2                                                                                                                                                               | —                                                                                                                                    |

## 6. Marcação de pendência

Texto ou dado que o Dr. ainda não validou leva o marcador `PENDENTE — validação Dr. Nicolas` (decisão 16). Ele pode existir no repositório, mas nunca é publicado. Quando a validação depender do CRO ou de um advogado, use o mesmo marcador e diga numa nota quem precisa validar.

O modo de publicação faz o build falhar enquanto houver pendência (`src/integracoes/release.ts`). Ele barra: o marcador em qualquer arquivo de `src/` e de `public/`, o número do WhatsApp provisório ou que não seja um número do Brasil, o aviso de conteúdo em preparação, o espaço reservado para foto, campo a preencher entre colchetes (como `[PRAZO DE GUARDA]`), no texto, nos metadados ou nos arquivos de texto publicados, e página sem o link da política de privacidade. Comando em `docs/ARCHITECTURE.md` §7.

## 7. LGPD

### 7.1 O que o site trata no lançamento

| Fluxo                                    | Dados                                     | Base legal provável                                                                                                                            | Quem valida |
| ---------------------------------------- | ----------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- | ----------- |
| Acesso ao site (registros da Cloudflare) | IP, navegador, data e hora                | Legítimo interesse (art. 7º, IX), para segurança e funcionamento                                                                               | Advogado    |
| Clique no WhatsApp                       | Nenhum dado passa pelo site               | —                                                                                                                                              | —           |
| Conversa no WhatsApp (fora do site)      | Nome, telefone e, às vezes, dado de saúde | Art. 11, II, "f" (tutela da saúde) para atendimento; art. 11, II, "a" (obrigação legal) para guardar o prontuário; art. 7º, V para agendamento | Advogado    |

O Dr. é o controlador dos dados da conversa no WhatsApp (Guia de Agentes de Tratamento da ANPD, itens 32 e 33).

### 7.2 Regras

- Coleta mínima: sem formulário. Cookies e terceiros seguem a seção 1.
- As fontes ficam no próprio site (decisão 3), para que o IP do visitante não vá para o Google.
- Não há banner de cookies (decisão 15; Guia de Cookies da ANPD). Se um dia entrar Google Analytics ou outro terceiro: banner com "Rejeitar" de mesmo peso no primeiro nível, nada pré-marcado, o script só carrega depois do aceite, e a política ganha a parte de cookies.
- Uma linha perto do botão pedindo para não enviar dado de saúde por escrito só entra se o Dr. aprovar.

### 7.3 Política de privacidade (art. 9º)

A IA redige e um advogado revisa. Ela precisa ter:

- controlador (o Dr.) e canal do titular (o WhatsApp, enquanto não houver encarregado);
- finalidades e bases legais de cada fluxo da seção 7.1;
- compartilhamento: Cloudflare e Meta (WhatsApp);
- transferência internacional: os países e o mecanismo que a permite (art. 33 e Res. CD/ANPD 19/2024, conferida em 22/12/2026; ver a seção 9). O advogado define;
- retenção: o prazo de guarda das conversas depende do Dr.; o dos registros de acesso, da Cloudflare (fase 8);
- direitos do art. 18, inclusive portabilidade, anonimização, revogação e oposição (§ 2º), sem custo para o titular (§ 5º). Prazos: a confirmação simples é imediata, e a declaração completa vem em até 15 dias (art. 19, I e II); os outros pedidos são atendidos de imediato ou respondidos com o motivo (§ 4º);
- o nome atual do órgão: Agência Nacional de Proteção de Dados (Lei 15.352/2026);
- data da versão.

### 7.4 Encarregado e pequeno porte

Pessoa natural pode ser agente de pequeno porte (Res. CD/ANPD 2/2022). Com dado de saúde, pode haver "alto risco" e perda do regime diferenciado, o que inclui a dispensa de encarregado. Se não houver dispensa, o encarregado é indicado por ato formal, com identidade e contato publicados no site (Res. CD/ANPD 18/2024). **Quem decide é o advogado.**

### 7.5 Incidentes

Um incidente de segurança com risco relevante é comunicado à ANPD e ao titular em 3 dias úteis, prazo que dobra para pequeno porte, com complemento em 20 dias úteis. Todo incidente fica registrado por 5 anos (Res. CD/ANPD 15/2024). O plano escrito de resposta ainda não existe: o Dr. faz, com apoio da IA.

### 7.6 Fora do site, sob responsabilidade do Dr.

- Recomendação: WhatsApp Business, separado da conta pessoal.
- Informação clínica recebida no WhatsApp vai para o prontuário, guardado por 20 anos (Lei 13.787/2018).
- Orientação clínica à distância exige TCLE e prontuário (Res. CFO-278/2025, teleodontologia).

### 7.7 Mudanças que exigem nova aprovação

Google Analytics, formulário, banco de dados, agenda ou área para o Dr. ver contatos e agendamentos (decisão 18) são **mudanças de requisito**. Nenhuma entra sem aprovação do dono e, antes de implementar, cada uma precisa definir:

1. a finalidade e os dados mínimos;
2. a base legal, com consentimento quando couber, e o aviso ao titular;
3. a política de privacidade revista;
4. a questão do encarregado (seção 7.4);
5. a segurança: autenticação do Dr., acesso mínimo e criptografia;
6. o prazo de retenção e o descarte;
7. se cabe relatório de impacto (art. 38 da LGPD), com o advogado.

Um site não consegue saber quem é o visitante sem rastreá-lo. Os dados de "quem entrou em contato" só podem vir do que a própria pessoa enviar, com aviso e base legal. Contagem anônima de visitas é outra coisa e também precisa de aprovação.

## 8. Quem decide o quê

- **CRO-SP:** textos de identificação e "clínico geral"; antes e depois; depoimentos e nota do Google; pagamento e descontos depois da Res. CFO-271/2025.
- **Dr. Nicolas:** especialidades inscritas; bio e textos de tratamento; urgência 24 horas; prazo de guarda das conversas; TCLE de imagem e de teleorientação; plano de resposta a incidentes; autorizações escritas (nome, foto, CRO, domínio).
- **Advogado:** política de privacidade; pequeno porte e encarregado; base legal das conversas; Google Analytics, formulário e banco de dados antes de ativar.
- **Dono do projeto:** acompanhar o novo Código de Ética, em elaboração desde a Decisão CFO-SEC-13/2026, e pedir a revisão deste arquivo quando ele sair.

## 9. Fontes oficiais (consultadas em 11/12/2026)

CFO/CRO:

- [Res. CFO-118/2012, Código de Ética](https://sistemas.cfo.org.br/visualizar/atos/RESOLU%C3%87%C3%83O/SEC/2012/118) ([texto no CROSP](https://site.crosp.org.br/uploads/etica/d7298aa38d661434f465bd376ec1470d.pdf))
- [Res. CFO-271/2025](https://sistemas.cfo.org.br/visualizar/atos/RESOLU%C3%87%C3%83O/SEC/2025/271)
- [Res. CFO-196/2019](https://sistemas.cfo.org.br/visualizar/atos/RESOLU%C3%87%C3%83O/SEC/2019/196) e as [perguntas e respostas do CFO](https://website.cfo.org.br/resolucao-cfo-196-2019/)
- [Res. CFO-278/2025, teleodontologia](https://sistemas.cfo.org.br/visualizar/atos/RESOLU%C3%87%C3%83O/SEC/2025/278)
- [Decisão CFO-SEC-13/2026, comissão do novo Código](https://sistemas.cfo.org.br/visualizar/atos/DECIS%C3%83O/SEC/2026/13)
- Res. CFO-230/2020, Res. CFO-63/2005, Res. CFO-286/2026 e Lei 5.081/1966

LGPD/ANPD:

- Lei 13.709/2018 (LGPD) e Lei 15.352/2026 (novo nome do órgão)
- [Guia de Agentes de Tratamento da ANPD, v2](https://www.gov.br/anpd/pt-br/centrais-de-conteudo/materiais-educativos-e-publicacoes/Segunda_Versao_do_Guia_de_Agentes_de_Tratamento_retificada.pdf)
- [Guia de Cookies da ANPD](https://www.gov.br/anpd/pt-br/centrais-de-conteudo/materiais-educativos-e-publicacoes/guia-orientativo-cookies-e-protecao-de-dados-pessoais.pdf)
- [Res. CD/ANPD 2/2022, pequeno porte](https://www.gov.br/anpd/pt-br/acesso-a-informacao/institucional/atos-normativos/regulamentacoes_anpd/resolucao-cd-anpd-no-2-de-27-de-janeiro-de-2022)
- [Res. CD/ANPD 15/2024, incidentes](https://www.in.gov.br/en/web/dou/-/resolucao-cd/anpd-n-15-de-24-de-abril-de-2024-556243024)
- [Res. CD/ANPD 18/2024, encarregado](https://www.in.gov.br/en/web/dou/-/resolucao-cd/anpd-n-18-de-16-de-julho-de-2024-572632074)
- [Res. CD/ANPD 19/2024, transferência internacional](https://www.gov.br/anpd/pt-br/assuntos/assuntos-internacionais/transferencia-internacional-de-dados/international-affairs): regulamento e cláusulas-padrão contratuais, publicada em 23/08/2024, com 12 meses de adaptação. Conferida em 22/12/2026 por busca na internet (página da ANPD e textos de escritórios de advocacia), sem ler o texto no Diário Oficial; o advogado confere
- Lei 13.787/2018 (prontuário) e Marco Civil da Internet, art. 15
