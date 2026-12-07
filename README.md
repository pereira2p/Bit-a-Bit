# Torne Verdadeiro

Jogo de portas lógicas para o navegador e o celular. Em cada fase, o objetivo é acender a lâmpada de saída: você troca as entradas entre 0 e 1 ou escolhe qual porta instalar no lugar de uma peça quebrada.

**Jogar:** https://pereira2p.github.io/Make-It-true/

![Tela inicial com os seis capítulos](docs/tela-inicial.png)

São 60 fases divididas em seis capítulos. Os dois primeiros são fáceis e apresentam NOT, AND, OR, NAND e NOR. O terceiro e o quarto, de nível médio, trazem XOR, XNOR e as peças quebradas. Os dois últimos usam circuitos reais: meio somador, somador completo, multiplexador, decodificador, comparador e uma cifra XOR.

Cada porta nova vem com a sua tabela-verdade. Toda fase tem uma dica, e resolver com o mínimo de movimentos vale três estrelas.

<img src="docs/fase-celular.png" width="260" alt="Uma fase aberta no celular">

## Instalar no celular

Abra o link do jogo. No Android, use o botão "Instalar no celular" que aparece no fim da tela inicial, ou o menu do Chrome. No iPhone, toque em Compartilhar e depois em Adicionar à Tela de Início. Depois da primeira abertura, o jogo funciona offline.

## Rodar localmente

Não precisa compilar nada. Na pasta do projeto, rode:

```
python3 -m http.server
```

Depois abra http://localhost:8000. Abrir o `index.html` direto no navegador também funciona, só que sem o modo offline.

## Arquivos

- `index.html`: o jogo inteiro, com a interface, o motor lógico e as fases
- `sw.js`: guarda os arquivos para o jogo funcionar offline
- `manifest.webmanifest` e `icons/`: nome e ícones do app instalado

## Créditos

A ideia vem do Make it True, de Viacheslav Rud. As fases e o visual deste projeto são originais.
