# Teste no celular de verdade

Roteiro do dono para a fase 7. Os testes automáticos já cobrem o Chromium em 360, 768 e 1280 px e, no CI, o motor do Safari. Eles não cobrem o toque do dedo, o brilho do sol na tela, o aplicativo do WhatsApp nem um leitor de tela lendo de verdade. Este roteiro cobre.

Leva uns 20 minutos por celular. O ideal é um Android e um iPhone.

## 1. Como abrir o site no celular

O celular e o computador precisam estar no mesmo Wi-Fi.

1. No PowerShell, na pasta do projeto, rode:

   ```powershell
   npm run build
   npm run preview -- --host
   ```

2. O terminal mostra um endereço em `Network`, como `http://192.168.0.10:4321/`. Digite esse endereço no navegador do celular, com `http://` na frente.
3. No fim do teste, volte ao terminal e aperte `Ctrl+C`.

Enquanto o comando está aberto, qualquer pessoa no mesmo Wi-Fi pode abrir o site. Faça o teste em casa, não numa rede pública.

Se a página não abrir, confira primeiro se os dois estão no mesmo Wi-Fi. O Windows também pode estar bloqueando a entrada: não desligue o firewall por causa do teste.

## 2. Roteiro

Marque o que passou. Se algo falhar, tire um print e anote em que celular foi.

**Primeira tela**

- [ ] A página abre sem demora, e o título aparece inteiro
- [ ] O botão "Agendar avaliação" aparece na primeira tela, ou basta rolar um pouco
- [ ] O texto se lê bem no sol, com o brilho normal

**Navegação**

- [ ] Ao rolar, a barra "Fale com o Dr. Nicolas" aparece embaixo e não cobre o rodapé no fim da página
- [ ] O menu abre e fecha pelo "Fechar", tocando fora dele e ao escolher um item
- [ ] Cada item do menu leva ao lugar certo, com o título da seção à vista
- [ ] A página não anda para os lados

**Tratamentos**

- [ ] Os cartões deslizam com o dedo e param encaixados
- [ ] "Entender o tratamento" abre o cartão no lugar, e o texto se lê inteiro
- [ ] Ao fechar, a tela não pula

**Dúvidas, contato e rodapé**

- [ ] Abrir uma pergunta fecha a outra
- [ ] O botão do Instagram abre o perfil certo
- [ ] A política de privacidade abre pelo rodapé, e dá para voltar ao início

**WhatsApp**

- [ ] O botão abre o aplicativo do WhatsApp. Hoje o número é provisório, e o WhatsApp avisa que ele não existe
- [ ] Com o número verdadeiro do Dr., a conversa abre com a mensagem "Olá, vim pelo site e gostaria de informações." já escrita

**Outras condições**

- [ ] Com o celular deitado, tudo aparece e o botão funciona
- [ ] Com a letra do sistema no tamanho máximo, nenhum texto fica cortado
- [ ] Com o modo escuro do sistema ligado, o texto continua fácil de ler. O site não tem versão escura, e alguns navegadores escurecem a página por conta própria
- [ ] Com "reduzir movimento" ligado, o site abre sem animação e nada some

## 3. Leitor de tela

O plano pede uma rodada com um leitor de tela antes de publicar. No Android é o TalkBack, em Configurações, Acessibilidade. No iPhone é o VoiceOver, em Ajustes, Acessibilidade.

Com o leitor ligado, um toque só fala o item, e dois toques o abrem. Deslize o dedo para a direita para passar ao próximo item.

- [ ] O botão do topo é lido como "Abrir menu"
- [ ] O título é lido como "Um plano para o seu sorriso, feito com você."
- [ ] O botão principal é lido como "Agendar avaliação pelo WhatsApp"
- [ ] Os títulos das seções são lidos nesta ordem: "Quem vai cuidar de você", "Tratamentos", "Como é a primeira consulta", "Dúvidas frequentes" e "Fale com o Dr. Nicolas"
- [ ] Cada cartão diz o nome do tratamento, como "Entender o tratamento: Implantes dentários", e avisa se está aberto ou fechado
- [ ] Os passos da primeira consulta são lidos como lista, com o número de cada um
- [ ] Os horários são lidos depois do título "Horários de atendimento", que só existe para o leitor de tela
- [ ] Com o menu aberto, o leitor não sai dele; ao fechar, ele volta ao botão do menu
- [ ] O espaço da foto não é lido

## 4. Resultados

| Data | Celular e sistema | Navegador | Roteiro | Leitor de tela | O que falhou |
| ---- | ----------------- | --------- | ------- | -------------- | ------------ |
| —    | —                 | —         | —       | —              | —            |

Quando os dois celulares passarem, registre a aprovação em `docs/PENDENCIAS.md` §6.
