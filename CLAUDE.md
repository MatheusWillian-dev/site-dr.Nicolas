@AGENTS.md

# Específico do Claude Code

As regras do projeto estão no `AGENTS.md`, importado acima, e valem por inteiro. Este arquivo só acrescenta o que é do Claude Code.

## Permissões

`.claude/settings.json` faz o Claude Code pedir confirmação antes dos comandos da lista `ask`: instalar dependências (inclusive por `npm ci`, `npm exec`, `npm run astro` e `npx astro add`), fazer commit, push, pull, merge, rebase, apagar ou restaurar arquivos e rodar o `wrangler`. Um comando fora da lista depende do modo de permissão da sessão.

A regra de `.env` em `.claude/settings.json` só impede a ferramenta Read de abrir o arquivo; comandos de terminal como `cat` não são barrados por ela. A proibição vale por inteiro (`docs/ARCHITECTURE.md` §5).

Não contorne essas regras, por exemplo trocando de shell ou de comando para fazer a mesma coisa. As regras `PowerShell(...)` ainda não foram confirmadas na prática (`docs/PENDENCIAS.md` §5).

## Subagente de conformidade

`.claude/agents/compliance-reviewer.md` revisa texto, metadados e coleta de dados contra `docs/COMPLIANCE.md`. Ele só lê. Chame-o antes de commitar qualquer texto visível do site. Um achado "Bloqueia" é corrigido antes do commit.

## Skills

- `superpowers:brainstorming` antes de criar algo novo; `superpowers:writing-plans` para tarefas com várias etapas.
- `superpowers:test-driven-development` ao mudar comportamento; `superpowers:systematic-debugging` em falhas.
- `superpowers:verification-before-completion` antes de dizer que algo está pronto.
- `frontend-design` só dentro de `docs/DESIGN_SYSTEM.md`: ela não cria identidade nova.
- `design:accessibility-review` nas fases 4 a 6; `security-review` antes de cada publicação.
- Não use o Astryx: ele traz outro design system.
