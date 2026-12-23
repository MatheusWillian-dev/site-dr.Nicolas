# Arquitetura

Fonte única da parte técnica: stack, estrutura, orçamentos, contratos de comportamento, segurança, testes e publicação. As decisões citadas pelo número estão em `docs/DECISOES.md`.

## 1. Stack

| Camada            | Escolha                                                                                                                                                         | Base                                                                          |
| ----------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| Framework         | Astro, saída estática (SSG), sem SSR                                                                                                                            | Decisão 14; saída estática: plano, "Stack recomendada"                        |
| Linguagem         | TypeScript estrito                                                                                                                                              | Decisão 14                                                                    |
| Estilo            | Tailwind CSS v4, pelo plugin do Vite                                                                                                                            | Decisão 14                                                                    |
| Interatividade    | TypeScript simples, sem React nem outro framework                                                                                                               | Decisão 5                                                                     |
| Animação          | CSS primeiro; three.js só para o efeito da decisão 5, carregado sob demanda                                                                                     | Decisões 5 e 11                                                               |
| Fontes            | Fraunces e Inter: pacotes do Fontsource, servidos pelo próprio site com o provider `npm` do Astro, sem acesso à internet (`remote: false` em `astro.config.ts`) | Decisão 3                                                                     |
| Lint e formatação | Biome                                                                                                                                                           | —                                                                             |
| Testes            | Vitest; Playwright + axe; Lighthouse                                                                                                                            | —                                                                             |
| Node              | `.nvmrc` e `engines` do `package.json`                                                                                                                          | —                                                                             |
| Hospedagem        | Cloudflare, no Workers com arquivos estáticos (`wrangler.jsonc`), sem código no servidor. Ainda não publicado                                                   | Decisão 18; o modo de publicar é **PROPOSTA** da IA (`docs/PENDENCIAS.md` §2) |

As versões exatas ficam só no `package.json` e no `package-lock.json`. Instale sempre com `npm ci`. Quem aprova mudança de dependência: `AGENTS.md`, seção "Só com ordem expressa do dono".

Vulnerabilidades conhecidas e aceitas: ver a decisão 19.

## 2. Estrutura

```text
.claude/            configuração do Claude Code e subagente de conformidade
.github/workflows/  CI, publicação (publicar.yml, só pelo botão) e vigilância do site no ar (vigiar.yml)
docs/               documentos do projeto (índice em docs/README.md)
ferramentas/        gera a imagem da prévia do link
public/             _headers (cabeçalhos da Cloudflare) e a imagem da prévia do link
src/
  components/       topo com o menu, hero, seções da página inicial, rodapé, barra fixa e botão do WhatsApp
  content/          todo texto do site, em arquivos .ts tipados (um por página ou parte)
  data/             dados do profissional (nome, profissão, CRO) e do contato (WhatsApp, Instagram)
  integracoes/      modo de publicação SITE_RELEASE=1 (release.ts) e endereço do site SITE_URL (endereco.ts)
  layouts/          layout base (head, noindex, rodapé com a identificação)
  pages/            página inicial, política de privacidade e 404; gerados: favicon, robots.txt, llms.txt e mapa do site
  scripts/          o pouco TypeScript do site (menu.ts e tratamentos.ts)
  seo/              dados estruturados, imagem da prévia do link e lista de páginas
  styles/           tokens, foco e movimento (global.css) e paleta (cores.ts)
tests/
  compliance/       regras CFO/CRO aplicadas a dist/ e ao site como sai na publicação
  desempenho/       Lighthouse, INP e tamanhos, contra os limites da seção 4
  e2e/              Playwright + axe
  publicacao/       verificador do site no ar
  unit/             Vitest
wrangler.jsonc      publicação na Cloudflare
```

## 3. Contratos de comportamento

