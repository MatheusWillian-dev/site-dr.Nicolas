# Arquitetura

Fonte única da parte técnica: stack, estrutura, orçamentos, contratos de comportamento, segurança, testes e publicação. As decisões citadas pelo número estão em `docs/DECISOES.md`.

## 1. Stack

| Camada            | Escolha                                                                                                                                                         | Base                                                   |
| ----------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------ |
| Framework         | Astro, saída estática (SSG), sem SSR                                                                                                                            | Decisão 14; saída estática: plano, "Stack recomendada" |
| Linguagem         | TypeScript estrito                                                                                                                                              | Decisão 14                                             |
| Estilo            | Tailwind CSS v4, pelo plugin do Vite                                                                                                                            | Decisão 14                                             |
| Interatividade    | TypeScript simples, sem React nem outro framework                                                                                                               | Decisão 5                                              |
| Animação          | CSS primeiro; three.js só para o efeito da decisão 5, carregado sob demanda                                                                                     | Decisões 5 e 11                                        |
| Fontes            | Fraunces e Inter: pacotes do Fontsource, servidos pelo próprio site com o provider `npm` do Astro, sem acesso à internet (`remote: false` em `astro.config.ts`) | Decisão 3                                              |
| Lint e formatação | Biome                                                                                                                                                           | —                                                      |
| Testes            | Vitest; Playwright + axe                                                                                                                                        | —                                                      |
| Node              | `.nvmrc` e `engines` do `package.json`                                                                                                                          | —                                                      |
| Hospedagem        | Cloudflare (entra na fase 8)                                                                                                                                    | Decisão 18                                             |

As versões exatas ficam só no `package.json` e no `package-lock.json`. Instale sempre com `npm ci`. Quem aprova mudança de dependência: `AGENTS.md`, seção "Só com ordem expressa do dono".

Vulnerabilidades conhecidas e aceitas: ver a decisão 19.

## 2. Estrutura

```text
.claude/            configuração do Claude Code e subagente de conformidade
.github/workflows/  CI
docs/               documentos do projeto (índice em docs/README.md)
src/
  components/       topo com o menu, hero, barra fixa de contato e botão do WhatsApp
  content/          todo texto do site, em arquivos .ts tipados
  data/             dados do profissional (nome, profissão, CRO) e do contato (WhatsApp)
  layouts/          layout base (head, noindex, identificação no rodapé)
  pages/            rotas e o favicon gerado (favicon.svg.ts)
  scripts/          o pouco TypeScript do site (menu.ts)
  styles/           tokens, foco e movimento (global.css) e paleta (cores.ts)
tests/
  compliance/       regras CFO/CRO aplicadas ao HTML de dist/
  e2e/              Playwright + axe
  unit/             Vitest
```

Previsto para as próximas fases, só quando for preciso:

- `src/components/`: as seções da fase 5;
- `public/`: `robots.txt` e `_headers` (fase 6), `llms.txt` (fase 8).

## 3. Contratos de comportamento

- Sem JavaScript, ou com "reduzir movimento", todo o conteúdo aparece e todo link funciona. O menu do celular é um `<dialog>` que o próprio HTML abre e fecha (`command`, `commandfor` e `closedby="any"`). `src/scripts/menu.ts` só fecha o menu ao tocar num link e faz o papel desses atributos em navegador antigo.
- A barra fixa de contato, quando escondida, fica com `visibility: hidden`: fora do toque, do Tab e do leitor de tela, sem JavaScript. No celular e no tablet, a página reserva o pé da tela (`scroll-padding-bottom`) para a barra não cobrir o elemento com foco (WCAG 2.2, 2.4.11).
- Todo link do WhatsApp sai de `linkWhatsApp()` (`src/data/contato.ts`), só com a mensagem neutra e `rel="noopener noreferrer"`. Um teste de conformidade barra qualquer outro.
- O botão do WhatsApp aceita o toque desde o primeiro quadro, mesmo enquanto entra com a abertura do hero (decisão 12).
- Não existe tela de carregamento (decisão 12).
- Nenhum texto do site fica dentro de componente: ele vem de `src/content/` (a partir da fase 5) ou de `src/data/`. Exceção até a fase 5: o título e a descrição provisórios de `src/pages/index.astro`, que mudam quando as seções entrarem.
- Toda página usa o layout base, que garante o `noindex` e a identificação do profissional.

## 4. Orçamentos e metas

O Lighthouse segue a decisão 8. Além dele:

