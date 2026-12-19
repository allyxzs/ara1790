# ARA 1790 — Arena MoveBreak

[![Licença: MIT](https://img.shields.io/badge/License-MIT-a3e635.svg)](LICENSE)

[English](README.md) · **Português** · [Español](README.es.md)

Mexa-se, jogue, repita. Uma arenazinha para **esporte, jogo e pausas de movimento** — parte da família ARA 17xx *Esporte, Jogo & Movimento*.

![Print do ARA 1790](assets/screenshot.svg)

![Animação do ARA 1790](assets/animated.svg)

> As imagens acima são as versões em SVG guardadas neste repositório. As versões em PNG/GIF são geradas localmente com `python3 tools/generate_media.py`.

## O que ele faz

- **Pausa de movimento** — escolha 1, 3 ou 5 minutos e siga o boneco animado em polichinelos, agachamentos, círculos com os braços, marcha, passos laterais e alongamento, com descansos no meio.
- **Jogo de reação** — alvos aparecem na arena por 30 segundos. Acertos rápidos e combos valem mais, e os alvos somem mais rápido conforme o jogo avança.
- **Meu progresso** — minutos de movimento hoje/no total, pausas completadas, meta diária de 10 minutos e seu recorde do jogo, salvos só no seu navegador.
- **Trilíngue** — interface completa em **inglês (padrão), português e espanhol**, com seletor de idioma e preferência salva.
- **Local-first e privado** — sem conta, sem telemetria, nada sai do seu navegador. Apague seus dados quando quiser na aba Progresso.

## Como rodar

Abra o `index.html` no navegador, ou sirva a pasta:

```bash
npm start
# abra http://localhost:8000
```

No GitHub Pages: **Settings → Pages → branch `main`, pasta `/ (root)`**, e abra o link que o GitHub mostrar.

## Testes

Testes reais com o runner embutido do Node, sem dependências:

```bash
npm test
```

13 testes cobrem o planejador de pausas, pontuação, posição/tempo dos alvos, progresso da meta, junção de estatísticas e o contrato de i18n: toda string existe, não está vazia, mantém os mesmos placeholders e fica curta o bastante para o mobile nos **três idiomas**. Um workflow do GitHub Actions para a mesma suíte está pronto em `.github/workflows/ci.yml` na pasta do projeto; ele precisa ser adicionado uma vez pela interface web do GitHub, porque a integração de publicação não escreve arquivos de workflow.

## Gerar prints em PNG/GIF

```bash
pip install Pillow
python3 tools/generate_media.py
```

Cria `assets/screenshot.png` e `assets/animation.gif` localmente.

## Limites honestos

- O progresso vive no `localStorage`: limpar os dados do navegador apaga tudo, e não sincroniza entre aparelhos.
- O boneco é um personagem geométrico em CSS, não um treinador com câmera — ele não confere sua postura. Mexa-se dentro do seu conforto e pare se algo doer.
- A pontuação de reação usa o relógio e a velocidade de toque do seu aparelho, então recordes são pessoais, não comparáveis entre aparelhos.

## Licença

MIT — veja [LICENSE](LICENSE). Criado por **roonn e Allyson**.