- Sem JavaScript, ou com "reduzir movimento", todo o conteúdo aparece e todo link funciona. O menu do celular é um `<dialog>` que o próprio HTML abre e fecha (`command`, `commandfor` e `closedby="any"`). `src/scripts/menu.ts` só fecha o menu ao tocar num link e faz o papel desses atributos em navegador antigo.
- A barra fixa de contato, quando escondida, fica com `visibility: hidden`: fora do toque, do Tab e do leitor de tela, sem JavaScript. No celular e no tablet, a página reserva o pé da tela (`scroll-padding-bottom`) para a barra não cobrir o elemento com foco (WCAG 2.2, 2.4.11).
- Todo link do WhatsApp sai de `linkWhatsApp()` (`src/data/contato.ts`), só com a mensagem neutra e `rel="noopener noreferrer"`. Um teste de conformidade barra qualquer outro.
- O botão do WhatsApp aceita o toque desde o primeiro quadro, mesmo enquanto entra com a abertura do hero (decisão 12).
- Não existe tela de carregamento (decisão 12).
- Nenhum texto do site fica dentro de componente: ele vem de `src/content/` ou de `src/data/`.
- Todos os cartões de tratamento e as Dúvidas abrem no lugar, com `<details>` (decisão 24), sem JavaScript. Nas Dúvidas, abrir uma pergunta fecha a outra (`name` no `<details>`).
- `src/scripts/tratamentos.ts` só melhora os cartões: no carrossel, traz para a tela o cartão com o foco do teclado ou recém-aberto; em qualquer tamanho, o botão tocado fica na mesma altura quando o cartão abre ou fecha.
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

Um teste e2e também barra JavaScript inicial a partir de 20 KB sem compressão.

Medição: build de produção, 3 rodadas, vale a mediana. Perfis de celular (4G lento, CPU 4×) e de desktop. Cada medição fica registrada com data, máquina e condições. Quem mede é `npm run test:desempenho`, sobre `dist/`, e o CI repete a cada envio (seção 8).

- **SEO:** com o site fechado, o `noindex` derruba essa nota de propósito. O script tira da conta só a checagem `is-crawlable`, a única que ele afeta: a nota é a de um build indexável, sem que exista um.
- **INP:** o Lighthouse não o mede ao abrir a página. O script toca no menu, num cartão e numa pergunta, com a CPU freada até a velocidade de um celular médio. A freada dá picos ao acaso, de até 456 ms, em toques diferentes a cada rodada; sem ela, o pior toque isolado levou 96 ms. Por isso vale a mediana de cada toque em 5 rodadas, e o INP é o pior deles. O teste em celular real é manual (`docs/TESTE-CELULAR.md`).
- **Local e CI:** a prévia local serve sem compressão, então os tempos de carregamento reais tendem a ser menores.

Antes e depois da fase 6, com o mesmo script, em 22/12/2026. "Antes" é o commit `763fd1c`, o fim da fase 5. Condições: Windows 11, 12 núcleos, índice de velocidade 745 e 741, Node 26.13.0, Chromium 160.

| Medida                                       | Antes        | Depois       | Limite     |
| -------------------------------------------- | ------------ | ------------ | ---------- |
| Desempenho no celular: inicial e privacidade | 98 e 99      | 99 e 99      | 85 ou mais |
| Desempenho no desktop: inicial e privacidade | 100 e 100    | 100 e 100    | 90 ou mais |
| Acessibilidade, boas práticas e SEO          | 100          | 100          | 95 ou mais |
| LCP no celular: inicial e privacidade        | 916 e 769 ms | 892 e 767 ms | 2,5 s      |
| LCP no desktop: inicial e privacidade        | 238 e 226 ms | 239 e 213 ms | 2,5 s      |
| CLS no celular: ao abrir e em uso            | 0,002 e 0    | 0,002 e 0    | 0,1        |
| INP no celular                               | 112 ms       | 96 ms        | 200 ms     |
| JavaScript inicial, com gzip                 | 0,7 KB       | 0,7 KB       | 75 KB      |
| CSS, com gzip, contando o embutido no HTML   | 6,9 KB       | 6,9 KB       | 10 KB      |
| Maior imagem (o site ainda não tem foto)     | 1,1 KB       | 1,1 KB       | 200 KB     |

