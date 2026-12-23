# Publicação

Fonte única do passo a passo para pôr o site no ar, cuidar dele e tirá-lo do ar. Escrito em 23/12/2026, antes da primeira publicação: os nomes dos menus da Cloudflare, do Registro.br e do Google podem ter mudado.

Nenhum passo daqui acontece sem ordem expressa do dono (`AGENTS.md`). A IA não cria conta, não digita senha e não compra domínio.

## 1. Como funciona

- O build gera arquivos prontos em `dist/`, e a Cloudflare só os entrega (`wrangler.jsonc`). Não há código no servidor. Esse tipo de pedido é gratuito e sem limite no plano gratuito.
- Publicar é apertar um botão no GitHub: Actions > **Publicar** > **Run workflow**, na `main` (`.github/workflows/publicar.yml`). O botão só aparece para quem escreve no repositório: hoje, só o dono. Merge na `main` não publica nada.
- O botão roda, nesta ordem: o CI inteiro; `montar`, o build de publicação, que falha se houver pendência (`docs/COMPLIANCE.md` §6) ou se faltar o endereço; `enviar`, o único que recebe a chave da Cloudflare; e `conferir`, que olha o site no ar. Se uma parte falha, as seguintes não rodam.
- O site vai ao ar em duas etapas. Primeiro fechado aos buscadores, com `noindex`, para conferir tudo no endereço de verdade (seção 6). Depois aberto (seção 7).

O `noindex` não esconde o site: quem tiver o link abre. Por isso as aprovações vêm antes também da primeira etapa.

## 2. Antes de publicar

- [ ] As aprovações de `docs/PENDENCIAS.md` §6 estão registradas, e as respostas que mudam texto já estão no site.
- [ ] Os quatro campos entre colchetes da política de privacidade estão preenchidos, e o advogado e o Dr. aprovaram essa versão. O prazo dos registros de acesso vem da documentação da Cloudflare, antes de existir conta, e é conferido de novo na seção 6.
- [ ] O build de publicação passa no computador, com o endereço de verdade: `SITE_RELEASE=1 SITE_URL=https://exemplo.com.br npm run build` (Git Bash) ou `$env:SITE_RELEASE=1; $env:SITE_URL="https://exemplo.com.br"; npm run build` (PowerShell; feche a janela depois, porque os dois valores ficam nela).
- [ ] As fases 7 e 8 estão na `main`, com o CI verde.
- [ ] O dono decidiu se o repositório fica público ou privado (`docs/PENDENCIAS.md` §2).
- [ ] O teste no celular foi feito (`docs/TESTE-CELULAR.md`).
- [ ] A revisão de segurança foi feita (`security-review`, no Claude Code), e as falhas do `npm audit` são só as da decisão 19.
- [ ] O domínio e as contas estão prontos (seções 3 a 5).
- [ ] O dono deu a ordem de publicar.

## 3. Domínio (o Dr., com a ajuda do dono)

O nome e a terminação ainda não foram decididos. As opções estão em `docs/PENDENCIAS.md` §2.

