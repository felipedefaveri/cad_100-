// Cenarios do Excel (3 cenarios): grupos empilhados em ordem ate a meta; cada grupo e calculado em separado.
const GR = {
  C:  { nome: 'Ativas com esgoto de 93,8%', cfg: { prim: 'C' } },
  B:  { nome: 'Ativas com esgoto de 56,2%', cfg: { prim: 'B' } },
  A:  { nome: 'Ativas sem cobrança de esgoto', cfg: { prim: 'A' } },
  CE: { nome: 'Cortadas com esgoto ativo', cfg: { prim: '', soEsg: true, cortEsgZero: true, sitSel: [1] } },
  DE: { nome: 'Desligadas ou outra situação de água, com esgoto ativo', cfg: { prim: '', soEsg: true, sitSel: [2] } },
  CO: { nome: 'Demais cortadas', cfg: { prim: '', cortPrim: true, cortSemEsg: true, sitSel: [1] } }
};
const CEN = [
  { id: 1, nome: 'Cenário 1', desc: 'Prioridade em ativas com esgoto ativo 93,8%', grupos: [['C', 'prioridade'], ['B', 'complementar'], ['A', 'complementar']] },
  { id: 2, nome: 'Cenário 2', desc: 'Prioridade em ativas com esgoto ativo 56,2%', grupos: [['B', 'prioridade'], ['A', 'complementar'], ['CO', 'complementar']] },
  { id: 3, nome: 'Cenário 3', desc: 'Prioridade em água não ativa com esgoto ativo', grupos: [['CE', 'prioridade'], ['DE', 'prioridade'], ['CO', 'complementar'], ['A', 'complementar'], ['B', 'complementar']] }
];
const INAD = 5.23;   // inadimplencia unica (corporativo), antes e depois da tarifa social
function cenarios(c4, R, c, O, opt) {
  opt = opt || {};
  const dq = c.desconto / 100;
  const base = { ...c4.DEF4, eco26: opt.eco26 == null ? 1e9 : opt.eco26, mesImpl: opt.mesImpl || 1, completar: false, usarComp: false, compAt: '', modo: 'um', dist: null, metodo: 'uniforme', inadProj: INAD, inadPos: INAD, inadIgual: true };
  const ref = c4.run4(R, c, { ...base, prim: 'ABC' }, {}, O);       // referencia: media das ativas do estudo (orcamento)
  const need = ref.uni.need, orcN = ref.orcTot;
  const ecoRef = ref.A.ecoAt || 1;
  const orc = { monF: ref.orc.impF.slice(), monA: ref.orc.impA.slice(), eco: orcN, fatSemM: orcN * ref.A.N / ecoRef, arrSemM: orcN * ref.A.arrS / ecoRef, dFm: orcN * ref.orc.perF, dAm: orcN * ref.orc.perA, d26F: 0, d26A: 0, d27F: ref.orc.tot.impF, d27A: ref.orc.tot.impA };
  orc.fatComM = orc.fatSemM + orc.dFm; orc.arrComM = orc.arrSemM + orc.dAm;
  const out = CEN.map(S => {
    let rest = need; const rows = [];
    for (const [g, papel] of S.grupos) {
      const cfg = { ...base, ...GR[g].cfg };
      const r = rest > 0.5 ? c4.run4(R, { ...c, metaTotal: c.tsHoje + orcN + rest }, cfg, {}, O) : null;
      const eco = r ? r.A.ecoTS : 0;
      // disponivel no grupo (para a nota)
      const av = c4.run4(R, { ...c, metaTotal: 1e9 }, cfg, {}, O).A.ecoTS;
      const row = { g, nome: GR[g].nome, monF: Array(12).fill(0), monA: Array(12).fill(0), ligs: 0, papel, eco, disp: av, fatSemM: 0, fatComM: 0, dFm: 0, arrSemM: 0, arrComM: 0, dAm: 0, d26F: 0, d26A: 0, d27F: 0, d27A: 0, inad: 0 };
      if (r) {
        row.fatSemM = r.A.N; row.dFm = -r.A.N * dq; row.fatComM = r.A.N + row.dFm;
        row.arrSemM = r.A.arrS; row.arrComM = r.A.arrSoc; row.dAm = r.A.arrSoc - r.A.arrS;
        row.d26F = r.d26.impF; row.d26A = r.d26.impA; row.d27F = r.tot.impF; row.d27A = r.tot.impA;
        row.inad = r.A.N ? 1 - r.A.arrS / r.A.N : 0; row.monF = r.mon.redF.slice(); row.monA = r.mon.impA.slice(); row.ligs = r.A.lig;
        row.inadCom = row.fatComM ? 1 - row.arrComM / row.fatComM : 0;
        row.sel = r.sel.map(u => ({ mat: u.p.mat, eco: u.p.eco, g, ord: u.ordem, orig: u.origem, nMes: u.nMes, red: u.redMes, arrS: u.arrSemMes, arrC: u.arrComMes, imp: u.impArrMes, sit: u.p.sit }));
      }
      rows.push(row); rest -= eco;
    }
    const T = { monF: ref.orc.impF.slice(), monA: ref.orc.impA.slice(), eco: 0, fatSemM: orc.fatSemM, fatComM: orc.fatComM, dFm: orc.dFm, arrSemM: orc.arrSemM, arrComM: orc.arrComM, dAm: orc.dAm, d26F: 0, d26A: 0, d27F: orc.d27F, d27A: orc.d27A };
    for (const r of rows) { for (const k of Object.keys(T)) if (typeof T[k] === 'number') T[k] += r[k] || 0; for (let i = 0; i < 12; i++) { T.monF[i] += r.monF[i]; T.monA[i] += r.monA[i]; } }
    T.estudo = rows.reduce((a, r) => a + r.eco, 0);
    T.estF = T.dFm - orc.dFm; T.estA = T.dAm - orc.dAm; T.accF = T.d26F + T.d27F; T.accA = T.d26A + T.d27A;
    T.anF = T.dFm * 12; T.anA = T.dAm * 12;
    T.total = c.tsHoje + orcN + T.estudo; T.falta = Math.max(0, c.metaTotal - T.total);
    return { S, rows, T };
  });
  return { out, orc, need, orcN, k26: 1 / (1 + c4.DEF4.reaj26 / 100) };
}