As diferenças são variação de medida: fora a CSP, as páginas são as mesmas. Dois itens do plano não mudaram nada. As fontes já eram enxutas: 3 arquivos, só com o alfabeto latino, 64 KB no total. E um sprite de ícones não reduz o HTML comprimido (9,50 KB sem ele e 9,54 KB com ele).

## 5. Segurança

- Nenhum segredo no repositório. Variáveis de ambiente só no CI ou no servidor; `.env` está no `.gitignore`, e nenhuma IA lê esse arquivo, por nenhum meio.
- Terceiros: a regra está em `docs/COMPLIANCE.md` §1. Na prática, nenhum script, fonte, imagem ou pedido a outro domínio; o WhatsApp é só um link.
- CSP: `default-src 'self'`, `base-uri 'none'`, `object-src 'none'` e `form-action 'none'`, sem `unsafe-inline`. O Astro põe a política num `<meta>` de cada página (`security.csp` em `astro.config.ts`), com o hash de todo script e estilo embutido: os `@font-face` do componente `<Font>` e os scripts do menu e dos cartões. Num `<meta>` ela só vale para o que vem depois: um teste cobra que nenhum script venha antes. `frame-ancestors 'none'` não vale em `<meta>` e vai no cabeçalho.
- Consequência da CSP: atributo `style=""`, `onclick=""` e `<style>` criado por script são barrados. Use classes e `addEventListener`.
- Cabeçalhos em `public/_headers`, no formato da Cloudflare: HSTS de 1 ano, `X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer`, `X-Frame-Options: DENY`, `Permissions-Policy` sem câmera, microfone, localização e pagamento, `Cross-Origin-Opener-Policy: same-origin` e, enquanto o site estiver fechado, `X-Robots-Tag: noindex`. Os arquivos de `/_astro/` ficam guardados no navegador por 1 ano, porque o nome muda junto com o conteúdo.
- O HSTS sai sem subdomínios e sem pré-carregamento até o domínio estar definido e estável (fase 8).
- O `astro preview` não lê `public/_headers`. Um teste no navegador serve o site com esses cabeçalhos e confere que nada quebra. No ar, quem confere é `npm run test:publicacao` (seção 7).
- Links externos com `rel="noopener noreferrer"`.
- Nenhum HTML vindo de fora com `set:html`. O JSON-LD é escapado e fica no corpo da página, depois da CSP.
- Contas, domínio e chaves de publicação: `docs/PUBLICACAO.md` §3 a §5. A chave da Cloudflare só existe no passo do envio, no GitHub.

## 6. SEO

- O `noindex` vem de `indexavel` em `src/data/profissional.ts`. Quando pode mudar: decisão 21.
- Enquanto o site estiver fechado, `X-Robots-Tag: noindex` e nada de `Disallow: /` no `robots.txt`: o bloqueio impediria o robô de ler o `noindex`.
- Quando `indexavel` mudar, o `X-Robots-Tag` sai de `public/_headers`. Um teste cobra os dois juntos.
- O endereço final vem da variável `SITE_URL`: só `https` e o domínio. Outro formato derruba o build. Sem ela (`npm run dev`, `npm run verify` e o CI), nada do site cita um endereço.
- Com ela, cada página, menos a 404, diz o próprio endereço (`canonical`) e tem a prévia do link (`og:*`). A inicial ganha os dados estruturados (JSON-LD `WebSite` e `Person`). O `sitemap.xml` e o `llms.txt` só saem com o site aberto: os dois chamam robôs para ler.
- Os dados estruturados dizem quem é o Dr., sem telefone, e-mail, Instagram, preço, endereço nem horário (`src/seo/dados-estruturados.ts`). O tipo `Dentist` do schema.org é um estabelecimento, e o Google só monta o quadro de empresa local com endereço: os três entram juntos, se o Dr. disser onde atende e autorizar.
- O `llms.txt` traz os textos do site em Markdown, com a indicação e os riscos de cada tratamento. Ele, a prévia e os dados estruturados saem de `src/content/` e `src/data/`: não existe texto escrito duas vezes.
- A imagem da prévia (`public/imagem-do-link.png`) sai de `npm run imagem-do-link`, com as cores, as fontes e o monograma do site. Gere de novo se o nome, a profissão, o CRO ou a paleta mudar.