1. O Dr. cria a conta dele no [Registro.br](https://registro.br), com o CPF dele, e liga o **token** (verificação em duas etapas). O CPF do titular não pode ser trocado pela internet: confira antes de registrar.
2. Ele registra o domínio **direto no Registro.br**, sem provedor. Com um provedor, só o provedor muda o DNS.
3. Os contatos de titular, administrativo e cobrança ficam com o Dr. O contato **técnico** fica com o dono: basta para mudar o DNS.
4. Quem paga a renovação anota a data. Domínio vencido tira o site do ar.

O domínio não pode ser renomeado depois. Ele também é publicidade: use o nome do Dr., sem elogio e sem área de atuação (`docs/COMPLIANCE.md` §2 e §3).

## 4. Contas e acessos

| Conta                | De quem                                            | Quem mais entra                             |
| -------------------- | -------------------------------------------------- | ------------------------------------------- |
| Registro.br          | Dr.                                                | Dono, como contato técnico                  |
| Cloudflare           | **PROPOSTA** da IA: Dr., que contrata a Cloudflare | Dono, convidado em Manage Account > Members |
| GitHub               | Dono                                               | —                                           |
| Google (seções 7, 8) | Dr.                                                | Dono, convidado em cada ferramenta          |

- Todas com verificação em duas etapas. Cada pessoa guarda os próprios códigos de recuperação.
- Ninguém passa senha para o outro nem para a IA: o acesso é por convite.
- A lista com os e-mails de verdade fica na pasta de trabalho do dono, nunca neste repositório.

A proposta da conta da Cloudflare tem um motivo: o Dr. responde pelos dados dos visitantes, e assim o contrato é direto entre ele e a empresa que os trata. Se o advogado disser outra coisa, vale o que ele disser.

## 5. Cloudflare e GitHub, uma vez só (o dono)

**Domínio na Cloudflare**

1. **Onboard a domain**, com o plano Free. A Cloudflare mostra dois servidores de DNS.
2. No Registro.br, em DNS: confira que o DNSSEC está desligado e troque os servidores pelos dois da Cloudflare. Espere o domínio ficar **Active**.
3. Em DNS > Settings, ligue o DNSSEC na Cloudflare e copie o registro DS para o Registro.br.
4. Em SSL/TLS > Edge Certificates, ligue **Always Use HTTPS**.
5. Em DNS > Records, crie `A`, nome `www`, endereço `192.0.2.1`, **Proxied**. Em Rules, crie um **Redirect Rule** pelo modelo "Redirect from WWW to root", com código 301.
6. Se o domínio não vai mandar e-mail, impeça que alguém o use para isso: `TXT`, nome `@`, valor `v=spf1 -all`; e `TXT`, nome `_dmarc`, valor `v=DMARC1; p=reject`.

**O que fica desligado.** A Cloudflare pode pôr script, cookie ou relatório próprio nas páginas. O site promete não ter nada disso (decisão 15 e política de privacidade).

| Recurso                               | O que faz                                                            | Onde                        |
| ------------------------------------- | -------------------------------------------------------------------- | --------------------------- |
| Web Analytics                         | Põe um script de medição                                             | Web Analytics > Manage site |
| Bot Fight Mode                        | Põe script e grava cookie                                            | Security > Settings         |
| Email Address Obfuscation             | Põe script se a página tiver e-mail. Vem ligado                      | Security > Settings         |
| Network Error Logging                 | O navegador manda relatórios de erro para outro domínio              | Network                     |
| Rocket Loader                         | Troca o jeito de carregar os scripts                                 | Speed > Settings            |
| Bloqueio de robôs de IA no robots.txt | Acrescenta linhas ao `robots.txt`. O padrão, "Allow", não acrescenta | Security > Settings         |

A conferência da seção 6 acusa o que aparecer na página ou nos cabeçalhos. Ela não substitui esta lista: a Cloudflare pode tratar um navegador de outro jeito. O Speed Brain, que vem ligado, pode ficar: ele só adianta páginas do próprio site.

**Não ligue o repositório à Cloudflare** (Settings > Builds > Connect). Ela publicaria a `main` a cada envio, sem o modo de publicação e sem o botão, e poderia criar prévias públicas das outras branches, com texto que o Dr. não aprovou (decisão 16).

**GitHub**

1. Na Cloudflare, em Account API tokens, um administrador da conta (Super Administrator) cria um token pelo modelo **Edit Cloudflare Workers**, só para esta conta e este domínio.
2. No GitHub, em Settings > Secrets and variables > Actions:
   - **Secrets:** `CLOUDFLARE_API_TOKEN` e `CLOUDFLARE_ACCOUNT_ID`;
   - **Variables:** `SITE_URL`, com o endereço completo e sem barra no fim, como `https://exemplo.com.br`.

O token publica qualquer coisa no lugar do site: ele nunca vai para um arquivo, uma mensagem ou a IA. Criar a variável `SITE_URL` também liga a vigilância (seção 9), que acusa falha até o site entrar no ar.

## 6. Primeira publicação, fechada aos buscadores

1. O dono aperta **Publicar**. A última parte, `conferir`, falha desta vez, porque o domínio ainda não aponta para o site.
2. Na Cloudflare: Workers & Pages > `site-dr-nicolas` > Settings > Domains & Routes > Add > **Custom Domain**, com o domínio sem `www`. A partir daqui o endereço é público: o certificado entra numa lista aberta.
3. No GitHub, na mesma execução, use **Re-run failed jobs**. Agora `conferir` precisa passar.
4. No computador, repita e meça:

```bash
npm run test:publicacao -- https://exemplo.com.br
npm run test:desempenho -- https://exemplo.com.br
```

5. Confira à mão, no celular:
   - [ ] o botão abre a conversa com o número certo, com a mensagem neutra;
   - [ ] o link mandado no WhatsApp mostra a imagem, o nome e a descrição;
   - [ ] a política de privacidade diz o que a Cloudflare faz de verdade (`docs/PENDENCIAS.md` §5).
6. No Chrome do computador, abra o site com F12: em Network só há pedidos ao próprio domínio, e em Application > Cookies não há nenhum.

`npm run test:publicacao` só lê páginas públicas. Ele confere: páginas e código 404; endereço de cada página; `noindex`; os cabeçalhos de `public/_headers`; cookies; scripts que não são do site; compressão; imagem da prévia; `robots.txt` e mapa; e os desvios de `http`, de `www` e da barra final.

## 7. Abrir aos buscadores (decisão 21)

Só com a aprovação escrita do Dr. e do CRO registrada em `docs/PENDENCIAS.md` §6.

1. Numa branch: `indexavel = true` em `src/data/profissional.ts` e a linha `X-Robots-Tag` fora de `public/_headers`. Um teste cobra os dois juntos. O `sitemap.xml` e o `llms.txt` passam a existir sozinhos.
2. Merge na `main` e **Publicar**. `conferir` agora cobra o contrário: nenhum `noindex` e o mapa no lugar.
3. No [Google Search Console](https://search.google.com/search-console), crie uma propriedade do tipo **Domínio**. O Google pede um registro `TXT`, que entra em DNS > Records, na Cloudflare. Depois, envie `sitemap.xml` em Sitemaps.

O Google pode levar de alguns dias a algumas semanas para mostrar o site.

## 8. Perfil da Empresa no Google (o Dr.)

O perfil também é publicidade: vale tudo o que vale para o site.

- **Quando:** por precaução, só depois da resposta do CRO-SP sobre avaliações (`docs/COMPLIANCE.md` §4), porque o perfil mostra a nota e os comentários do público.
- **Se dá para criar:** sim, se o Dr. recebe o público num lugar que o Google possa verificar, no horário informado. Escritório virtual não vale. Se ele só atende no endereço do paciente, confira antes: a regra do Google não é clara para profissional liberal. Depende da resposta à pergunta 5 (`docs/PENDENCIAS.md` §3).
- **Nome e categoria:** o nome do perfil é só o nome dele. A categoria é só "Dentista", nunca uma especialidade.
- **Descrição:** traz o nome, "cirurgião-dentista" e o CRO, e "clínico geral" vem antes de qualquer tratamento (`docs/COMPLIANCE.md` §1 a §3).
- **Horário:** se ele só atende com hora marcada, o Google pede que o perfil não mostre horário.
- **Avaliações:** ao responder uma, nunca confirme que a pessoa é paciente.

## 9. Rotina

- **Vigilância:** a cada 6 horas, `.github/workflows/vigiar.yml` confere o site no ar. Se algo falhar, o GitHub avisa por e-mail quem criou o arquivo, se os avisos de Actions estiverem ligados em Settings > Notifications. Ele compara o site com a `main`: mudança na `main` que ainda não foi publicada pode aparecer como falha. Num repositório público, o GitHub desliga a vigilância depois de 60 dias sem atividade; ela é religada em Actions > Vigiar.
- **Uma vez por mês:** abra o site no celular e toque no botão; rode `npm audit` e `npm outdated`; veja se a vigilância continua ligada; confira a data de renovação do domínio. Atualizar dependência pede a ordem do dono.
- **Mudança de texto:** o texto novo volta a ser `PENDENTE` até a aprovação (decisão 16). Depois do merge, aperte **Publicar** de novo.

## 10. Se algo der errado

| O que aconteceu                                               | O que fazer                                                                                                                                                                                                                                                                                                                                |
| ------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Página quebrada ou fora do ar depois de publicar              | **Voltar a versão:** Workers & Pages > `site-dr-nicolas` > Deployments > três pontos na versão anterior > Rollback. Depois, corrija a `main`. Nunca volte para uma versão que saiu do ar por causa de texto, número ou dado                                                                                                                |
| Texto não aprovado ou número errado                           | **Tirar do ar:** Workers & Pages > `site-dr-nicolas` > Settings > Domains & Routes > remova o domínio. Corrija, peça de novo a aprovação do Dr. (decisão 16), publique e só então ligue o domínio outra vez                                                                                                                                |
| Notificação do CRO                                            | Avise o Dr. no mesmo dia e anote o prazo. Antes de mudar qualquer coisa, guarde a notificação e uma cópia da página, com a data, fora deste repositório. Depois tire do ar o que ela aponta, também no Instagram e no Perfil da Empresa. Quem responde é o Dr., ou um advogado com procuração. O processo é sigiloso: nada dele entra aqui |
| Dado de paciente ou outro dado pessoal exposto                | Siga a seção 10.1                                                                                                                                                                                                                                                                                                                          |
| `conferir` acusa cookie, script de fora ou cabeçalho faltando | Desligue o recurso da Cloudflare (seção 5) e repita a conferência                                                                                                                                                                                                                                                                          |
| O site abre no navegador, mas `conferir` recebe 403 em tudo   | A Cloudflare barrou o verificador. Rode `npm run test:publicacao` no computador. Se lá passar, o bloqueio é só ao robô do GitHub: veja o motivo em Security > Analytics                                                                                                                                                                    |
| Token da Cloudflare exposto                                   | Apague o token na Cloudflare, crie outro e troque o segredo no GitHub                                                                                                                                                                                                                                                                      |

O navegador de quem já visitou o site só o abre por `https` durante 1 ano (HSTS). Não troque a hospedagem por uma sem `https`.

### 10.1 Dado pessoal exposto

1. Anote a hora e avise o Dr. na hora: ele pode ter só 3 dias úteis para avisar a ANPD e as pessoas (`docs/COMPLIANCE.md` §7.5).
2. Guarde uma cópia da página fora deste repositório e tire o site do ar, como na tabela.
3. Se o dado passou pelo GitHub, apagar do arquivo não basta: ele continua no histórico. Deixe o repositório privado, reescreva o histórico e peça ao suporte do GitHub que apague as cópias dele, sem escrever o dado no pedido. O que outra pessoa já copiou não volta.
4. A Cloudflare guarda as 100 últimas versões do site. Apague o Worker `site-dr-nicolas` e publique de novo quando o site estiver limpo.
5. Se o Google já mostrava a página, peça a remoção no Search Console. Ela dura cerca de 6 meses: o que resolve de vez é a página sem o dado.
6. Siga o plano de incidentes do Dr. e registre o que houve, mesmo sem aviso a ninguém. O registro fica guardado por 5 anos, no mínimo.

## 11. O que ainda não foi testado

Não existe conta nem domínio. Por isso o envio para a Cloudflare nunca rodou. O que foi feito: `wrangler.jsonc` e os arquivos do GitHub Actions passaram nos esquemas oficiais; o site publicado foi montado com um endereço de exemplo e testado num servidor que imita as regras da Cloudflare (`tests/compliance/publicacao.test.ts`); e `npm run test:publicacao` foi provado com falhas simuladas.

O envio baixa o `wrangler` 4.177.0 na hora, só no GitHub, sem entrar no `package.json`. **PROPOSTA** da IA: se o dono preferir travar também as dependências dele, o `wrangler` entra como dependência de desenvolvimento.

## 12. Fontes

Consultadas em 23/12/2026.

- Cloudflare: [arquivos estáticos e preço](https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/), [cabeçalhos](https://developers.cloudflare.com/workers/static-assets/headers/), [domínio próprio](https://developers.cloudflare.com/workers/configuration/routing/custom-domains/), [GitHub Actions](https://developers.cloudflare.com/workers/ci-cd/external-cicd/github-actions/), [voltar versão](https://developers.cloudflare.com/workers/versions-and-deployments/rollbacks/), [repositório ligado](https://developers.cloudflare.com/workers/ci-cd/builds/), [prévias](https://developers.cloudflare.com/workers/previews/), [adicionar domínio](https://developers.cloudflare.com/fundamentals/manage-domains/add-site/), [DNSSEC](https://developers.cloudflare.com/dns/dnssec/), [membros](https://developers.cloudflare.com/fundamentals/manage-members/manage/), [www](https://developers.cloudflare.com/rules/url-forwarding/examples/redirect-www-to-root/), [Web Analytics](https://developers.cloudflare.com/web-analytics/get-started/), [Bot Fight Mode](https://developers.cloudflare.com/bots/get-started/bot-fight-mode/), [e-mail escondido](https://developers.cloudflare.com/waf/tools/scrape-shield/email-address-obfuscation/), [relatórios de erro](https://developers.cloudflare.com/network-error-logging/get-started/), [robôs de IA](https://developers.cloudflare.com/bots/additional-configurations/block-ai-bots/).
- Registro.br: [quem pode registrar](https://registro.br/ajuda/registro-de-novos-dominios/quem-pode-registrar/), [contatos do domínio](https://registro.br/ajuda/gerenciamento-de-conta/dados-de-dominio/), [DNS](https://registro.br/ajuda/gerenciamento-de-conta/dns/), [token](https://registro.br/ajuda/gerenciamento-de-conta/token/), [preço](https://registro.br/ajuda/pagamento-de-dominio/).
- GitHub: [execuções agendadas](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows), [avisos](https://docs.github.com/en/actions/concepts/workflows-and-actions/notifications-for-workflow-runs), [apagar dado do histórico](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/removing-sensitive-data-from-a-repository).
- Google: [propriedade do Search Console](https://support.google.com/webmasters/answer/9008080?hl=pt-BR), [tempo de indexação](https://developers.google.com/search/docs/crawling-indexing/ask-google-to-recrawl?hl=pt-br), [regras do Perfil da Empresa](https://support.google.com/business/answer/3038177?hl=pt-BR), [remover página da busca](https://support.google.com/webmasters/answer/9689846?hl=pt-BR).
- CRO-SP: [perguntas sobre denúncia e processo ético](https://cdn.crosp.org.br/content/faq_comissao_de_etica_crosp.pdf), itens 5 e 12.
- E-mail: [domínio que não manda e-mail](https://www.gov.uk/guidance/protect-domains-that-dont-send-email), do governo britânico.