// Limites da base: pior e melhor possiveis (escolhendo, em toda a base, as economias de maior/menor perda ate completar o que falta)
function limites(c4, R, c, O, opt, X) {
  opt = opt || {};
  const ent = opt.eco26 === 0 ? (opt.mesImpl || 1) : 0;             // 0 = dez/26
  const k26 = 1 / (1 + c4.DEF4.reaj26 / 100);
  const f26 = ent === 0 ? k26 : 0, f27 = ent === 0 ? 12 : 13 - ent;
  const cfg = { ...c4.DEF4, eco26: 1e9, mesImpl: 1, prim: 'ABC', compAt: '', completar: true, cortPrim: true, soEsg: true, cortEsgZero: true, sitSel: [1, 2], usarComp: true, modo: 'um', dist: null, metodo: 'uniforme', inadProj: INAD, inadPos: INAD, inadIgual: true };
  const r = c4.run4(R, { ...c, metaTotal: 1e9 }, cfg, {}, O);
  const U = r.sel.map(u => ({ eco: u.p.eco, cls: u.cort ? (u.nMes > 0 ? 'DE' : 'CO') : u.esgCls, dA: -u.impArrMes, dF: u.redMes }));
  const need = X.need;
  const pick = (key, asc) => {
    const s = [...U].sort((a, b) => asc ? a[key] / a.eco - b[key] / b.eco : b[key] / b.eco - a[key] / a.eco);
    let rest = need, m = 0, mix = {};
    for (const u of s) { if (rest <= 0) break; const t = Math.min(u.eco, rest); m += u[key] * t / u.eco; rest -= t; mix[u.cls] = (mix[u.cls] || 0) + t; }
    return { m, mix, eco: need - rest };
  };
  const mk = (key, asc, orcM, orc27) => {
    const p = pick(key, asc), d26 = -p.m * f26, d27 = -p.m * f27;
    return { mix: p.mix, eco: p.eco, dM: -p.m + orcM, d26, d27: d27 + orc27, acc: d26 + d27 + orc27, an: (-p.m + orcM) * 12 };
  };
  const o = X.orc;
  const F = { pior: mk('dF', false, o.dFm, o.d27F), melhor: mk('dF', true, o.dFm, o.d27F) };
  const A = { pior: mk('dA', false, o.dAm, o.d27A), melhor: mk('dA', true, o.dAm, o.d27A) };
  return { F, A, f26, f27 };
}
function porMes(X) {
  const o = X.orc;
  return X.out.map(z => {
    const est = { F: z.T.estF, A: z.T.estA };
    const f = m => (m === 0 ? 12 + X.k26 : 13 - m);
    return Array.from({ length: 13 }, (_, m) => ({ m, F: est.F * f(m) + o.d27F, A: est.A * f(m) + o.d27A }));
  });
}
if (typeof module !== 'undefined') module.exports = { cenarios, limites, porMes, CEN, GR, INAD };