| Medida                    | Teto (bloqueia)    | Alvo                                              |
| ------------------------- | ------------------ | ------------------------------------------------- |
| JavaScript inicial (gzip) | 75 KB              | Menos de 20 KB, sem contar o three.js sob demanda |
| CSS (gzip)                | 10 KB              | —                                                 |
| Imagem                    | 200 KB por arquivo | WebP ou AVIF por `astro:assets`                   |
| LCP, celular 4G           | 2,5 s              | 2,0 s                                             |
| CLS                       | 0,1                | 0,05                                              |
| INP                       | 200 ms             | 200 ms                                            |

Medido na fase 4 (22/12/2026, build de produção): JavaScript inicial de 0,3 KB com gzip (só o script do menu, embutido no HTML) e CSS de 4,3 KB com gzip. Um teste e2e barra JavaScript inicial a partir de 20 KB sem compressão.

Medição: build de produção, 3 rodadas, vale a mediana. Perfis de celular (4G lento, CPU 4×) e de desktop. Cada medição fica registrada com data, máquina e condições. O SEO é medido num build indexável, porque o `noindex` derruba essa nota de propósito. O Lighthouse entra no CI na fase 6.

## 5. Segurança

- Nenhum segredo no repositório. Variáveis de ambiente só no CI ou no servidor; `.env` está no `.gitignore`, e nenhuma IA lê esse arquivo, por nenhum meio.
- Terceiros: a regra está em `docs/COMPLIANCE.md` §1. Na prática, nenhum script, fonte, imagem ou pedido a outro domínio; o WhatsApp é só um link.
- CSP (fase 6): `default-src 'self'`, sem `unsafe-inline`, `form-action 'none'`, `object-src 'none'`, `frame-ancestors 'none'`, com hash de todo script e estilo inline. O componente `<Font>` do Astro gera um `<style>` inline com os `@font-face`, e o script do menu sai embutido no HTML: os dois entram por hash.
- Cabeçalhos em `public/_headers` (fase 6): HSTS, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `X-Frame-Options: DENY`, `Permissions-Policy`, `Cross-Origin-Opener-Policy` e, enquanto o site estiver fechado, `X-Robots-Tag: noindex`. Os cabeçalhos são testados na prévia antes de valer.
- Links externos com `rel="noopener noreferrer"`.
- Nenhum HTML vindo de fora com `set:html`. O JSON-LD é escapado.
- Contas: 2FA no GitHub e na Cloudflare; domínio no nome do Dr. ou com acesso dele.

## 6. SEO

- O `noindex` vem de `indexavel` em `src/data/profissional.ts`. Quando pode mudar: decisão 21.
- Enquanto o site estiver fechado, `X-Robots-Tag: noindex` e nada de `Disallow: /` no `robots.txt`: o bloqueio impediria o robô de ler o `noindex`.
- Na publicação (fase 8): `site` no `astro.config.ts`, sitemap, JSON-LD `Dentist` com horários, `og:image`, `llms.txt`. Todos seguem as regras de `docs/COMPLIANCE.md`.

## 7. Testes

`npm run verify` roda, em ordem: lint (Biome), tipos (`astro check`), testes unitários, build, conformidade do HTML de `dist/` e testes no navegador (Playwright + axe WCAG 2.2 AA em 360, 768 e 1280 px).

Quem mudar comportamento escreve ou ajusta o teste junto. Quando uma tarefa está pronta: `AGENTS.md`, seção "Como trabalhar".

Os testes no navegador também conferem a paleta, as fontes, o favicon, os pares de cor proibidos e que a página inicial não faz pedido a outro domínio. Eles guardam um print da página em cada tamanho em `test-results/`, fora do git.

Previsto: Lighthouse no CI, projeto WebKit (Safari do iPhone), axe com movimento ligado, teste de pedidos a terceiros em todas as páginas e o modo de publicação `SITE_RELEASE=1` (regra em `docs/COMPLIANCE.md` §6).

## 8. Git, CI e publicação

- O CI (`.github/workflows/ci.yml`) roda `npm run verify` em todo push e pull request (decisão 10).
- O deploy sai só da `main`, depois do CI verde (decisão 10), e só com ordem expressa do dono (`AGENTS.md`). O deploy é configurado na fase 8.
- Finais de linha LF em todos os sistemas (`.gitattributes`), porque o Biome exige LF.

## 9. Evolução prevista, ainda não aprovada

O banco de dados futuro e as condições para ele entrar estão na decisão 18 e em `docs/COMPLIANCE.md` §7.7. Backend, banco de dados e autenticação não existem hoje.

**PROPOSTA** da IA, para quando o requisito for aprovado: na Cloudflare, isso pede uma parte de servidor ao lado do site estático, com autenticação do Dr. A escolha técnica é feita nessa hora.
