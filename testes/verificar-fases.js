// Confere todas as fases do jogo:
//  - a descrição da fase é válida
//  - a fase não começa resolvida
//  - existe pelo menos uma solução
// Uso: npm test   (ou: node testes/verificar-fases.js)

const { parseLevel, evaluate, solved, minMoves } = require('../js/motor.js');
const { LEVELS, CHAPTERS } = require('../js/fases.js');

let falhas = 0;

LEVELS.forEach((fase, i) => {
  const nome = `Fase ${String(i + 1).padStart(2)}  ${fase.name}`;
  try {
    const p = parseLevel(fase);
    const inicio = evaluate(p, p.inputs.map(x => x.v), p.gates.map(g => g.t));
    const { best, count } = minMoves(p);
    const erros = [];
    if (!CHAPTERS[fase.c]) erros.push('capítulo inexistente');
    if (solved(p, inicio)) erros.push('já começa resolvida');
    if (count === 0) erros.push('não tem solução');
    if (erros.length) {
      falhas++;
      console.log(`ERRO  ${nome}: ${erros.join(', ')}`);
    } else {
      console.log(`ok    ${nome}  (mínimo ${best}, ${count} ${count > 1 ? 'soluções' : 'solução'})`);
    }
  } catch (e) {
    falhas++;
    console.log(`ERRO  ${nome}: ${e.message}`);
  }
});

console.log(`\n${LEVELS.length} fases, ${falhas} com problema`);
process.exit(falhas ? 1 : 0);
