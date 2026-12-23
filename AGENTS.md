# Regras para agentes de IA

Arquivo de entrada para qualquer IA que trabalhe neste repositório: Claude Code, ChatGPT/Codex, Gemini, Cursor ou Copilot. Ele diz o que é o projeto, em que ordem ler os documentos e o que nunca fazer sem o dono. As regras detalhadas ficam nos documentos de `docs/`, cada uma numa única fonte.

## O projeto

Site de página única, do tipo vitrine, do Dr. Nicolas Camacho, cirurgião-dentista autônomo. O objetivo é um só: o visitante toca no botão e conversa com o Dr. pelo WhatsApp. Não há formulário, banco de dados nem agenda. O site está em construção e sai com `noindex`.

Tudo em português do Brasil: textos do site, documentos, nomes no código e mensagens de commit.

## Ordem de leitura

1. Este arquivo.
2. [`docs/AI_RULES.md`](docs/AI_RULES.md): regras universais de governança.
3. [`docs/DECISOES.md`](docs/DECISOES.md): decisões em vigor.
4. [`docs/PENDENCIAS.md`](docs/PENDENCIAS.md): fase atual e o que está em aberto.
5. Conforme a tarefa:
   - texto, imagem, metadado, link ou dado pessoal: [`docs/COMPLIANCE.md`](docs/COMPLIANCE.md);
   - cor, fonte, layout ou animação: [`docs/DESIGN_SYSTEM.md`](docs/DESIGN_SYSTEM.md);
   - código, dependência, teste ou segurança: [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md);
   - publicação, domínio ou site no ar: [`docs/PUBLICACAO.md`](docs/PUBLICACAO.md).

## Hierarquia

Quando dois documentos disserem coisas diferentes, o de cima prevalece:

1. Lei e normas do CFO/CRO e da ANPD.
2. Decisões do dono e do Dr. (`docs/DECISOES.md`).
3. `docs/COMPLIANCE.md`.
4. `docs/ARCHITECTURE.md` e `docs/DESIGN_SYSTEM.md`.
5. Este `AGENTS.md` e o `CLAUDE.md`.
6. `docs/AI_RULES.md`.

Mesmo assim, não aja sozinho: antes de seguir o de cima, explique o conflito ao dono e pergunte (`docs/AI_RULES.md` §2).

## Quem aprova

Quem aprova o quê está na decisão 16 de `docs/DECISOES.md`. Como marcar o que o Dr. ainda não validou: `docs/COMPLIANCE.md` §6.

## Só com ordem expressa do dono

Além dos limites de `docs/AI_RULES.md` §4, neste projeto nada disto acontece sem o dono pedir:

- começar uma fase do roteiro de `docs/PENDENCIAS.md`;
- instalar, remover ou atualizar dependência;
- fazer merge na `main` ou deploy;
- tirar o `noindex` (decisão 21) ou mudar nome, profissão ou CRO em `src/data/profissional.ts`;
- adicionar coleta de dados, cookie, script, fonte ou pedido a terceiro;
- usar cor, fonte, forma ou animação fora de `docs/DESIGN_SYSTEM.md`;
- mudar ou contornar uma decisão de `docs/DECISOES.md`;
- criar backend, banco de dados ou autenticação (decisão 18).

## Como trabalhar

- **Git:** trabalhe numa branch, nunca direto na `main`. Use commits no formato Conventional Commits, com a descrição em português (`docs: ...`, `feat: ...`). Commit e push só dentro de uma tarefa que o dono pediu ou aprovou.
- **Pronto:** uma tarefa só está pronta com `npm run verify` verde. Ao terminar, relate como pede `docs/AI_RULES.md` §13: o que mudou, o que foi testado, o que não foi e os riscos.
- **Texto:** antes de commitar texto visível, metadado ou coleta de dados, confira o checklist de `docs/COMPLIANCE.md` §5.
- **Registro:** uma decisão nova do dono ou do Dr. vai para `docs/DECISOES.md`. Um item em aberto vai para `docs/PENDENCIAS.md`. Uma proposta da IA fica marcada como **PROPOSTA** até o dono decidir.
- **Documentos fora do repositório:** o plano completo e o design ficam em contas privadas do dono (links em `docs/README.md`). Se não conseguir abri-los, peça o trecho ao dono. Não invente o que está neles.

## Comandos

Os comandos do projeto estão no [`README.md`](README.md).
