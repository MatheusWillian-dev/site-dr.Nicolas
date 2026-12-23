# Documentos do projeto

Cada regra tem uma única fonte, indicada na tabela abaixo. Se dois documentos se contradisserem, siga a seção "Hierarquia" do [`AGENTS.md`](../AGENTS.md).

| Documento                                                                              | É a fonte única de                                                                             |
| -------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| [`../AGENTS.md`](../AGENTS.md)                                                         | Ordem de leitura, hierarquia, o que exige ordem do dono e como trabalhar. Lido por qualquer IA |
| [`../CLAUDE.md`](../CLAUDE.md)                                                         | O que é específico do Claude Code. Importa o `AGENTS.md`                                       |
| [`../README.md`](../README.md)                                                         | Comandos do projeto                                                                            |
| [`AI_RULES.md`](AI_RULES.md)                                                           | Regras universais de governança para IA (v1.0 do dono; só a formatação foi corrigida)          |
| [`DECISOES.md`](DECISOES.md)                                                           | Decisões em vigor do dono e do Dr.                                                             |
| [`PENDENCIAS.md`](PENDENCIAS.md)                                                       | Roteiro, fase atual, perguntas para o Dr., validações externas e aprovações escritas           |
| [`COMPLIANCE.md`](COMPLIANCE.md)                                                       | Regras de conteúdo: CFO/CRO e LGPD                                                             |
| [`DESIGN_SYSTEM.md`](DESIGN_SYSTEM.md)                                                 | Cores, contraste, fontes, formas e movimento                                                   |
| [`ARCHITECTURE.md`](ARCHITECTURE.md)                                                   | Stack, estrutura, orçamentos, segurança, SEO e testes                                          |
| [`PUBLICACAO.md`](PUBLICACAO.md)                                                       | Como publicar, conferir, vigiar, voltar atrás e tirar do ar; domínio, contas e acessos         |
| [`TESTE-CELULAR.md`](TESTE-CELULAR.md)                                                 | Roteiro do teste no celular de verdade e com leitor de tela, com os resultados                 |
| [`../src/data/profissional.ts`](../src/data/profissional.ts)                           | Nome, profissão e CRO do Dr.; `indexavel`, que liga o `noindex`                                |
| [`../tests/compliance/regras.ts`](../tests/compliance/regras.ts)                       | Termos vetados que o teste barra                                                               |
| [`../.claude/settings.json`](../.claude/settings.json)                                 | Permissões do Claude Code, aplicadas pela ferramenta                                           |
| [`../.claude/agents/compliance-reviewer.md`](../.claude/agents/compliance-reviewer.md) | Subagente que revisa texto contra o `COMPLIANCE.md`                                            |

### Nomes citados no `AI_RULES.md`

O `AI_RULES.md` é universal e cita arquivos que este projeto não tem com esse nome. **PROPOSTA** da IA, até o dono confirmar:

- `PROJECT_RULES.md`: neste projeto, é o `AGENTS.md`, com o `CLAUDE.md` para o Claude Code;
- ADRs (decisões arquiteturais): são as linhas de `DECISOES.md`. Uma decisão técnica grande ganha o contexto, as opções e as consequências na própria linha ou em `ARCHITECTURE.md`.

## Fora do repositório

| Documento                                                                    | Onde                                                                                      |
| ---------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| Plano completo (arquitetura, conformidade, roteiro em 8 fases)               | Claude Docs, documento privado do dono: https://claude.ai/artifact/9B5ThcJ46RgcdXPEkX8j4X |
| Design aprovado (celular, desktop, guias de cores, animações e conformidade) | Claude Design, privado: https://claude.ai/artifact/QXxR1obfovcQDscnC4wKew                 |
| Estado do planejamento e histórico das decisões                              | `ESTADO-DO-PLANEJAMENTO.md`, na pasta de trabalho do dono                                 |

O plano foi escrito antes do repositório novo e cita arquivos do repositório antigo. Onde ele divergir dos documentos desta pasta, valem estes.

## Outras ferramentas de IA

ChatGPT/Codex, Cursor e Copilot leem o `AGENTS.md` sozinhos. O Gemini CLI lê o `GEMINI.md` por padrão: configure-o para ler o `AGENTS.md` ou cole o `AGENTS.md` no começo da conversa. Nas versões web, cole o `AGENTS.md` e os documentos de `docs/` que a tarefa pedir.
