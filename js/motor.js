// Bit a Bit - motor lógico
// Lê a descrição de uma fase, calcula o valor de cada porta e procura
// o menor número de movimentos para resolver (usado nas estrelas).
// Funciona no navegador e no Node (o teste usa o mesmo arquivo).

const OPS = {
  BUF: v => v[0],
  NOT: v => 1 - v[0],
  AND: v => (v.every(x => x) ? 1 : 0),
  OR: v => (v.some(x => x) ? 1 : 0),
  NAND: v => (v.every(x => x) ? 0 : 1),
  NOR: v => (v.some(x => x) ? 0 : 1),
  XOR: v => v.reduce((a, b) => a ^ b, 0),
  XNOR: v => 1 - v.reduce((a, b) => a ^ b, 0),
};
// Transforma o texto da fase em entradas, portas e saídas
function parseLevel(L) {
  const inputs = L.i
    .trim()
    .split(/\s+/)
    .map(t => {
      const m = t.match(/^(\w+)=([01])(!?)$/);
      if (!m) throw Error('in ' + t);
      return { id: m[1], v: +m[2], lock: !!m[3] };
    });
  const gates = (L.g.trim() ? L.g.trim().split(/\s+/) : []).map(t => {
    const m = t.match(/^(\w+)=(\??)([A-Z|]*)\(([\w,]+)\)$/);
    if (!m) throw Error('gate ' + t);
    const broken = !!m[2];
    return {
      id: m[1],
      t: broken ? null : m[3],
      opts: broken ? m[3].split('|') : null,
      ins: m[4].split(','),
    };
  });
  const outs = L.o
    .trim()
    .split(/\s+/)
    .map(t => {
      const m = t.match(/^([^=]+)=(\w+):([01])$/);
      if (!m) throw Error('out ' + t);
      return { id: m[1], from: m[2], target: +m[3] };
    });
  const ids = new Set(inputs.map(x => x.id));
  for (const g of gates) {
    for (const s of g.ins) if (!ids.has(s)) throw Error('undef ' + s + ' in ' + g.id);
    ids.add(g.id);
  }
  for (const o of outs) if (!ids.has(o.from)) throw Error('undef out ' + o.from);
  return { inputs, gates, outs };
}
// Calcula o valor de cada fio. Porta quebrada sem peça dá null (indefinido)
function evaluate(P, inVals, types) {
  const val = {};
  P.inputs.forEach((x, k) => (val[x.id] = inVals[k]));
  P.gates.forEach((g, k) => {
    const t = types[k];
    const v = g.ins.map(s => val[s]);
    val[g.id] = t == null || v.some(x => x == null) ? null : OPS[t](v);
  });
  return val;
}
function solved(P, val) {
  return P.outs.every(o => val[o.from] === o.target);
}
// Menor número de movimentos: testa todas as combinações de entradas livres
// e de peças nas portas quebradas (as fases são pequenas, então é rápido)
function minMoves(P) {
  const free = P.inputs.map((x, k) => (x.lock ? -1 : k)).filter(k => k >= 0);
  const br = P.gates.map((g, k) => (g.opts ? k : -1)).filter(k => k >= 0);
  let best = Infinity,
    count = 0;
  const base = P.inputs.map(x => x.v);
  for (let m = 0; m < 1 << free.length; m++) {
    const iv = base.slice();
    let flips = 0;
    free.forEach((k, b) => {
      if ((m >> b) & 1) {
        iv[k] = 1 - iv[k];
        flips++;
      }
    });
    const rec = (j, types) => {
      if (j === br.length) {
        const v = evaluate(P, iv, types);
        if (solved(P, v)) {
          count++;
          best = Math.min(best, flips + br.length);
        }
        return;
      }
      for (const o of P.gates[br[j]].opts) {
        const t = types.slice();
        t[br[j]] = o;
        rec(j + 1, t);
      }
    };
    rec(
      0,
      P.gates.map(g => g.t),
    );
  }
  return { best, count };
}
if (typeof module !== 'undefined') module.exports = { OPS, parseLevel, evaluate, solved, minMoves };
