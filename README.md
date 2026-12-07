# Torne Verdadeiro

Quebra-cabeça de portas lógicas em português, inspirado no jogo *Make it True*, de Viacheslav Rud. As fases são originais.

O objetivo de cada fase é deixar a saída do circuito em **1** (verdadeiro). Para isso, você liga ou desliga entradas ou troca portas quebradas.

- 60 fases em 6 capítulos, divididos por dificuldade: Fácil, Médio, Difícil e Expert
- Portas NOT, AND, OR, NAND, NOR, XOR e XNOR
- Circuitos reais: somadores, multiplexador, decodificador, comparador e cifra XOR
- Dicas, tabela-verdade das portas, desfazer e estrelas por eficiência
- Instalável no celular (PWA) e funciona offline

## Como publicar (GitHub Pages)

1. Em **Settings → Pages**, escolha *Deploy from a branch*, a branch `main` e a pasta `/ (root)`.
2. Depois de um ou dois minutos, o jogo fica disponível em `https://<seu-usuário>.github.io/<nome-do-repositório>/`.
3. No celular, abra esse link e instale: no Android, toque em "Instalar o aplicativo"; no iPhone, use Compartilhar → "Adicionar à Tela de Início".

## Arquivos

| Arquivo | Função |
|---|---|
| `index.html` | O jogo completo: interface, motor lógico e as 60 fases |
| `manifest.webmanifest` | Nome, cores e ícones do app |
| `sw.js` | Service worker que permite jogar offline |
| `icons/` | Ícones do app |
