# Bit a Bit

[![Testes](https://github.com/pereira2p/Bit-a-Bit/actions/workflows/testes.yml/badge.svg)](https://github.com/pereira2p/Bit-a-Bit/actions/workflows/testes.yml)

Jogo de portas lógicas para praticar eletrônica digital. Em cada fase você liga e desliga entradas, ou instala a porta que está faltando, até a lâmpada da saída acender.

**Jogar:** https://pereira2p.github.io/Bit-a-Bit/

![Tela inicial com os seis capítulos](docs/tela-inicial.png)

## Por que fiz

Portas lógicas eram a parte da matéria que eu mais demorava para visualizar. Procurando formas de praticar em casa, encontrei o Make it True, um jogo que ajudava muita gente, mas que saiu da loja de aplicativos. Então resolvi fazer a minha versão, em português e com fases novas.

## Fases

São 60 fases em seis capítulos, com dificuldade crescente:

| Capítulo | Assunto | Dificuldade |
|---|---|---|
| Primeiros sinais | Fios, NOT, AND e OR | Fácil |
| Portas universais | NAND, NOR e como montar outras portas só com NAND | Fácil |
| Ou exclusivo | XOR, XNOR e paridade | Médio |
| Peças quebradas | Escolher a porta que falta no circuito | Médio |
| Circuitos de verdade | Meio somador, somador completo, MUX, decodificador, comparador, cifra XOR | Difícil |
| Laboratório final | Somador de 2 bits, MUX 4→1, fechadura, detector de primos | Expert |

Cada porta nova aparece com a sua tabela-verdade, e toda fase tem uma dica. Resolver com o mínimo de movimentos vale três estrelas.

![Fase 43, somador completo resolvido](docs/fase-somador.png)

## Como foi feito

- HTML, CSS e JavaScript puro, sem framework e sem etapa de build.
- Os circuitos são desenhados em SVG. O layout é automático: cada porta vai para uma coluna de acordo com a profundidade dela no circuito, e dentro da coluna a ordem segue a altura média das entradas, para os fios se cruzarem menos.
- As fases são escritas num formato de texto curto, por exemplo `x=AND(A,B) y=NOT(x)` (o formato está explicado no topo de `js/fases.js`).
- O motor testa todas as combinações de cada fase para saber o menor número de movimentos, usado nas estrelas.
- É um PWA: tem manifest e service worker, então dá para instalar no celular e jogar offline.
- O código foi escrito com a ajuda do Claude, uma IA da Anthropic.

<img src="docs/fase-celular.png" width="260" alt="Uma fase aberta no celular">

## Estrutura

```text
index.html                 página do jogo
css/estilo.css             visual
js/motor.js                lê as fases e calcula o circuito
js/fases.js                capítulos e as 60 fases
js/jogo.js                 interface: mapa, desenho do circuito, cliques
js/instalar.js             modo offline e botão de instalar
sw.js                      service worker
testes/verificar-fases.js  teste das fases
```

## Rodar no computador

Não precisa instalar nada. Na pasta do projeto:

```bash
python3 -m http.server 8000
```

Depois abra http://localhost:8000.

## Testes

```bash
npm test
```

O teste confere todas as fases: se cada uma tem solução, se nenhuma já começa resolvida e qual é o mínimo de movimentos. Ele também roda automaticamente no GitHub a cada push.

## Créditos

A ideia veio do Make it True, de Viacheslav Rud. Este projeto não usa nada do código, das fases ou das imagens do jogo original.

## Licença

[MIT](LICENSE)
