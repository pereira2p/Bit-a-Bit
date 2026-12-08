// Bit a Bit - interface: mapa de fases, desenho do circuito e interação
{
  const $ = s => document.querySelector(s);
  const esc = s =>
    String(s).replace(
      /[&<>"']/g,
      c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
    );
  const KEY = 'bit-a-bit-progresso';
  let prog = { done: {}, all: false };
  try {
    // 'torne-verdadeiro-v1' era a chave da primeira versão do jogo
    const s = localStorage.getItem(KEY) || localStorage.getItem('torne-verdadeiro-v1');
    if (s) {
      const p = JSON.parse(s);
      if (p && typeof p === 'object') prog = { done: p.done || {}, all: !!p.all };
    }
  } catch (e) {}
  const save = () => {
    try {
      localStorage.setItem(KEY, JSON.stringify(prog));
    } catch (e) {}
  };
  const P = LEVELS.map(parseLevel);
  const MIN = P.map(p => minMoves(p).best);
  const INFO = {
    NOT: ['Inversor', 'Troca 0 por 1 e 1 por 0.'],
    AND: ['E', 'Dá 1 só se todas as entradas forem 1.'],
    OR: ['OU', 'Dá 1 se alguma entrada for 1.'],
    NAND: ['NÃO-E', 'Dá 0 só se todas as entradas forem 1.'],
    NOR: ['NÃO-OU', 'Dá 1 só se todas as entradas forem 0.'],
    XOR: ['OU exclusivo', 'Dá 1 se as entradas forem diferentes.'],
    XNOR: ['Igualdade', 'Dá 1 se as entradas forem iguais.'],
  };
  const DIFF = ['Fácil', 'Médio', 'Difícil', 'Expert'];
  const isDone = i => prog.done[i] != null;
  const unlocked = i => prog.all || i === 0 || isDone(i) || isDone(i - 1);
  const starStr = n => '★'.repeat(n) + '☆'.repeat(3 - n);

  function gateShape(t, w, h) {
    const neg = /^(NOT|NAND|NOR|XNOR)$/.test(t),
      bw = neg ? w - 10 : w;
    let d,
      inset = () => 0,
      extra = '';
    if (t === 'NOT' || t === 'BUF') d = `M0,0 L${bw},${h / 2} L0,${h} Z`;
    else if (t === 'AND' || t === 'NAND')
      d = `M0,0 H${bw * 0.42} A${bw * 0.58},${h / 2} 0 0 1 ${bw * 0.42},${h} H0 Z`;
    else {
      const o = t === 'XOR' || t === 'XNOR' ? 8 : 0,
        k = bw - o;
      d = `M${o},0 Q${o + k * 0.55},0 ${bw},${h / 2} Q${o + k * 0.55},${h} ${o},${h} Q${o + k * 0.25},${h / 2} ${o},0 Z`;
      inset = fy => 0.5 * k * fy * (1 - fy);
      if (o) extra = `<path d="M0,0 Q${k * 0.25},${h / 2} 0,${h}" class="gs" fill="none"/>`;
    }
    return {
      body: `<path d="${d}" class="gs"/>${extra}${neg ? `<circle cx="${bw + 5}" cy="${h / 2}" r="4.5" class="gs"/>` : ''}`,
      inset,
    };
  }
  function mini(t) {
    const w = 66,
      h = t === 'NOT' ? 40 : 52,
      g = gateShape(t, w, h),
      n = t === 'NOT' ? 1 : 2;
    let s = '';
    for (let k = 0; k < n; k++) {
      const fy = (k + 1) / (n + 1);
      s += `<line x1="-14" y1="${h * fy}" x2="${g.inset(fy)}" y2="${h * fy}" class="stub"/>`;
    }
    return `<svg viewBox="-16 -6 104 ${h + 12}" aria-hidden="true">${s}<line x1="${w}" y1="${h / 2}" x2="${w + 14}" y2="${h / 2}" class="stub"/>${g.body}</svg>`;
  }
  function tt(t) {
    const n = t === 'NOT' ? 1 : 2,
      rows =
        n === 1
          ? [[0], [1]]
          : [
              [0, 0],
              [0, 1],
              [1, 0],
              [1, 1],
            ];
    return `<table class="tt"><tr><th>A</th>${n > 1 ? '<th>B</th>' : ''}<th>Saída</th></tr>${rows
      .map(r => {
        const y = OPS[t](r);
        return `<tr>${r.map(v => `<td>${v}</td>`).join('')}<td class="${y ? 'one' : ''}">${y}</td></tr>`;
      })
      .join('')}</table>`;
  }

  const PART = ['74HC08', '74HC00', '74HC86', '74HC32', '74HC283', '74HC181'];
  const nextLevel = () => {
    for (let i = 0; i < LEVELS.length; i++) if (!isDone(i)) return i;
    return -1;
  };
  function renderHome() {
    const n = Object.keys(prog.done).length,
      st = Object.values(prog.done).reduce((a, b) => a + b, 0),
      nx = nextLevel();
    if (nx < 0) {
      $('#rTitle').textContent = 'Todas as fases concluídas';
      $('#rSub').textContent =
        `${st} de ${LEVELS.length * 3} estrelas. Repita fases para melhorar.`;
      $('#rGo').hidden = true;
    } else {
      const L = LEVELS[nx];
      $('#rGo').hidden = false;
      $('#rGo').textContent = n ? 'Continuar' : 'Começar';
      $('#rTitle').textContent = `Fase ${nx + 1}: ${L.name}`;
      $('#rSub').textContent =
        `${CHAPTERS[L.c].n}, ${DIFF[CHAPTERS[L.c].k].toLowerCase()}. ` +
        (n ? `${n} de ${LEVELS.length} fases feitas, ${st} estrelas.` : 'Leva menos de um minuto.');
    }
    const pad = i => {
      const u = unlocked(i),
        d = isDone(i),
        s = prog.done[i] || 0;
      return `<button class="pad${d ? ' done' : ''}" data-lv="${i}" ${u ? '' : 'disabled'} title="${esc(LEVELS[i].name)}" aria-label="Fase ${i + 1}, ${esc(LEVELS[i].name)}${d ? ', ' + s + ' de 3 estrelas' : ''}${u ? '' : ', trancada'}">${i + 1}${d ? `<span class="st">${[0, 1, 2].map(k => `<i class="${k < s ? 'on' : ''}"></i>`).join('')}</span>` : ''}</button>`;
    };
    $('#chapters').innerHTML = CHAPTERS.map((c, ci) => {
      const ids = LEVELS.map((L, i) => (L.c === ci ? i : -1)).filter(i => i >= 0),
        h = Math.ceil(ids.length / 2),
        dn = ids.filter(isDone).length;
      return `<section class="chip" aria-label="Capítulo ${ci + 1}: ${esc(c.n)}"><div class="pads t">${ids.slice(0, h).map(pad).join('')}</div>
    <div class="body"><div><h2>${esc(c.n)}</h2><p>${esc(c.d)}</p></div><div class="pn"><b class="k${c.k}">${DIFF[c.k]}</b>${dn} de ${ids.length}<br>${PART[ci]}</div></div>
    <div class="pads b">${ids.slice(h).map(pad).join('')}</div></section>`;
    }).join('');
    $('#unlockBtn').textContent = prog.all
      ? 'Trancar as fases ainda não feitas'
      : 'Liberar todas as fases';
  }
  let cur = -1,
    st = null,
    lay = null,
    kb = false;
  function layout(p) {
    const N = {},
      COLW = 150,
      PAD = 34,
      GAP = 26;
    p.inputs.forEach((x, k) => (N[x.id] = { kind: 'in', col: 0, h: 44, src: [] }));
    p.gates.forEach(g => {
      const n = g.ins.length;
      N[g.id] = {
        kind: 'gate',
        col: 1 + Math.max(...g.ins.map(s => N[s].col)),
        h: n === 1 ? 42 : Math.max(52, n * 20 + 14),
        src: g.ins,
      };
    });
    const gm = Math.max(0, ...p.gates.map(g => N[g.id].col));
    p.outs.forEach((o, k) => (N['@' + k] = { kind: 'out', col: gm + 1, h: 78, src: [o.from] }));
    const cols = [];
    for (const id in N) (cols[N[id].col] = cols[N[id].col] || []).push(id);
    const colH = cols.map(c => c.reduce((a, id) => a + N[id].h + GAP, -GAP)),
      H = Math.max(...colH);
    const cy = id => N[id].y + N[id].h / 2;
    cols.forEach((c, ci) => {
      const x = PAD + 44 + ci * COLW;
      c.forEach(id => (N[id].x = x));
      if (ci === 0) {
        let y = PAD + (H - colH[0]) / 2;
        c.forEach(id => {
          N[id].y = y;
          y += N[id].h + GAP;
        });
        return;
      }
      const bar = id => N[id].src.reduce((a, s) => a + cy(s), 0) / N[id].src.length;
      c.sort((a, b) => bar(a) - bar(b));
      const ys = [];
      let lo = PAD;
      c.forEach((id, j) => {
        ys[j] = Math.max(bar(id) - N[id].h / 2, lo);
        lo = ys[j] + N[id].h + GAP;
      });
      let hi = PAD + H;
      for (let j = c.length - 1; j >= 0; j--) {
        if (ys[j] + N[c[j]].h > hi) ys[j] = hi - N[c[j]].h;
        hi = ys[j] - GAP;
      }
      c.forEach((id, j) => (N[id].y = ys[j]));
    });
    return { N, W: PAD * 2 + 44 + (cols.length - 1) * COLW + 70, H: H + PAD * 2 };
  }
  function draw() {
    const p = P[cur],
      { N, W, H } = lay,
      val = evaluate(p, st.iv, st.types);
    const vc = v => (v === 1 ? 'v1' : v === 0 ? 'v0' : 'vn');
    const pt = id => {
      const n = N[id];
      return [n.x + (n.kind === 'in' ? 38 : 66), n.y + n.h / 2];
    };
    const wire = (s, tx, ty) => {
      const [sx, sy] = pt(s),
        v = val[s],
        mx = (sx + tx) / 2,
        d = `M${sx},${sy} C${mx},${sy} ${mx},${ty} ${tx},${ty}`;
      return `<path class="w ${vc(v)}" d="${d}"/>` + (v === 1 ? `<path class="fl" d="${d}"/>` : '');
    };
    let wires = '',
      parts = '';
    p.gates.forEach((g, k) => {
      const n = N[g.id],
        t = st.types[k],
        v = val[g.id],
        ni = g.ins.length,
        sh = gateShape(t || 'AND', 66, n.h);
      g.ins.forEach((s, j) => {
        const fy = (j + 1) / (ni + 1);
        wires += wire(s, n.x + (t ? sh.inset(fy) : 0), n.y + n.h * fy);
      });
      const body = t
        ? sh.body +
          `<text x="${t === 'NOT' ? 17 : t === 'XOR' ? 38 : t === 'XNOR' ? 35 : t.length > 3 ? 30 : 26}" y="${n.h / 2 + 4}" text-anchor="middle" class="gt">${t}</text>`
        : `<rect width="66" height="${n.h}" rx="10" class="gs"/><text x="33" y="${n.h / 2 + 9}" text-anchor="middle" class="q">?</text>`;
      const badge =
        v != null
          ? `<g class="bd ${vc(v)}"><circle cx="80" cy="${n.h / 2 - 15}" r="9"/><text x="80" y="${n.h / 2 - 11}" text-anchor="middle">${v}</text></g>`
          : '';
      const fix = !!g.opts;
      parts += `<g transform="translate(${n.x},${n.y})" class="${fix ? 'clk' : ''}${fix && !t ? ' broken' : ''}" ${fix ? `data-g="${k}" tabindex="0" role="button" aria-label="Peça trocável, ${t ? 'porta ' + t : 'vazia'}. Toque para escolher"` : `aria-label="Porta ${t}, saída ${v}"`}>${body}${fix && t ? `<g class="wr"><circle cx="4" cy="-4" r="9"/><text x="4" y="0" text-anchor="middle">?</text></g>` : ''}${badge}</g>`;
    });
    p.inputs.forEach((x, k) => {
      const n = N[x.id],
        v = st.iv[k],
        c = n.h / 2;
      parts += `<g transform="translate(${n.x},${n.y})" class="sw${v ? ' on' : ''}${x.lock ? '' : ' clk'}" ${x.lock ? '' : `data-i="${k}" tabindex="0" role="button"`} aria-label="Entrada ${esc(x.id)} vale ${v}${x.lock ? ', travada' : ''}"><text x="-10" y="${c + 5}" text-anchor="end" class="lb">${esc(x.id)}</text><circle cx="20" cy="${c}" r="18" class="nd"/><text x="20" y="${c + 6}" text-anchor="middle" class="ndv">${v}</text>${x.lock ? `<rect x="14" y="${c - 33}" width="12" height="9" rx="2" class="lkb"/><path d="M16.5,${c - 33} v-3 a3.5,3.5 0 0 1 7,0 v3" class="lk"/>` : ''}</g>`;
    });
    p.outs.forEach((o, k) => {
      const n = N['@' + k],
        v = val[o.from],
        ok = v === o.target;
      wires += wire(o.from, n.x + 10, n.y + 38);
      parts += `<g transform="translate(${n.x},${n.y})" class="led${v === 1 ? ' on' : ''} ${ok ? 'ok' : 'no'}" aria-label="Saída ${esc(o.id)} vale ${v ?? 'indefinido'}, meta ${o.target}"><text x="26" y="12" text-anchor="middle" class="lb">${esc(o.id)}</text><circle cx="26" cy="38" r="22" class="halo"/><circle cx="26" cy="38" r="15" class="bulb"/><text x="26" y="43" text-anchor="middle" class="lv2">${v ?? '?'}</text><text x="26" y="76" text-anchor="middle" class="meta">meta ${o.target}</text></g>`;
    });
    const svg = $('#board');
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    svg.style.minWidth = Math.round(W * 0.8) + 'px';
    svg.innerHTML = wires + parts;
    $('#moves').textContent =
      `${st.moves} movimento${st.moves === 1 ? '' : 's'} (mínimo ${MIN[cur]})`;
    $('#undo').disabled = !st.hist.length;
    if (!st.won && solved(p, val)) {
      st.won = true;
      win();
    }
  }
  function openLevel(i) {
    cur = i;
    const p = P[i],
      L = LEVELS[i];
    st = {
      iv: p.inputs.map(x => x.v),
      types: p.gates.map(g => g.t),
      moves: 0,
      hist: [],
      won: false,
    };
    lay = layout(p);
    closeAll();
    $('#home').hidden = true;
    $('#game').hidden = false;
    $('#lvTitle').innerHTML =
      `Fase ${i + 1}: ${esc(L.name)}<small>${esc(CHAPTERS[L.c].n)}, ${DIFF[CHAPTERS[L.c].k].toLowerCase()}</small>`;
    const nb = $('#note');
    nb.hidden = !L.learn;
    if (L.learn)
      nb.innerHTML = `<p><span class="who">Nova peça</span>${esc(L.learn)}</p>${L.learnGate ? `<div class="ngate">${mini(L.learnGate)}${tt(L.learnGate)}</div>` : ''}`;
    $('#hint').hidden = true;
    $('#hintTxt').textContent =
      L.hint || 'Siga o sinal da saída para trás: o que cada porta precisa receber?';
    draw();
    window.scrollTo(0, 0);
  }
  function showHome() {
    cur = -1;
    closeAll();
    $('#game').hidden = true;
    $('#home').hidden = false;
    renderHome();
  }
  function closeAll() {
    ['#sheet', '#win', '#gates', '#how', '#opt'].forEach(s => ($(s).hidden = true));
  }
  function route() {
    const m = location.hash.match(/^#fase-(\d+)$/),
      i = m ? +m[1] - 1 : -1;
    if (i >= 0 && i < LEVELS.length && unlocked(i)) {
      if (i !== cur || $('#game').hidden) openLevel(i);
    } else if ($('#home').hidden || cur !== -1) showHome();
    else renderHome();
  }
  function go(i) {
    const h = i < 0 ? '' : '#fase-' + (i + 1);
    try {
      if (location.hash !== h)
        history.replaceState(null, '', h || location.pathname + location.search);
    } catch (e) {}
    if (i < 0) showHome();
    else openLevel(i);
  }
  window.addEventListener('hashchange', route);

  const push = () => st.hist.push({ iv: st.iv.slice(), types: st.types.slice(), moves: st.moves });
  function act(t) {
    if (t.dataset.i != null) {
      const k = +t.dataset.i;
      push();
      st.iv[k] ^= 1;
      st.moves++;
      draw();
      if (kb) $(`[data-i="${k}"]`)?.focus();
    } else openPicker(+t.dataset.g);
  }
  const board = $('#board');
  board.addEventListener('click', e => {
    const t = e.target.closest('[data-i],[data-g]');
    if (t) {
      kb = false;
      act(t);
    }
  });
  board.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') {
      const t = e.target.closest('[data-i],[data-g]');
      if (t) {
        e.preventDefault();
        kb = true;
        act(t);
      }
    }
  });
  let pk = -1;
  function openPicker(k) {
    pk = k;
    const g = P[cur].gates[k];
    $('#pkOpts').innerHTML = g.opts
      .map(
        o =>
          `<button class="opt${st.types[k] === o ? ' sel' : ''}" data-o="${o}">${mini(o)}<span>${o}</span><small>${INFO[o][1]}</small></button>`,
      )
      .join('');
    $('#sheet').hidden = false;
    $('#pkOpts button').focus();
  }
  $('#pkOpts').addEventListener('click', e => {
    const b = e.target.closest('[data-o]');
    if (!b) return;
    if (st.types[pk] !== b.dataset.o) {
      push();
      st.types[pk] = b.dataset.o;
      st.moves++;
    }
    $('#sheet').hidden = true;
    draw();
    $(`[data-g="${pk}"]`)?.focus({ preventScroll: true });
  });
  $('#pkClose').onclick = () => ($('#sheet').hidden = true);

  function win() {
    const s = st.moves <= MIN[cur] ? 3 : st.moves <= MIN[cur] + 2 ? 2 : 1;
    prog.done[cur] = Math.max(prog.done[cur] || 0, s);
    save();
    const last = cur === LEVELS.length - 1;
    $('#winH').textContent = last ? 'Robô consertado!' : 'Circuito verdadeiro!';
    $('#winStars').innerHTML = '★'.repeat(s) + '<i>' + '★'.repeat(3 - s) + '</i>';
    $('#winTxt').textContent =
      (last ? 'Você terminou a última fase. ' : '') +
      `Você resolveu em ${st.moves} movimento${st.moves === 1 ? '' : 's'}, e o mínimo possível é ${MIN[cur]}.` +
      (s < 3 ? ' Jogue de novo com menos movimentos para ganhar 3 estrelas.' : '');
    $('#winNext').hidden = last;
    setTimeout(() => {
      if (st.won && cur >= 0) {
        $('#win').hidden = false;
        (last ? $('#winMap') : $('#winNext')).focus();
      }
    }, 500);
  }
  $('#winNext').onclick = () => go(cur + 1);
  $('#winRetry').onclick = () => openLevel(cur);
  $('#winMap').onclick = () => go(-1);
  $('#back').onclick = () => go(-1);
  $('#restart').onclick = () => openLevel(cur);
  $('#undo').onclick = () => {
    const h = st.hist.pop();
    if (!h) return;
    st.iv = h.iv;
    st.types = h.types;
    st.moves = h.moves;
    st.won = false;
    draw();
  };
  $('#hintBtn').onclick = () => {
    $('#hint').hidden = !$('#hint').hidden;
  };
  function openGates() {
    const used = cur >= 0 ? new Set(P[cur].gates.flatMap(g => g.opts || [g.t])) : new Set();
    $('#gateList').innerHTML = Object.keys(INFO)
      .map(
        t =>
          `<div class="gl${used.has(t) ? ' here' : ''}"><div class="gm">${mini(t)}</div><div><h3>${t} <small>${INFO[t][0]}</small></h3><p>${INFO[t][1]}</p></div>${tt(t)}</div>`,
      )
      .join('');
    $('#gates').hidden = false;
    $('#gatesClose').focus();
  }
  $('#gatesBtn').onclick = openGates;
  $('#gatesBtn2').onclick = openGates;
  $('#gatesClose').onclick = () => ($('#gates').hidden = true);
  document.querySelectorAll('.ov').forEach(o =>
    o.addEventListener('click', e => {
      if (e.target === o) o.hidden = true;
    }),
  );
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') closeAll();
  });
  $('#chapters').addEventListener('click', e => {
    const b = e.target.closest('[data-lv]');
    if (b && !b.disabled) go(+b.dataset.lv);
  });
  $('#rGo').onclick = () => {
    const i = nextLevel();
    if (i >= 0) go(i);
  };
  $('#howBtn').onclick = () => {
    $('#how').hidden = false;
    $('#how [data-close]').focus();
  };
  $('#optBtn').onclick = () => {
    $('#opt').hidden = false;
    $('#unlockBtn').focus();
  };
  document
    .querySelectorAll('[data-close]')
    .forEach(b => (b.onclick = () => (b.closest('.ov').hidden = true)));
  $('#unlockBtn').onclick = () => {
    prog.all = !prog.all;
    save();
    renderHome();
  };
  let armed = 0;
  $('#resetProg').onclick = e => {
    const b = e.currentTarget;
    if (Date.now() - armed < 4000) {
      prog = { done: {}, all: false };
      save();
      armed = 0;
      b.textContent = 'Apagar progresso';
      renderHome();
    } else {
      armed = Date.now();
      b.textContent = 'Toque de novo para apagar';
      setTimeout(() => {
        b.textContent = 'Apagar progresso';
      }, 4000);
    }
  };
  route();
}