## 7. Testes

`npm run verify` roda, em ordem: lint (Biome), tipos (`astro check`), testes unitários, build, conformidade do HTML de `dist/` e testes no navegador (Playwright + axe WCAG 2.2 AA em 360, 768 e 1280 px).

Quem mudar comportamento escreve ou ajusta o teste junto. Quando uma tarefa está pronta: `AGENTS.md`, seção "Como trabalhar".

Os testes no navegador também conferem a paleta, as fontes, o favicon, os pares de cor proibidos e que a página inicial não faz pedido a outro domínio. Eles guardam um print da página em cada tamanho em `test-results/`, fora do git.

As páginas novas (política de privacidade e 404) também passam pelo axe, pelo teste de pedidos a outro domínio e pelo de pares de cor proibidos.

O axe roda com o movimento ligado, depois de a abertura do hero terminar.

`tests/e2e/seguranca.spec.ts` usa cada página como um visitante e confere que ela não gera erro, cookie, armazenamento no navegador nem pedido a outro domínio, e que a CSP barra um script que não é do site.

O motor do Safari (WebKit), com o perfil de um iPhone, roda só no CI. No Windows com o Smart App Control ligado ele não abre, porque o Playwright o distribui sem assinatura: não desligue essa proteção por causa do teste. Em Mac ou Linux, `WEBKIT=1` liga o projeto também na sua máquina. Ele não substitui o teste num iPhone de verdade (`docs/TESTE-CELULAR.md`).

`npm run test:desempenho` fica fora do `verify`, porque outros testes ao lado mudariam os tempos. Rode com o computador livre.

O site como sai na publicação é montado com um endereço de exemplo, fechado e aberto aos buscadores, e passa pelas mesmas regras de conformidade (`tests/compliance/publicacao.test.ts`).

Com o site no ar, `npm run test:publicacao -- https://endereço` confere páginas, cabeçalhos, cookies, scripts, prévia do link, `robots.txt`, mapa e desvios. `npm run test:desempenho -- https://endereço` mede o desempenho de lá.

Modo de publicação (regra em `docs/COMPLIANCE.md` §6): o build falha enquanto houver pendência. Ele não entra no `verify`, porque falha de propósito até o Dr. validar tudo.

```bash
SITE_RELEASE=1 SITE_URL=https://exemplo.com.br npm run build                # Git Bash, Linux, macOS
```

```powershell
$env:SITE_RELEASE=1; $env:SITE_URL="https://exemplo.com.br"; npm run build  # PowerShell
```

## 8. Git, CI e publicação

- O CI (`.github/workflows/ci.yml`) roda dois trabalhos em todo push e pull request (decisão 10): `verify`, com o WebKit, e `desempenho`, com os limites da seção 4. O merge espera os dois.
- O deploy sai só da `main`, depois do CI verde (decisão 10), por um botão do GitHub que só aparece para quem escreve no repositório: hoje, só o dono. Passo a passo: `docs/PUBLICACAO.md`.
- Finais de linha LF em todos os sistemas (`.gitattributes`), porque o Biome exige LF.

## 9. Evolução prevista, ainda não aprovada

O banco de dados futuro e as condições para ele entrar estão na decisão 18 e em `docs/COMPLIANCE.md` §7.7. Backend, banco de dados e autenticação não existem hoje.

**PROPOSTA** da IA, para quando o requisito for aprovado: na Cloudflare, isso pede uma parte de servidor ao lado do site estático, com autenticação do Dr. A escolha técnica é feita nessa hora.
