// Motor do estudo de clientes ativos (sem DOM).
const DEF4 = {
  tarMin: 66.72, esgCol: 37.49, esgTrat: 62.58, usarFiltros: false,
  aderMin: 100, inadMaxSel: 10, minMeses: 6,
  inadProj: 10, inadIgual: true, inadPos: 10, metodo: 'individual',
  mesImpl: 1, eco26: 10127, reaj26: 9.2049, orcMes: 100, orcMeses: 12, efetiv: 100, cortadas: false, completar: true, prim: 'ABC', compAt: '', usarComp: true, cortPrim: false, soEsg: false, cortSemEsg: false,
  ordem: ['ader', 'consumo', 'inad', 'meses'],
  sens: [0, 5, 8, 10, 15, 20]
};
const MESN3 = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
const MOT4 = ['Apta', 'Histórico de consumo insuficiente', 'Consumo médio zero', 'Consumo médio acima do limite', 'Aderência ao limite abaixo do mínimo', 'Sem histórico financeiro', 'Inadimplência histórica acima do máximo', 'Esgoto ativo sem percentual tarifário identificado'];
const KW = { ader: 101, consumo: 1000, inad: 101, meses: 13 };
function rnd4(x) { return Math.sign(x) * Math.round(Math.abs(x)); }
function pesgClass(p, c4) {
  // retorna {esg: percentual (fracao) ou null, flag}
  const sesg = p.sesg, pg = p.pesg;
  if (sesg !== 1) return { esg: 0, flag: false, cls: 'A' };
  if (Math.abs(pg - 0.562) < 5e-4) return { esg: c4.esgCol, flag: false, cls: 'B' };
  if (Math.abs(pg - 0.938) < 5e-4) return { esg: c4.esgTrat, flag: false, cls: 'C' };
  return { esg: null, flag: true, cls: '?' };
}
function pesos(ordem) {
  // multiplicador de cada criterio na chave composta (criterios de menor prioridade ficam com os menores multiplicadores)
  const pos = {}; ordem.forEach((k, i) => pos[k] = i);
  const m = {};
  for (const k of Object.keys(KW)) { let x = 1; for (const j of Object.keys(KW)) if (pos[j] > pos[k]) x *= KW[j]; m[k] = x; }
  return m;
}
function run4(R, c, c4, manual, O3) {
  manual = manual || {};
  const f = 1 + c.reajuste / 100, d = c.desconto / 100, q = c4.efetiv / 100, lim = c.limite;
  const tarN = c4.tarMin;          // agua por economia, ja com o reajuste de 2027
  const m3 = new Map(); if (O3) for (const u of O3.U) m3.set(u.p.mat, u);
  const orcMes = Math.max(0, c4.orcMes || 0), orcMeses = Math.max(0, Math.min(12, Math.round(c4.orcMeses || 0)));
  const orcTot = orcMes * orcMeses;   // inclusoes ja previstas no orcamento de 2027 (jan em diante)
  const need = Math.max(0, c.metaTotal - c.tsHoje - orcTot);
  const mult = pesos(c4.ordem);
  const U = [];
  const wf = Array(8).fill(0);
  for (const p of R) {
    const cort = p.sit === 1 || p.sit === 2;     // sit 2: agua desligada ou em outra situacao nao ativa (so entra com sitSel incluindo 2)
    if ((p.sit !== 0 && !((c4.cortadas || c4.completar || c4.cortPrim || c4.soEsg) && cort)) || p.qtd > c.ecoMax) continue;
    if (cort && !(c4.sitSel || [1]).includes(p.sit)) continue;
    let nval = 0, dentro = 0, zero = 0, vmax = 0, soma = 0;
    for (let m = 0; m < 12; m++) { const v = p.ve[m]; if (v >= 0) { nval++; soma += v; if (v <= lim) dentro++; if (v === 0) zero++; if (v > vmax) vmax = v; } }
    const avg = nval ? soma / nval : -1;
    const ader = nval ? dentro / nval : null;
    const E = pesgClass(p, c4);
    const inad = p.indSem ? null : 1 - p.ind;
    let et = 0;
    if (nval < Math.max(1, c4.minMeses)) et = 1;
    else if (avg === 0) et = 2;
    else if (avg > lim + 1e-12) et = 3;
    else if (Math.round(ader * 100 * 1e6) / 1e6 < c4.aderMin - 1e-9) et = 4;
    else if (p.indSem) et = 5;
    else if (Math.round(inad * 100 * 1e6) / 1e6 > c4.inadMaxSel + 1e-9) et = 6;
    else if (E.flag) et = 7;
    const man = manual[p.mat];
    const u3 = m3.get(p.mat);
    const primG = c4.prim == null ? 'ABC' : c4.prim;
    const cEsg = cort && !!c4.soEsg && (E.cls === 'B' || E.cls === 'C');   // cortada com esgoto ativo: so cobranca de esgoto
    const grp = cort ? 0 : (primG.includes(E.cls) ? 0 : ((c4.usarComp !== false && (c4.compAt || '').includes(E.cls)) ? 1 : -1));
    const fora = cort ? ((!cEsg && c4.usarComp === false && !c4.cortadas && !c4.cortPrim) || (!!c4.cortSemEsg && (E.cls === 'B' || E.cls === 'C'))) : grp < 0;
    const t0 = cort ? (cEsg ? 0 : (c4.cortadas ? -1 : (c4.cortPrim ? 5 : 100))) : (c4.usarFiltros ? 0 : (u3 && u3.s2 ? 1 : (u3 && u3.ordem ? 2 : 3)));
    const tier = cort ? t0 : t0 + 10 * Math.max(0, grp);
    const origem = cort ? (cEsg ? 'Cortada, só esgoto' : 'Cortada (só número)') : (u3 && u3.s2 ? 'Lista de prioridade' : 'Complemento de ativas');
    const elig = fora ? false : (cort ? true : (!E.flag && (c4.usarFiltros ? et === 0 : true)));
    const K = {
      ader: 100 - rnd4((ader === null ? 0 : ader) * 100),
      consumo: avg < 0 ? 999 : Math.min(999, rnd4(avg * 10)),
      inad: inad === null ? 100 : Math.min(100, Math.max(0, rnd4(inad * 100))),
      meses: 12 - Math.min(12, nval)
    };
    const chave = Object.keys(K).reduce((a, k) => a + K[k] * mult[k], 0);
    let gord = null;
    if (man === 'OUT') gord = null; else if (man === 'IN') gord = 0; else if (elig) gord = 1;
    const sub = cort ? (u3 && u3.ordem ? u3.ordem : 0) : (c4.usarFiltros ? chave : (t0 < 3 ? (u3.ordem) : Math.min(999, avg < 0 ? 999 : rnd4(avg * 10))));
    const esgv = E.esg === null ? 0 : E.esg;
    const nRef = (c4.tarMin + esgv) * p.eco;
    const nMes = cort ? (cEsg && !(c4.cortEsgZero && p.sit === 1) ? esgv * p.eco : 0) : nRef;           // conta normal mensal (agua + esgoto por economia, ja reajustada); cortadas nao faturam
    const iS = c4.metodo === 'individual' ? (1 - (p.indSem ? p.indAt : p.ind)) : c4.inadProj / 100;   // sem historico: indice medio das ativas (igual ao Excel)
    const shift = c4.inadIgual ? 0 : (c4.inadPos - c4.inadProj) / 100;
    const iC = c4.metodo === 'individual' ? Math.min(1, Math.max(0, iS + shift)) : (c4.inadIgual ? c4.inadProj : c4.inadPos) / 100;
    U.push({ cort, nRef, p, nval, dentro, acima: nval - dentro, zero, vmax, avg, ader, esg: E.esg, esgCls: E.cls, inad, et, man, K, chave, gord, tier, sub, origem, elig, fora, grp, nMes, socMes: nMes * (1 - d), iS, iC, sel: false });
    if (!cort) for (let k = 0; k < 8; k++) if (et === 0 || et > k) wf[k]++;
  }
  const cand = U.filter(u => u.gord !== null);
  cand.sort((a, b) => a.gord - b.gord || a.tier - b.tier || a.sub - b.sub || a.p.seq - b.p.seq);
  let ac = 0;
  cand.forEach((u, k) => { u.ordem = k + 1; u.antes = Math.round(ac * 1e6) / 1e6; ac += q * u.p.eco; });
  for (const u of cand) u.sel = u.antes < need;
  for (const u of U) {
    u.motivo = u.sel ? (u.man === 'IN' ? 'Selecionada: inclusão manual' : 'Selecionada pela ordem de prioridade')
      : u.man === 'OUT' ? 'Excluída manualmente'
        : u.fora ? 'Fora da simulação: grupo não selecionado'
        : !u.elig ? (u.et === 7 || u.esgCls === '?' ? 'Fora: esgoto ativo a validar' : 'Fora do perfil: ' + MOT4[u.et])
          : 'Elegível, fora da meta (excedente)';
  }
  const M = c4.mesImpl;
  const sel = cand.filter(u => u.sel);
  const totSel = sel.reduce((s, u) => s + q * u.p.eco, 0), capN = Math.min(need, totSel);
  const e26 = Math.min(capN, Math.max(0, c4.eco26 == null ? capN : c4.eco26));
  for (const u of sel) u.in26 = u.antes < e26 - 1e-9;
  // cronograma do restante em 2027: tudo em mesImpl, ou dividido conforme c4.dist (economias por mes, 12 posicoes)
  const restTot = Math.max(0, capN - e26);
  let sched = Array(12).fill(0);
  if (Array.isArray(c4.dist) && c4.dist.length === 12) {
    let left = restTot; for (let i = 0; i < 12; i++) { const v = Math.max(0, Math.min(left, Math.round(+c4.dist[i] || 0))); sched[i] = v; left -= v; }
    if (left > 0) { let li = -1; for (let i = 0; i < 12; i++) if (sched[i] > 0) li = i; sched[li < 0 ? Math.min(11, Math.max(0, M - 1)) : li] += left; }
  } else sched[Math.min(11, Math.max(0, M - 1))] = restTot;
  { let cum = 0, mi = 0; const lim = sched.map(v => (cum += v)); for (const u of sel) if (!u.in26) { const x = u.antes - e26 + 1e-9; while (mi < 11 && x >= lim[mi]) mi++; u.mEnt = mi + 1; } }
  const Bm = Array.from({ length: 12 }, () => ({ N: 0, arrS: 0, arrSoc: 0, eco: 0 }));
  const A = { lig: sel.length, ligCort: 0, ecoCort: 0, ecoAt: 0, eco: 0, ecoTS: 0, N: 0, Nc: 0, arrSc: 0, volX: 0, volN: 0, inadW: 0, nAll: 0, Na: 0, Nb: 0, arrSa: 0, arrSb: 0, arrSoca: 0, arrSocb: 0, ecoa: 0, ecob: 0, ligA: 0, ligB: 0, arrS: 0, arrSoc: 0, arrSoc0: 0 };
  for (const u of sel) {
    const e = u.p.eco; if (u.cort) { A.ligCort++; A.ecoCort += e; A.Nc += u.nRef; A.arrSc += u.nRef * (1 - u.iS); } else A.ecoAt += e; A.eco += e; A.ecoTS += q * e; A.N += u.nMes;
    if (!u.cort && u.avg >= 0) { A.volX += u.avg * e; A.volN += e; } A.inadW += (u.inad === null ? 0 : u.inad) * u.nMes;
    A.arrS += u.nMes * (1 - u.iS); A.arrSoc += u.nMes * (1 - d * q) * (1 - u.iC); A.arrSoc0 += u.nMes * (1 - d * q);
    { const k = u.in26 ? 'a' : 'b'; A['N' + k] += u.nMes; A['arrS' + k] += u.nMes * (1 - u.iS); A['arrSoc' + k] += u.nMes * (1 - d * q) * (1 - u.iC); A['eco' + k] += q * e; if (!u.in26) { const b = Bm[u.mEnt - 1]; b.N += u.nMes; b.arrS += u.nMes * (1 - u.iS); b.arrSoc += u.nMes * (1 - d * q) * (1 - u.iC); b.eco += q * e; } A['lig' + (u.in26 ? 'A' : 'B')]++; }
    // por ligacao
    u.redMes = u.nMes * d * q; u.arrSemMes = u.nMes * (1 - u.iS); u.arrComMes = u.nMes * (1 - d * q) * (1 - u.iC); u.impArrMes = u.arrComMes - u.arrSemMes;
    u.m27 = u.in26 ? 12 : 13 - u.mEnt; u.imp27F = -u.redMes * u.m27; u.imp27A = u.impArrMes * u.m27; u.imp26F = u.in26 ? -u.redMes : 0; u.imp26A = u.in26 ? u.impArrMes : 0; u.entrada = u.in26 ? 'dez/26' : MESN3[u.mEnt - 1] + '/27'; u.impAnF = -u.redMes * 12; u.impAnA = u.impArrMes * 12;
  }
  // mensal (2027) e dezembro de 2026
  const mk = () => Array(12).fill(0);
  const dq = d * q;
  const mon = { lig: mk(), eco: mk(), novas: mk(), acum: mk(), base: mk(), fatSem: mk(), fatCom: mk(), redF: mk(), redFA: mk(), arrSem: mk(), arrCom: mk(), impA: mk(), impAA: mk(), inadS: mk(), inadC: mk(), saldoS: mk(), saldoC: mk() };
  const k26 = 1 / (1 + (c4.reaj26 == null ? 0 : c4.reaj26) / 100); // dez/26: tarifa atual, sem o reajuste de jan/27
  const d26 = { novas: A.ecoa, base: c.tsHoje + A.ecoa, fatSem: A.N * k26, fatCom: (A.Na * (1 - dq) + A.Nb) * k26, arrSem: A.arrS * k26, arrCom: (A.arrSoca + A.arrSb) * k26, lig: A.ligA, k26 };
  d26.impF = d26.fatCom - d26.fatSem; d26.impA = d26.arrCom - d26.arrSem;
  d26.inadS = A.N ? 1 - d26.arrSem / d26.fatSem : 0; d26.inadC = d26.fatCom ? 1 - d26.arrCom / d26.fatCom : 0;
  let cN = 0, cAD = 0, ra = 0, rA = 0, ac2 = A.ecoa, sS = 0, sC = 0;
  for (let m = 1; m <= 12; m++) {
    const i = m - 1; cN += Bm[i].N; cAD += Bm[i].arrSoc - Bm[i].arrS;
    mon.lig[i] = A.lig; mon.eco[i] = A.eco; mon.novas[i] = Bm[i].eco; ac2 += mon.novas[i]; mon.acum[i] = ac2; mon.base[i] = c.tsHoje + ac2 + orcMes * Math.min(m, orcMeses);
    mon.fatSem[i] = A.N; mon.fatCom[i] = A.Na * (1 - dq) + A.Nb - dq * cN;
    mon.redF[i] = mon.fatCom[i] - mon.fatSem[i]; ra += mon.redF[i]; mon.redFA[i] = ra;
    mon.arrSem[i] = A.arrS; mon.arrCom[i] = A.arrSoca + A.arrSb + cAD; mon.impA[i] = mon.arrCom[i] - mon.arrSem[i]; rA += mon.impA[i]; mon.impAA[i] = rA;
    mon.inadS[i] = A.N ? 1 - mon.arrSem[i] / mon.fatSem[i] : 0; mon.inadC[i] = A.N ? 1 - mon.arrCom[i] / mon.fatCom[i] : 0;
    sS += mon.fatSem[i] - mon.arrSem[i]; sC += mon.fatCom[i] - mon.arrCom[i]; mon.saldoS[i] = sS; mon.saldoC[i] = sC;
  }
  const sum = a => a.reduce((x, y) => x + y, 0);
  const tot = { fatSem: sum(mon.fatSem), fatCom: sum(mon.fatCom), arrSem: sum(mon.arrSem), arrCom: sum(mon.arrCom) };
  tot.impF = tot.fatCom - tot.fatSem; tot.impA = tot.arrCom - tot.arrSem;
  tot.inadS = tot.fatSem ? 1 - tot.arrSem / tot.fatSem : 0; tot.inadC = tot.fatCom ? 1 - tot.arrCom / tot.fatCom : 0;
  const Neff = A.Na * 12 + Bm.reduce((s, b, i) => s + b.N * (12 - i), 0);
  const mesesEfeito = A.Nb ? (Neff - A.Na * 12) / A.Nb : 13 - M;     // conta normal x meses de efeito em 2027
  const an = { fatN: A.N * 12, fatS: A.N * (1 - dq) * 12, arrN: A.arrS * 12, arrS: A.arrSoc * 12 };
  an.redF = an.fatS - an.fatN; an.redA = an.arrS - an.arrN;
  an.inadS = A.N ? 1 - A.arrS / A.N : 0; an.inadC = A.N ? 1 - A.arrSoc / (A.N * (1 - dq)) : 0;
  an.porLig = A.lig ? an.redA / A.lig : 0; an.porEco = A.ecoTS ? an.redA / A.ecoTS : 0;
  // orcamento: inclusoes ja previstas em 2027 (valor medio por economia ativa da carteira do estudo)
  const perF = A.ecoAt ? -dq * A.N / A.ecoAt : 0, perA = A.ecoAt ? (A.arrSoc - A.arrS) / A.ecoAt : 0;
  const orc = { mes: orcMes, meses: orcMeses, eco: orcTot, perF, perA, novas: mk(), acum: mk(), impF: mk(), impA: mk(), impFA: mk(), impAA: mk() };
  { let a1 = 0, a2 = 0; for (let m = 1; m <= 12; m++) { const i = m - 1; orc.novas[i] = m <= orcMeses ? orcMes : 0; orc.acum[i] = orcMes * Math.min(m, orcMeses); orc.impF[i] = orc.acum[i] * perF; orc.impA[i] = orc.acum[i] * perA; a1 += orc.impF[i]; a2 += orc.impA[i]; orc.impFA[i] = a1; orc.impAA[i] = a2; } }
  orc.tot = { impF: sum(orc.impF), impA: sum(orc.impA) }; orc.anF = orcTot * perF * 12; orc.anA = orcTot * perA * 12;
  const geral = { d26F: d26.impF, d26A: d26.impA, f27: tot.impF + orc.tot.impF, a27: tot.impA + orc.tot.impA, accF: d26.impF + tot.impF + orc.tot.impF, accA: d26.impA + tot.impA + orc.tot.impA, anF: an.redF + orc.anF, anA: an.redA + orc.anA, impF: mk(), impA: mk(), impAA: mk() };
  { let a = d26.impA; for (let i = 0; i < 12; i++) { geral.impF[i] = mon.redF[i] + orc.impF[i]; geral.impA[i] = mon.impA[i] + orc.impA[i]; a += geral.impA[i]; geral.impAA[i] = a; } }
  // acumulado 2026 + 2027
  const tot2 = { impF: d26.impF + tot.impF, impA: d26.impA + tot.impA };
  // comparativo por mes de entrada do restante (os que nao entram em dez/26)
  const comp = [];
  for (let m = 1; m <= 12; m++) {
    const ef = 13 - m;
    const preF = -dq * A.Na, preA = A.arrSoca - A.arrSa, fullF = -dq * (A.Na + A.Nb), fullA = (A.arrSoca - A.arrSa) + (A.arrSocb - A.arrSb);
    const tF = preF * (m - 1) + fullF * ef, tA = preA * (m - 1) + fullA * ef;
    comp.push({ m, ef, preF, preA, mesF: fullF, mesA: fullA, accF: fullF * ef, accA: fullA * ef, impF: tF, impA: tA, tot2F: d26.impF + tF, tot2A: d26.impA + tA, inad: an.inadC, temRest: A.ecob > 0 });
  }
  const sens = c4.sens.map(L => {
    const l = L / 100;
    const iguais = -Neff * dq * (1 - l);
    const posVar = Neff * ((1 - dq) * (1 - l) - (1 - c4.inadProj / 100));
    return { L, iguais, igAn: -A.N * dq * (1 - l) * 12, posVar, pvAn: A.N * ((1 - dq) * (1 - l) - (1 - c4.inadProj / 100)) * 12 };
  });
  // universo
  const apt = U.filter(u => u.elig && !u.cort), aptEco = apt.reduce((a, u) => a + u.p.eco, 0);
  const perfOk = U.filter(u => !u.cort && u.et === 0), perfOkEco = perfOk.reduce((a, u) => a + u.p.eco, 0);
  const orig = o => { const L = sel.filter(u => u.origem === o); return { lig: L.length, eco: L.reduce((a, u) => a + u.p.eco, 0) }; };
  const aptEcoTS = aptEco * q;
  const uni = {
    cort: orig('Cortada (só número)'), cortEsg: orig('Cortada, só esgoto'),
    perfLig: perfOk.length, perfEco: perfOkEco, e2: orig('Lista de prioridade'), comp: orig('Complemento de ativas'), acimaLim: sel.filter(u => !u.cort && u.avg > lim).reduce((a, u) => a + u.p.eco, 0),
    total: U.length, totalEco: U.reduce((a, u) => a + u.p.eco, 0), wf, aptLig: apt.length, aptEco, need,
    maxSel: Math.min(need, aptEcoTS), potencial: c.tsHoje + orcTot + Math.min(aptEcoTS + 0, 1e12), selLig: A.lig, selEco: A.eco, selTS: A.ecoTS,
    falta: Math.max(0, need - A.ecoTS), ating: (c.tsHoje + orcTot + A.ecoTS) / c.metaTotal, baseFinal: c.tsHoje + orcTot + A.ecoTS
  };
  uni.potencial = c.tsHoje + aptEcoTS;
  uni.faltaPot = Math.max(0, c.metaTotal - uni.potencial); uni.atingPot = uni.potencial / c.metaTotal;
  const seg = [1, 2, 3, 4, 5, 6, 7].map(k => ({ k, nome: MOT4[k], lig: U.filter(u => !u.cort && u.et === k).length, eco: U.filter(u => !u.cort && u.et === k).reduce((a, u) => a + u.p.eco, 0) }));
  const perfil = { avg: A.volN ? A.volX / A.volN : 0, inadHist: A.N ? A.inadW / A.N : 0 };
  return { c4, U, cand, sel, A, mon, d26, tot2, orc, geral, orcTot, e26, tot, an, comp, sens, uni, seg, perfil, tarN, tarS: tarN * (1 - d), M, sched, mesesEfeito, q, d, f, mult };
}