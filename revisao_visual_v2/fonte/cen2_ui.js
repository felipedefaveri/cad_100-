// ===== Camada de apresentação (HTML interno de planejamento tarifário). Motor: core3/core4/cen_lib2 =====
const NF=new Intl.NumberFormat('pt-BR');
const int=n=>NF.format(Math.round(n));
const sgn=n=>n<-0.5?'−':'';
const rs=n=>sgn(n)+'R$ '+int(Math.abs(n));
const mi=(n,d=2)=>sgn(n)+'R$ '+(Math.abs(n)/1e6).toLocaleString('pt-BR',{minimumFractionDigits:d,maximumFractionDigits:d})+' mi';
const mil=n=>sgn(n)+'R$ '+int(Math.abs(n)/1e3)+' mil';
const pc=(v,d=1)=>(v*100).toLocaleString('pt-BR',{minimumFractionDigits:d,maximumFractionDigits:d})+'%';
const nv=(n,f)=>'<span class="'+(n<-0.5?'neg':'')+'" title="'+rs(n)+'">'+f(n)+'</span>';
const $=s=>document.querySelector(s);
const MES=['jan','fev','mar','abr','mai','jun','jul','ago','set','out','nov','dez'];
const MESL=['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'];
const COL={C:'#003A66',B:'#4F7699',A:'#9DB4C8',CE:'#8C7B5A',DE:'#B9AD92',CO:'#C3C9CF'};
const DK={A:1,CO:1,DE:1};
const NOTA={C:'',B:'',A:'',CE:'só número: sem faturamento e sem arrecadação',DE:'água não ativa; só o esgoto é cobrado, com 50% de desconto',CO:'só número: sem faturamento e sem arrecadação'};
const RANK=['Cenário de maior impacto financeiro','Cenário de impacto intermediário','Cenário de menor impacto financeiro'];
const SECS=[['visao','Visão geral'],['c1','Cenário 1'],['c2','Cenário 2'],['c3','Cenário 3'],['comp','Comparativo financeiro'],['cron','Cronograma de implantação'],['mapa','Mapa das ligações'],['prem','Premissas e metodologia']];
let GEO={d:null},MP={map:null},R=null,CX=null,O3=null,X=null,B=null,PM=null,RK=[],ST={ent:0,sec:'visao',coll:false};
try{const s=localStorage.getItem('cen2v1');if(s)ST={...ST,...JSON.parse(s)}}catch(e){}
const save=()=>{try{localStorage.setItem('cen2v1',JSON.stringify(ST))}catch(e){}};
const entL=m=>m===0?'dezembro/2026':MESL[m-1]+'/2027';
const entS=m=>m===0?'dez/26':MES[m-1]+'/27';

function boot(j){
  GEO.d=j.geo||null;
  R=prep(j.rows,j.cart);const R3=prep(j.rows.filter(r=>r[4]!==2),j.cart);
  CX={...DEF,pctMes:[...DEF.pctMes],aguaEco:DEF4.tarMin,esgColV:DEF4.esgCol,esgTratV:DEF4.esgTrat};
  O3=run(R3,CX,{});
  shell();compute();render();
}
function compute(){
  const o=ST.ent===0?{eco26:1e9,mesImpl:1}:{eco26:0,mesImpl:ST.ent};
  X=cenarios({DEF4,run4},R,CX,O3,o);
  B=limites({DEF4,run4},R,CX,O3,o,X);
  PM=porMes(X);
  const ord=[0,1,2].sort((a,b)=>X.out[a].T.accA-X.out[b].T.accA);
  RK=[];ord.forEach((k,i)=>RK[k]=i);
}
// ---------- estrutura
function shell(){
  const ops=['<option value="0">Dezembro/2026</option>'].concat(MESL.map((m,i)=>'<option value="'+(i+1)+'">'+m.charAt(0).toUpperCase()+m.slice(1)+'/2027</option>')).join('');
  document.body.innerHTML='<div class="app'+(ST.coll?' coll':'')+'" id="app"><aside id="nav"><div class="brand"><img src="__LOGO__" alt="Águas do Imperador, Grupo Águas do Brasil"><div class="sys">Inteligência Comercial<span>Planejamento Tarifário 2027</span></div></div><nav aria-label="Seções"><ul>'+
   SECS.map(([id,t],i)=>'<li><a href="#'+id+'" data-id="'+id+'" title="'+t+'"><span class="n">0'+(i+1)+'</span><span class="t">'+t+'</span></a></li>').join('')+
   '</ul></nav><button id="coll" type="button" title="Recolher ou expandir o menu"><span class="t">Recolher menu</span><span aria-hidden="true">'+(ST.coll?'›':'‹')+'</span></button></aside><main><div class="bar"><div class="ctx">Meta institucional: 20.000 economias com tarifa social · impacto de dez/2026 a dez/2027</div><div><label for="ent">Implantação das 8.927 economias adicionais em</label><select id="ent">'+ops+'</select></div></div><div class="page" id="page"></div></main></div>';
  $('#ent').value=String(ST.ent);
  $('#ent').onchange=e=>{ST.ent=+e.target.value;save();compute();render()};
  $('#coll').onclick=()=>{ST.coll=!ST.coll;save();$('#app').classList.toggle('coll',ST.coll);$('#coll span[aria-hidden]').textContent=ST.coll?'›':'‹'};
  window.addEventListener('hashchange',()=>{route();render(true)});
  route();
}
function route(){const h=(location.hash||'').replace('#','');if(SECS.some(s=>s[0]===h))ST.sec=h;save()}
function render(top){
  document.querySelectorAll('nav a').forEach(a=>a.getAttribute('data-id')===ST.sec?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
  const f={visao:pVisao,c1:()=>pCen(0),c2:()=>pCen(1),c3:()=>pCen(2),comp:pComp,cron:pCron,mapa:pMapa,prem:pPrem}[ST.sec];
  $('#page').innerHTML=f()+'<p class="note" style="margin-top:36px;border-top:1px solid var(--rule);padding-top:10px">Base: ligações das comunidades de Petrópolis, histórico de nov/2025 a out/2026. Valores negativos indicam redução. Elaboração: Inteligência Comercial, Águas do Imperador.</p>';
  if(top)window.scrollTo(0,0);
  if(ST.sec==='mapa')initMapa();
}
// ---------- componentes
function legend(gs){return '<div class="leg">'+gs.map(g=>'<span><i class="sw" style="background:'+COL[g]+'"></i>'+GR[g].nome+'</span>').join('')+'</div>'}
function stack(rows,total){
  return '<div class="stk">'+rows.filter(r=>r.eco>0.5).map(r=>{const w=r.eco/total*100;return '<i class="'+(DK[r.g]?'dk':'')+'" style="width:'+w+'%;background:'+COL[r.g]+'" title="'+GR[r.g].nome+': '+int(r.eco)+' economias">'+(w>8?int(r.eco):'')+'</i>'}).join('')+'</div>';
}
function metaEq(){
  const tot=CX.metaTotal,a=CX.tsHoje,o=X.orcN,n=X.need;
  return '<div class="eq"><div class="it"><div class="v">'+int(a)+'</div><div class="l">economias com tarifa social hoje</div></div><div class="op">+</div><div class="it"><div class="v">'+int(o)+'</div><div class="l">previstas no orçamento 2027<br>(100 por mês)</div></div><div class="op">+</div><div class="it"><div class="v">'+int(n)+'</div><div class="l">adicionais, objeto do estudo</div></div><div class="op">=</div><div class="it tot"><div class="v">'+int(tot)+'</div><div class="l">meta institucional</div></div></div>'+
   '<div class="mbar" role="img" aria-label="Composição da meta"><i style="width:'+a/tot*100+'%;background:var(--navy)"></i><i style="width:'+o/tot*100+'%;background:var(--soft)"></i><i style="width:'+n/tot*100+'%;background:var(--mid)"></i></div><div class="mbar-l"><span style="width:'+a/tot*100+'%">Base atual</span><span style="width:'+o/tot*100+'%"></span><span>Orçamento 2027 e adicionais</span></div>';
}
function head(eb,t,lead){return '<p class="eyebrow">'+eb+'</p><h1>'+t+'</h1><hr class="t">'+(lead?'<p class="lead">'+lead+'</p>':'')}
function sum(rows,k){return rows.reduce((a,r)=>a+(r[k]||0),0)}
function adic(z){const r=z.rows;return {fatSem:sum(r,'fatSemM'),fatCom:sum(r,'fatComM'),dF:sum(r,'dFm'),arrSem:sum(r,'arrSemM'),arrCom:sum(r,'arrComM'),dA:sum(r,'dAm'),d26F:sum(r,'d26F'),d26A:sum(r,'d26A'),d27F:sum(r,'d27F'),d27A:sum(r,'d27A')}}
const CEN_INAD=INAD/100;
// ---------- visão geral
function pVisao(){
  const T=X.out.map(z=>z.T),iMax=RK.indexOf(0),iMin=RK.indexOf(2);
  const dA=T[iMin].accA-T[iMax].accA,dF=T[iMin].accF-T[iMax].accF;
  let h=head('Visão geral','Ampliação da tarifa social','Hoje há '+int(CX.tsHoje)+' economias com tarifa social e o orçamento de 2027 já prevê '+int(X.orcN)+' inclusões, na proporção de 100 por mês. Para chegar às '+int(CX.metaTotal)+' da meta institucional faltam '+int(X.need)+' economias. Os três cenários atingem a mesma meta e diferem no grupo de ligações que entra primeiro.');
  h+=metaEq();
  h+='<h2>Os três cenários</h2><p class="sub">Composição das '+int(X.need)+' economias adicionais e redução acumulada de dez/2026 a dez/2027 (adicionais com entrada em '+entL(ST.ent)+', mais o orçamento 2027).</p>';
  h+=legend(['C','B','A','CE','DE','CO']);
  h+='<div class="sc h"><div>Cenário</div><div>Composição das economias adicionais</div><div class="r">Redução de arrecadação</div><div class="r">Redução de faturamento</div><div class="r">Arrecadação, ano recorrente</div></div>';
  X.out.forEach((z,k)=>{const t=z.T;
    h+='<div class="sc"><div class="nm"><a href="#c'+(k+1)+'"><b>'+z.S.nome+'</b></a><div>'+z.S.desc+'</div></div><div>'+stack(z.rows,X.need)+'</div>'+
     '<div class="r" data-l="Redução de arrecadação"><div class="big neg" title="'+rs(t.accA)+'">'+mi(t.accA)+'</div><div class="rk">'+RANK[RK[k]]+'</div></div>'+
     '<div class="r" data-l="Redução de faturamento"><div class="big neg" title="'+rs(t.accF)+'">'+mi(t.accF)+'</div></div>'+
     '<div class="r" data-l="Arrecadação, ano recorrente"><div class="big neg" title="'+rs(t.anA)+'">'+mi(t.anA)+'</div></div></div>';
  });
  h+='<p class="lead" style="margin-top:18px;border-left:3px solid var(--navy);padding-left:14px">Entre o cenário de maior e o de menor impacto financeiro, a diferença é de <b>'+mi(dA).replace('−','')+'</b> na arrecadação e de <b>'+mi(dF).replace('−','')+'</b> no faturamento acumulados de dez/2026 a dez/2027.</p>';
  h+='<p class="note">Os valores incluem as '+int(X.orcN)+' economias do orçamento 2027, contabilizadas uma única vez e iguais nos três cenários. O detalhe de cada cenário separa as adicionais do orçamento. A comparação entre os cenários considera apenas a dimensão financeira estudada; não avalia critérios sociais, regulatórios ou operacionais.</p>';
  return h;
}
// ---------- cenário
function pCen(k){
  const z=X.out[k],T=z.T,a=adic(z),o=X.orc;
  let h=head(RANK[RK[k]],z.S.nome,z.S.desc+'. A ordem dos grupos abaixo é a ordem de entrada: cada grupo é usado por inteiro antes de passar ao seguinte, até completar as '+int(X.need)+' economias adicionais.');
  h+='<h2>Composição da carteira</h2><p class="sub">Economias necessárias para atingir a meta: '+int(CX.metaTotal)+' − '+int(CX.tsHoje)+' (base atual) − '+int(X.orcN)+' (orçamento 2027) = <b>'+int(X.need)+'</b>.</p>';
  h+='<div style="max-width:760px">'+stack(z.rows,X.need)+'</div>';
  h+='<div class="tw" style="margin-top:10px"><table class="fin"><thead><tr><th class="l" style="width:46px">Ordem</th><th class="l">Grupo de clientes</th><th class="l">Função</th><th>Disponível<br>(economias)</th><th>Selecionadas<br>(economias)</th><th>Ligações<br>selecionadas</th><th class="l" style="min-width:150px">Participação no total</th></tr></thead><tbody>';
  z.rows.forEach((r,i)=>{h+='<tr><td class="l">'+(i+1)+'</td><td class="l"><span class="sw" style="background:'+COL[r.g]+'"></span>'+r.nome+(NOTA[r.g]?'<small>'+NOTA[r.g]+'</small>':'')+'</td><td class="l">'+(r.papel==='prioridade'?'Prioridade':'Complemento')+'</td><td>'+int(r.disp)+'</td><td>'+int(r.eco)+(r.eco<r.disp-0.5?'<small>'+int(r.disp-r.eco)+' não usadas</small>':'')+'</td><td>'+int(r.ligs)+'</td><td class="l">'+pc(r.eco/X.need)+'<span class="pbar"><i style="width:'+(r.eco/X.need*100)+'%"></i></span></td></tr>'});
  h+='<tr class="tot"><td></td><td class="l">Adicionais selecionadas</td><td></td><td></td><td>'+int(T.estudo)+'</td><td>'+int(sum(z.rows,'ligs'))+'</td><td class="l">100,0%</td></tr>';
  h+='<tr class="sub"><td></td><td class="l">Orçamento 2027, contabilizado à parte</td><td></td><td></td><td>'+int(X.orcN)+'</td><td></td><td class="l">100 por mês, de janeiro a dezembro</td></tr>';
  h+='<tr class="sub"><td></td><td class="l">Base atual com tarifa social</td><td></td><td></td><td>'+int(CX.tsHoje)+'</td><td></td><td></td></tr>';
  h+='<tr class="tot"><td></td><td class="l">Total com tarifa social após a implantação</td><td></td><td></td><td>'+int(T.total)+'</td><td></td><td class="l">'+(T.falta>0.5?'faltam '+int(T.falta)+' para a meta':'meta de '+int(CX.metaTotal)+' atingida')+'</td></tr></tbody></table></div>';
  // resultado mensal
  h+='<h2>Resultado financeiro mensal</h2><p class="sub">Valores por mês, com a tarifa de 2027 e todas as economias já na tarifa social (implantação completa). As adicionais são o objeto do estudo; o orçamento 2027 é calculado à parte, pela conta média da carteira.</p>';
  const og={fatSem:o.fatSemM,fatCom:o.fatComM,dF:o.dFm,arrSem:o.arrSemM,arrCom:o.arrComM,dA:o.dAm};
  const rowv=(lab,key,cls,neg)=>'<tr class="'+(cls||'')+'"><td class="l">'+lab+'</td><td class="num">'+(neg?nv(a[key],rs):rs(a[key]))+'</td><td class="num">'+(neg?nv(og[key],rs):rs(og[key]))+'</td><td class="num">'+(neg?nv(a[key]+og[key],rs):rs(a[key]+og[key]))+'</td></tr>';
  h+='<div class="tw"><table class="fin" style="max-width:860px"><thead><tr><th class="l">Por mês (R$)</th><th>Adicionais<br>('+int(X.need)+' economias)</th><th>Orçamento 2027<br>('+int(X.orcN)+' economias)</th><th>Total do cenário</th></tr></thead><tbody>'+
   rowv('Faturamento normal de referência','fatSem')+rowv('Faturamento após a tarifa social','fatCom')+rowv('Redução de faturamento','dF','tot',1)+
   rowv('Arrecadação normal de referência','arrSem')+rowv('Arrecadação após a tarifa social','arrCom')+rowv('Redução de arrecadação','dA','tot',1)+
   '<tr><td class="l">Inadimplência utilizada<small>percentual único, definido pelo corporativo</small></td><td>'+pc(CEN_INAD,2)+'</td><td>'+pc(CEN_INAD,2)+'</td><td>'+pc(CEN_INAD,2)+'</td></tr></tbody></table></div>';
  // periodos
  h+='<h2>Período de impacto</h2><p class="sub">Adicionais com entrada em '+entL(ST.ent)+'. Dezembro de 2026 usa a tarifa atual, sem reajuste; o reajuste de '+pc(CX.reajuste/100,4)+' vale a partir de janeiro de 2027. O orçamento 2027 não tem efeito em dezembro de 2026.</p>';
  const per=(lab,aF,oF,aA,oA,cls)=>'<tr class="'+(cls||'')+'"><td class="l">'+lab+'</td><td class="num">'+nv(aF,rs)+'</td><td class="num">'+nv(oF,rs)+'</td><td class="num">'+nv(aF+oF,rs)+'</td><td class="num">'+nv(aA,rs)+'</td><td class="num">'+nv(oA,rs)+'</td><td class="num">'+nv(aA+oA,rs)+'</td></tr>';
  h+='<div class="tw"><table class="fin"><thead><tr><th class="l" rowspan="2">Período</th><th colspan="3" style="text-align:center">Redução de faturamento (R$)</th><th colspan="3" style="text-align:center">Redução de arrecadação (R$)</th></tr><tr><th>Adicionais</th><th>Orçamento</th><th>Total</th><th>Adicionais</th><th>Orçamento</th><th>Total</th></tr></thead><tbody>'+
   per('Dezembro de 2026',a.d26F,0,a.d26A,0)+per('Durante 2027 (janeiro a dezembro)',a.d27F,o.d27F,a.d27A,o.d27A)+per('Acumulado, dez/2026 a dez/2027',a.d26F+a.d27F,o.d27F,a.d26A+a.d27A,o.d27A,'tot')+
   '<tr class="grp"><td class="l" colspan="7">Efeito anual após a implantação completa</td></tr>'+per('Anual recorrente (12 meses)',a.dF*12,og.dF*12,a.dA*12,og.dA*12,'tot')+'</tbody></table></div>';
  h+='<p class="note">O anual recorrente é a redução em 12 meses com todas as economias na tarifa social; não depende do mês de implantação e não deve ser somado ao acumulado do período.</p>';
  return h;
}
// ---------- gráficos SVG
function barsH(rows,opt){
  // rows: {t:'head',label}|{label,v,color,ref,sub}
  const W=1000,L=250,Rr=120,bh=17,gap=7,hg=26;let y=8,s='',max=opt.max;
  const sx=v=>L+(W-L-Rr)*v/max;
  const ticks=[];for(let t=0;t<=max+1e-6;t+=opt.step)ticks.push(t);
  let body='';
  rows.forEach(r=>{
    if(r.t==='head'){y+=hg-6;body+='<text x="0" y="'+(y)+'" style="font-weight:600;fill:var(--navy)">'+r.label+'</text>'+(r.sub?'<text class="ax" x="'+(L-6)+'" y="'+y+'" text-anchor="end"></text>':'');y+=8;return}
    body+='<text class="ax" x="'+(L-10)+'" y="'+(y+bh-4)+'" text-anchor="end">'+r.label+'</text>';
    if(r.ref)body+='<rect x="'+L+'" y="'+y+'" width="'+Math.max(1,sx(r.v)-L)+'" height="'+bh+'" fill="none" stroke="'+r.color+'" stroke-width="1.5" stroke-dasharray="5 3"/>';
    else body+='<rect x="'+L+'" y="'+y+'" width="'+Math.max(1,sx(r.v)-L)+'" height="'+bh+'" fill="'+r.color+'"/>';
    body+='<text x="'+(sx(r.v)+8)+'" y="'+(y+bh-4)+'" style="font-weight:'+(r.ref?400:600)+';font-style:'+(r.ref?'italic':'normal')+'">−'+opt.fmt(r.v)+'</text>';
    y+=bh+gap;
  });
  const H=y+22;
  s='<svg class="ch" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="'+(opt.aria||'')+'">';
  ticks.forEach(t=>{s+='<line class="gl" x1="'+sx(t)+'" x2="'+sx(t)+'" y1="0" y2="'+(H-20)+'"/><text class="ax" x="'+sx(t)+'" y="'+(H-4)+'" text-anchor="middle">'+opt.tf(t)+'</text>'});
  s+='<line class="al" x1="'+L+'" x2="'+L+'" y1="0" y2="'+(H-20)+'"/>'+body+'</svg>';
  return s;
}
function colsStack(pts,series,opt){
  const W=1000,Hh=opt.h||250,L=54,Rr=20,Tp=18,Bt=26,n=pts.length,bw=(W-L-Rr)/n;
  const sx=i=>L+bw*i+bw/2,sy=v=>Tp+(Hh-Tp-Bt)*(1-v/opt.max);
  let s='<svg class="ch" viewBox="0 0 '+W+' '+Hh+'" role="img" aria-label="'+(opt.aria||'')+'">';
  for(let t=0;t<=opt.max;t+=opt.step)s+='<line class="gl" x1="'+L+'" x2="'+(W-Rr)+'" y1="'+sy(t)+'" y2="'+sy(t)+'"/><text class="ax" x="'+(L-8)+'" y="'+(sy(t)+4)+'" text-anchor="end">'+opt.tf(t)+'</text>';
  pts.forEach((p,i)=>{let acc=0;series.forEach(sr=>{const v=sr.v[i];if(v>0){s+='<rect x="'+(sx(i)-bw*.34)+'" y="'+sy(acc+v)+'" width="'+bw*.68+'" height="'+(sy(acc)-sy(acc+v))+'" fill="'+sr.c+'"/>';acc+=v}});
    s+='<text class="ax" x="'+sx(i)+'" y="'+(Hh-8)+'" text-anchor="middle">'+p+'</text>';
    if(opt.tops&&opt.tops.includes(i))s+='<text x="'+sx(i)+'" y="'+(sy(acc)-5)+'" text-anchor="middle" style="font-weight:600;font-size:11.5px">'+opt.tf(acc)+'</text>'});
  if(opt.line)s+='<line x1="'+L+'" x2="'+(W-Rr)+'" y1="'+sy(opt.line.v)+'" y2="'+sy(opt.line.v)+'" stroke="var(--ink)" stroke-dasharray="4 3"/><text class="ax" x="'+(W-Rr)+'" y="'+(sy(opt.line.v)-5)+'" text-anchor="end">'+opt.line.l+'</text>';
  return s+'</svg>';
}
function linesStep(pts,lines,opt){
  const W=1000,Hh=opt.h||260,L=62,Rr=opt.nolab?20:96,Tp=(opt.marks&&opt.marks.length)?50:20,Bt=26,n=pts.length,bw=(W-L-Rr)/n;
  const sx=i=>L+bw*i+bw/2,sy=v=>Tp+(Hh-Tp-Bt)*(1-v/opt.max);
  let s='<svg class="ch" viewBox="0 0 '+W+' '+Hh+'" role="img" aria-label="'+(opt.aria||'')+'">';
  for(let t=0;t<=opt.max+1e-6;t+=opt.step)s+='<line class="gl" x1="'+L+'" x2="'+(W-Rr)+'" y1="'+sy(t)+'" y2="'+sy(t)+'"/><text class="ax" x="'+(L-8)+'" y="'+(sy(t)+4)+'" text-anchor="end">'+opt.tf(t)+'</text>';
  pts.forEach((p,i)=>{s+='<text class="ax" x="'+sx(i)+'" y="'+(Hh-8)+'" text-anchor="middle">'+p+'</text>'});
  (opt.marks||[]).forEach(m=>{s+='<line x1="'+(sx(m.i)-bw/2)+'" x2="'+(sx(m.i)-bw/2)+'" y1="'+(m.y-10)+'" y2="'+(Hh-Bt)+'" stroke="'+(m.c||'var(--navy)')+'" stroke-dasharray="3 3"/><text class="ax" x="'+(sx(m.i)-bw/2+5)+'" y="'+m.y+'" style="fill:'+(m.c||'var(--navy)')+'">'+m.l+'</text>'});
  lines.forEach(ln=>{
    if(opt.step_){let d='';ln.v.forEach((v,i)=>{const x0=sx(i)-bw/2,x1=sx(i)+bw/2;d+=(i?'L':'M')+x0+' '+sy(v)+'L'+x1+' '+sy(v)});s+='<path d="'+d+'" fill="none" stroke="'+ln.c+'" stroke-width="2.4" '+(ln.d?'stroke-dasharray="'+ln.d+'"':'')+'/>'}
    else{let d='';ln.v.forEach((v,i)=>{d+=(i?'L':'M')+sx(i)+' '+sy(v)});s+='<path d="'+d+'" fill="none" stroke="'+ln.c+'" stroke-width="2.4" '+(ln.d?'stroke-dasharray="'+ln.d+'"':'')+'/>'+ln.v.map((v,i)=>'<circle cx="'+sx(i)+'" cy="'+sy(v)+'" r="'+(opt.sel===i?5:2.4)+'" fill="'+(opt.sel===i?'#fff':ln.c)+'" stroke="'+ln.c+'" stroke-width="'+(opt.sel===i?2.4:0)+'"/>').join('')}
    const li=ln.v.length-1;if(!opt.nolab)s+='<text x="'+(W-Rr+8)+'" y="'+(sy(ln.v[li])+4)+'" style="font-weight:600;fill:'+ln.c+'">'+ln.l+'</text>';
  });
  return s+'</svg>';
}
const LC=['#003A66','#4F7699','#7A8791'],LD=['','','6 3'];
// ---------- comparativo
function pComp(){
  const T=X.out.map(z=>z.T),iMax=RK.indexOf(0),iMin=RK.indexOf(2);
  const dA=T[iMin].accA-T[iMax].accA;
  let h=head('Comparativo financeiro','Impacto financeiro dos três cenários','Com a entrada das adicionais em '+entL(ST.ent)+', a redução de arrecadação de dez/2026 a dez/2027 vai de '+mi(T[iMin].accA).replace('−','')+' ('+X.out[iMin].S.nome.toLowerCase()+') a '+mi(T[iMax].accA).replace('−','')+' ('+X.out[iMax].S.nome.toLowerCase()+'), uma diferença de '+mi(dA).replace('−','')+'.');
  const rows=[];
  X.out.forEach((z,k)=>{rows.push({t:'head',label:z.S.nome+' · '+RANK[RK[k]].toLowerCase()});rows.push({label:'Faturamento',v:-z.T.accF,color:'#003A66'});rows.push({label:'Arrecadação',v:-z.T.accA,color:'#4F7699'})});
  rows.push({t:'head',label:'Referências matemáticas da base (não são carteiras operacionais)'});
  rows.push({label:'Maior impacto possível · faturamento',v:-B.F.pior.acc,color:'#003A66',ref:1});
  rows.push({label:'Maior impacto possível · arrecadação',v:-B.A.pior.acc,color:'#4F7699',ref:1});
  rows.push({label:'Menor impacto possível · faturamento',v:-B.F.melhor.acc,color:'#003A66',ref:1});
  rows.push({label:'Menor impacto possível · arrecadação',v:-B.A.melhor.acc,color:'#4F7699',ref:1});
  const mx=Math.ceil(Math.max(...rows.filter(r=>r.v).map(r=>r.v))/1e6)*1e6;
  h+='<h2>Redução acumulada, dez/2026 a dez/2027</h2><p class="sub">Inclui o orçamento 2027. Barras cheias: cenários. Barras tracejadas: limites da base, sem relação com a ordem de entrada dos cenários.</p>';
  h+='<div style="max-width:1000px">'+barsH(rows,{max:mx,step:1e6,fmt:v=>mi(v),tf:t=>t?int(t/1e6)+' mi':'0',aria:'Redução acumulada de faturamento e arrecadação por cenário'})+'</div>';
  h+='<div class="leg"><span><i class="sw" style="background:#003A66"></i>Faturamento</span><span><i class="sw" style="background:#4F7699"></i>Arrecadação</span></div>';
  // demonstrativo período
  h+='<h2>Demonstrativo do período</h2><p class="sub">Redução em relação à tarifa normal, adicionais e orçamento 2027 somados. Passe o cursor sobre um valor para ver o número completo.</p>';
  h+='<div class="tw"><table class="fin"><thead><tr><th class="l" rowspan="2">Cenário</th><th colspan="3" style="text-align:center">Faturamento</th><th colspan="3" style="text-align:center">Arrecadação</th></tr><tr><th>Dez/2026</th><th>2027</th><th>Acumulado</th><th>Dez/2026</th><th>2027</th><th>Acumulado</th></tr></thead><tbody>'+
   X.out.map((z,k)=>{const t=z.T;return '<tr><td class="l"><b>'+z.S.nome+'</b><small>'+RANK[RK[k]]+'</small></td><td>'+nv(t.d26F,mi)+'</td><td>'+nv(t.d27F,mi)+'</td><td><b>'+nv(t.accF,mi)+'</b></td><td>'+nv(t.d26A,mi)+'</td><td>'+nv(t.d27A,mi)+'</td><td><b>'+nv(t.accA,mi)+'</b></td></tr>'}).join('')+'</tbody></table></div>';
  h+='<h2>Efeito recorrente e economias atingidas</h2><p class="sub">O efeito recorrente é anual, com a implantação completa, e não depende do mês escolhido. A diferença é medida contra o cenário de menor impacto financeiro, sobre os valores completos.</p>';
  h+='<div class="tw"><table class="fin"><thead><tr><th class="l">Cenário</th><th>Economias adicionais</th><th>Total com tarifa social</th><th>Faturamento<br>anual recorrente</th><th>Arrecadação<br>anual recorrente</th><th>Diferença na arrecadação acumulada</th></tr></thead><tbody>'+
   X.out.map((z,k)=>{const t=z.T;const d=t.accA-T[iMin].accA;return '<tr><td class="l"><b>'+z.S.nome+'</b></td><td>'+int(t.estudo)+'</td><td>'+int(t.total)+'</td><td>'+nv(t.anF,mi)+'</td><td>'+nv(t.anA,mi)+'</td><td>'+(k===iMin?'—':nv(d,mi))+'</td></tr>'}).join('')+'</tbody></table></div>';
  h+='<h2>Referências matemáticas da base</h2><p class="sub">Maior e menor redução que a base permitiria para as mesmas '+int(X.need)+' economias adicionais, escolhendo as de maior ou de menor perda, sem a ordem de prioridade dos cenários.</p>';
  h+='<div class="tw"><table class="fin ref"><thead><tr><th class="l">Referência</th><th>Faturamento<br>acumulado</th><th>Arrecadação<br>acumulada</th><th>Arrecadação<br>anual recorrente</th></tr></thead><tbody>'+
   ['pior','melhor'].map(k=>'<tr><td class="l">'+(k==='pior'?'Maior impacto possível':'Menor impacto possível')+'</td><td>'+nv(B.F[k].acc,mi)+'</td><td>'+nv(B.A[k].acc,mi)+'</td><td>'+nv(B.A[k].an,mi)+'</td></tr>').join('')+'</tbody></table></div>';
  h+='<p class="note">São referências matemáticas: a seleção que maximiza (ou minimiza) a redução de faturamento não é a mesma que faz o mesmo com a arrecadação, e por isso as duas colunas não representam uma única carteira. O cálculo admite fracionar economias de uma mesma ligação, o que uma carteira real não permite. Em relação a esses limites, o cenário de maior impacto fica a '+pc(1-T[iMax].accF/B.F.pior.acc,1)+' do máximo em faturamento e a '+pc(1-T[iMax].accA/B.A.pior.acc,1)+' em arrecadação; o de menor impacto fica '+pc(T[iMin].accF/B.F.melhor.acc-1,1)+' acima do mínimo em faturamento e '+pc(T[iMin].accA/B.A.melhor.acc-1,1)+' em arrecadação.</p>';
  return h;
}
// ---------- cronograma
function pCron(){
  const ent=ST.ent,est=X.need,labs=['dez/26'].concat(MES.map(m=>m+'/27'));
  const base=labs.map(()=>CX.tsHoje),orc=labs.map((_,i)=>X.orc.eco/12*i),ad=labs.map((_,i)=>(ent===0||i>=ent)?est:0);
  let h=head('Cronograma de implantação','Cronograma de implantação','As '+int(est)+' economias adicionais passam para a tarifa social em '+entL(ent)+'; o orçamento 2027 entra à razão de 100 por mês a partir de janeiro. Troque o mês de implantação na barra superior: os gráficos e as tabelas se atualizam.');
  h+='<h2>Economias com tarifa social</h2><p class="sub">Base atual, orçamento 2027 e adicionais, no fim de cada mês.</p>';
  h+='<div style="max-width:1000px">'+colsStack(labs,[{v:base,c:'#003A66'},{v:orc,c:'#9DB4C8'},{v:ad,c:'#4F7699'}],{max:20000,step:5000,tf:t=>int(t),tops:[0,ent,12],line:{v:CX.metaTotal,l:''},aria:'Evolução das economias com tarifa social'})+'</div>';
  h+='<div class="leg"><span><i class="sw" style="background:#003A66"></i>Base atual ('+int(CX.tsHoje)+')</span><span><i class="sw" style="background:#9DB4C8"></i>Orçamento 2027</span><span><i class="sw" style="background:#4F7699"></i>Adicionais do estudo</span><span>- - - Meta institucional ('+int(CX.metaTotal)+')</span></div>';
  // linhas mensais
  const mser=X.out.map(z=>[Math.abs(z.T.d26A)].concat(z.T.monA.map(v=>Math.abs(v))));
  const mx=Math.ceil(Math.max(...mser.flat())/1e5)*1e5;
  const marks=[];
  if(ent===0)marks.push({i:0,l:'Adicionais na tarifa social desde dez/26',c:'#003A66',y:14}),marks.push({i:1,l:'Reajuste de 9,2049% em jan/27',c:'#7A8791',y:32});
  else if(ent===1)marks.push({i:1,l:'Reajuste de 9,2049% e entrada das adicionais',c:'#003A66',y:14});
  else marks.push({i:1,l:'Reajuste de 9,2049% em jan/27',c:'#7A8791',y:14}),marks.push({i:ent,l:'Adicionais na tarifa social',c:'#003A66',y:32});
  h+='<h2>Redução mensal de arrecadação</h2><p class="sub">Por mês, com o orçamento 2027 incluído. Antes da entrada das adicionais só o orçamento reduz a arrecadação; a partir dela a redução passa ao patamar do cenário.</p>';
  h+='<div style="max-width:1000px">'+linesStep(labs,X.out.map((z,k)=>({v:mser[k],c:LC[k],d:LD[k],l:z.S.nome})),{max:mx,step:mx>=6e5?1e5*2:1e5,tf:t=>t?int(t/1e3)+' mil':'0',step_:1,marks,aria:'Redução mensal de arrecadação por cenário'})+'</div>';
  // acumulado por mes
  const acc=PM.map(p=>p.map(x=>-x.A));
  const mx2=Math.ceil(Math.max(...acc.flat())/1e6)*1e6;
  h+='<h2>Redução acumulada segundo o mês de implantação</h2><p class="sub">Redução de arrecadação de dez/2026 a dez/2027 se as adicionais entrassem em cada mês. O círculo vazio marca o mês escolhido. Quanto mais tarde a entrada, menor o efeito dentro do exercício; o efeito anual recorrente permanece (arrecadação: '+X.out.map((z,k)=>z.S.nome.replace('Cenário ','C')+' '+mi(z.T.anA).replace('−','')).join('; ')+').</p>';
  h+='<div style="max-width:1000px">'+linesStep(labs,X.out.map((z,k)=>({v:acc[k],c:LC[k],d:LD[k],l:z.S.nome})),{max:mx2,step:1e6,tf:t=>t?int(t/1e6)+' mi':'0',sel:ent,h:250,nolab:1,aria:'Redução acumulada de arrecadação segundo o mês de implantação'})+'</div><div class="leg">'+X.out.map((z,k)=>'<span><i class="sw" style="background:'+LC[k]+'"></i>'+z.S.nome+'</span>').join('')+'</div>';
  // tabela mensal
  let tb='<div class="tw"><table class="fin"><thead><tr><th class="l" rowspan="2">Mês</th><th rowspan="2">Economias com<br>tarifa social</th>'+X.out.map(z=>'<th colspan="2" style="text-align:center">'+z.S.nome+'</th>').join('')+'</tr><tr>'+X.out.map(()=>'<th>Faturamento</th><th>Arrecadação</th>').join('')+'</tr></thead><tbody>';
  labs.forEach((l,i)=>{tb+='<tr><td class="l">'+l+'</td><td>'+int(base[i]+orc[i]+ad[i])+'</td>'+X.out.map(z=>{const f=i===0?z.T.d26F:z.T.monF[i-1],a=i===0?z.T.d26A:z.T.monA[i-1];return '<td>'+nv(f,rs)+'</td><td>'+nv(a,rs)+'</td>'}).join('')+'</tr>'});
  tb+='<tr class="tot"><td class="l">Acumulado</td><td></td>'+X.out.map(z=>'<td>'+nv(z.T.accF,rs)+'</td><td>'+nv(z.T.accA,rs)+'</td>').join('')+'</tr></tbody></table></div>';
  h+='<details><summary>Quadro mensal completo (R$)</summary>'+tb+'<p class="note">Dezembro de 2026 com a tarifa atual, sem reajuste. Valores incluem o orçamento 2027.</p></details>';
  return h;
}

// ---------- mapa
const escH=t=>String(t==null?'':t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
function titulo(t){return String(t||'').toLowerCase().replace(/(^|[ \/-])([a-zà-ú])/g,(a,b,c)=>b+c.toUpperCase()).replace(/ (Da|Do|De|Dos|Das|E) /g,m=>m.toLowerCase())}
const MCOR=['#003A66','#7FA3C2','#9A2E2E'],MSIT=['Dentro de área de comunidade','Na borda (até 50 m)','Fora das áreas de comunidade'];
function mapStats(k){
  const G=GEO.d.cart,S={eco:[0,0,0],lig:[0,0,0],sem:0,semL:0,pts:[],grp:{},bai:{},com:{},rua:{},mats:new Set()};
  const byMat=new Map(R.map(p=>[p.mat,p]));
  X.out[k].rows.forEach(r=>{const g0=S.grp[r.g]=S.grp[r.g]||{nome:r.nome,l:0,e:0,sem:0,c:[0,0,0]};
    for(const u of r.sel){S.mats.add(u.mat);const g=G[u.mat],p=byMat.get(u.mat)||{};g0.l++;g0.e+=u.eco;
      if(!g){S.sem+=u.eco;S.semL++;g0.sem+=u.eco;continue}
      const c=g[2];S.eco[c]+=u.eco;S.lig[c]++;g0.c[c]+=u.eco;S.pts.push([u,g,p,r]);
      const b=S.bai[p.bairro]=S.bai[p.bairro]||[0,0,0];b[c]+=u.eco;
      if(c<2){const kk=c===0?g[3]:g[4];if(kk){const x=S.com[kk]=S.com[kk]||[0,0];x[c]+=u.eco}}
      else{const kk=p.logr+'|'+p.bairro;const q=S.rua[kk]=S.rua[kk]||{logr:p.logr,bai:p.bairro,eco:0,d:[],prox:{}};q.eco+=u.eco;q.d.push(g[5]);if(g[4])q.prox[g[4]]=(q.prox[g[4]]||0)+u.eco}}
  });
  return S;
}
function tabM(cab,rows){return '<div class="tw"><table class="fin"><thead><tr>'+cab.map((h,i)=>'<th'+(i?'':' class="l"')+'>'+h+'</th>').join('')+'</tr></thead><tbody>'+rows.join('')+'</tbody></table></div>'}
const medN=a=>{if(!a.length)return 0;const s=[...a].sort((x,y)=>x-y),h=s.length>>1;return s.length%2?s[h]:(s[h-1]+s[h])/2};
function pMapa(){
  const k=ST.mapC||0,z=X.out[k];
  let h=head('Mapa das ligações','Onde ficam as ligações de cada cenário','Posição das ligações selecionadas em relação às áreas de comunidade (camada Área de comunidade 2026). O mapa mostra o caráter social de fato da carteira; não substitui a verificação de elegibilidade de cada família.');
  if(!GEO.d)return h+'<p class="note">A base geográfica não está disponível neste arquivo.</p>';
  h+='<div class="seg" role="group" aria-label="Cenário no mapa">'+X.out.map((c,i)=>'<button type="button" data-mc="'+i+'" aria-pressed="'+(i===k)+'">'+c.S.nome+'<small>'+RANK[RK[i]].replace('Cenário de ','')+'</small></button>').join('')+'</div>';
  const S=mapStats(k);MP.S=S;MP.k=k;
  const E=S.eco[0]+S.eco[1]+S.eco[2],pcc=x=>E?pc(x/E,1):'—';
  h+='<p class="lead" style="margin-top:16px">Das '+int(z.T.estudo)+' economias adicionais do '+z.S.nome.toLowerCase()+', '+int(E)+' têm coordenada no cadastro geográfico: <b>'+pcc(S.eco[0])+'</b> ficam dentro das áreas de comunidade, '+pcc(S.eco[1])+' na borda (até 50 m) e '+pcc(S.eco[2])+' fora.'+(S.sem?' Outras '+int(S.sem)+' economias ('+int(S.semL)+' ligações, quase todas de água cortada ou desligada) não têm coordenada no cadastro e ficam fora do mapa.':'')+'</p>';
  h+='<div class="mbar" style="margin:14px 0 6px" role="img" aria-label="Posição das ligações">'+[0,1,2].map(c=>'<i style="width:'+(E?S.eco[c]/E*100:0)+'%;background:'+MCOR[c]+'"></i>').join('')+'</div>';
  h+='<div class="leg">'+[0,1,2].map(c=>'<span><i class="sw" style="background:'+MCOR[c]+'"></i>'+MSIT[c]+' · '+int(S.eco[c])+' economias</span>').join('')+'</div>';
  h+='<div id="mapa" role="region" aria-label="Mapa"></div><p class="note" id="mapaviso">Camadas à direita do mapa. O fundo de ruas e satélite precisa de internet; contornos e pontos aparecem sem ela.</p>';
  const gr=Object.values(S.grp);
  h+='<details open><summary>Por grupo do cenário</summary>'+tabM(['Grupo','Economias','Dentro','Borda (até 50 m)','Fora','Sem coordenada','% dentro'],gr.map(g=>{const t=g.c[0]+g.c[1]+g.c[2];return '<tr><td class="l">'+g.nome+'</td><td>'+int(g.e)+'</td><td>'+int(g.c[0])+'</td><td>'+int(g.c[1])+'</td><td>'+int(g.c[2])+'</td><td>'+int(g.sem)+'</td><td>'+(t?pc(g.c[0]/t,0):'—')+'</td></tr>'}))+'</details>';
  const bs=Object.entries(S.bai).sort((a,b)=>(b[1][0]+b[1][1]+b[1][2])-(a[1][0]+a[1][1]+a[1][2]));
  h+='<details><summary>Por bairro (cadastro)</summary><p class="note">O bairro sozinho não comprova o caráter social: no mesmo bairro há ruas dentro e fora de comunidade.</p>'+tabM(['Bairro','Economias','Dentro','Borda (até 50 m)','Fora','% dentro'],bs.map(([b,o])=>{const t=o[0]+o[1]+o[2];return '<tr><td class="l">'+escH(titulo(b))+'</td><td>'+int(t)+'</td><td>'+int(o[0])+'</td><td>'+int(o[1])+'</td><td>'+int(o[2])+'</td><td>'+pc(o[0]/t,0)+'</td></tr>'}))+'</details>';
  const cs=Object.entries(S.com).sort((a,b)=>(b[1][0]+b[1][1])-(a[1][0]+a[1][1]));
  h+='<details><summary>Áreas de comunidade com ligações do cenário ('+cs.length+')</summary>'+tabM(['Área de comunidade','Dentro','Borda (até 50 m)'],cs.map(([c,o])=>'<tr><td class="l">'+escH(c)+'</td><td>'+int(o[0])+'</td><td>'+int(o[1])+'</td></tr>'))+'</details>';
  const rs=Object.values(S.rua).sort((a,b)=>b.eco-a.eco).slice(0,15);
  h+='<details><summary>Ruas com mais economias fora das áreas</summary>'+(rs.length?tabM(['Rua','Bairro','Economias','Distância mediana (m)','Área mais próxima'],rs.map(r=>{const pr=Object.keys(r.prox).sort((a,b)=>r.prox[b]-r.prox[a])[0]||'—';return '<tr><td class="l">'+escH(titulo(r.logr))+'</td><td class="l">'+escH(titulo(r.bai))+'</td><td>'+int(r.eco)+'</td><td>'+int(medN(r.d))+'</td><td class="l">'+escH(pr)+'</td></tr>'})):'<p class="note">Nenhuma ligação do cenário fica fora das áreas.</p>')+'</details>';
  h+='<details><summary>Como foi feito</summary><ul class="m"><li>As áreas vêm da camada Área de comunidade 2026: '+GEO.d.fcu.length+' áreas ('+GEO.d.fcu.filter(f=>f[1]==='IBGE').length+' do IBGE e '+GEO.d.fcu.filter(f=>f[1]!=='IBGE').length+' da delimitação da concessionária).</li><li>A coordenada de cada ligação vem do cadastro (base de 08/12/2026), cruzada pela matrícula. Ligações de água cortada ou desligada quase não têm coordenada.</li><li>Dentro: o ponto cai no contorno da comunidade. Borda: fora do contorno, a até 50 m. Fora: a mais de 50 m.</li><li>Estar em comunidade não dá direito à tarifa social: o direito é da família (CadÚnico). O mapa só indica onde procurar. O teste de direito (áreas de interesse social da Prefeitura) não foi feito.</li></ul></details>';
  return h;
}
function initMapa(){
  document.querySelectorAll('[data-mc]').forEach(b=>b.onclick=()=>{ST.mapC=+b.dataset.mc;save();render()});
  if(MP.map){try{MP.map.remove()}catch(e){}MP.map=null}
  const el=document.getElementById('mapa');if(!el||!GEO.d)return;
  if(typeof L==='undefined'){el.innerHTML='<p class="note" style="padding:16px">A biblioteca do mapa não foi carregada. As tabelas abaixo estão completas.</p>';return}
  const m=L.map('mapa',{preferCanvas:true});MP.map=m;
  const ruas=L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}',{maxZoom:19,referrerPolicy:'no-referrer',attribution:'Ruas &copy; Esri · áreas: Área de comunidade 2026'}).addTo(m);
  const sat=L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',{maxZoom:19,referrerPolicy:'no-referrer',attribution:'Imagens &copy; Esri'});
  const corF=f=>f[2]==='risco'?'#8e1f1f':f[1]==='IBGE'?'#5C6975':'#8C7B5A';
  const fcu=L.layerGroup(GEO.d.fcu.map(f=>L.polygon(f[3].map(r=>[r]),{color:corF(f),weight:1.2,fillColor:corF(f),fillOpacity:.18}).bindTooltip(f[0]+' · '+f[1]+(f[2]==='risco'?' (área de risco)':'')))).addTo(m);
  const sel=L.layerGroup().addTo(m),exc=L.layerGroup(),ts=L.layerGroup(GEO.d.ts.map(p=>L.circleMarker([p[0],p[1]],{radius:2.2,weight:0,fillColor:'#4F7699',fillOpacity:.6})));
  const S=MP.S;
  for(const [u,g,p,r] of S.pts)sel.addLayer(L.circleMarker([g[0],g[1]],{radius:3.6,weight:.6,color:'#fff',fillColor:MCOR[g[2]],fillOpacity:.95}).bindPopup('<b>'+MSIT[g[2]]+'</b><br>Matrícula '+escH(u.mat)+'<br>'+escH(titulo(p.logr))+' · '+escH(titulo(p.bairro))+'<br>'+u.eco+(u.eco>1?' economias':' economia')+' · '+escH(r.nome)+(g[3]?'<br>Comunidade: '+escH(g[3]):(g[4]?'<br>Mais próxima: '+escH(g[4])+' ('+g[5]+' m)':''))));
  for(const p of R){if(S.mats.has(p.mat)||p.sit!==0)continue;const g=GEO.d.cart[p.mat];if(!g)continue;exc.addLayer(L.circleMarker([g[0],g[1]],{radius:2.6,weight:.4,color:'#fff',fillColor:'#98A2AB',fillOpacity:.8}).bindPopup('<b>Disponível, fora da seleção</b><br>Matrícula '+escH(p.mat)+'<br>'+escH(titulo(p.logr))+' · '+escH(titulo(p.bairro))))}
  L.control.layers({'Ruas':ruas,'Satélite':sat},{'Áreas de comunidade 2026':fcu,'Ligações do cenário':sel,'Ativas disponíveis fora da seleção':exc,'Tarifa social de hoje':ts},{collapsed:false}).addTo(m);
  m.fitBounds(L.latLngBounds(Object.values(GEO.d.cart).map(g=>[g[0],g[1]])).pad(.05));
  setTimeout(()=>m.invalidateSize(),80);
}
// ---------- premissas
function pPrem(){
  const k26=X.k26;
  const T=(rows)=>'<div class="tw"><table class="fin"><thead><tr><th class="l" style="width:30%">Item</th><th class="l" style="width:24%">Valor utilizado</th><th class="l" style="width:14%">Natureza</th><th class="l">Observação</th></tr></thead><tbody>'+rows.map(r=>'<tr><td class="l">'+r[0]+'</td><td class="l">'+r[1]+'</td><td class="l"><span class="nat">'+r[2]+'</span></td><td class="l mut">'+r[3]+'</td></tr>').join('')+'</tbody></table></div>';
  const ligs=R.length,eco=R.reduce((a,p)=>a+p.eco,0);
  let h=head('Premissas e metodologia','Premissas e metodologia','O que é dado da base, o que é premissa do estudo, o que é estimativa e o que é resultado projetado. Os parâmetros abaixo são os usados pelo motor de cálculo; não há campos editáveis além do mês de implantação.');
  h+='<h2>Base e meta</h2>'+T([
   ['Economias com tarifa social hoje',int(CX.tsHoje),'Dado','Cadastro atual; permanece separado das novas inclusões.'],
   ['Meta institucional',int(CX.metaTotal)+' economias','Premissa','Meta de economias com tarifa social definida pela empresa; esta base cobre as comunidades de Petrópolis.'],
   ['Orçamento 2027',int(X.orcN)+' economias, 100 por mês','Premissa','De janeiro a dezembro de 2027. Contado uma única vez e igual nos três cenários.'],
   ['Adicionais necessárias',int(X.need)+' economias','Resultado','Meta − base atual − orçamento 2027.'],
   ['Ligações consideradas',int(ligs)+' ligações, '+int(eco)+' economias','Dado','Residenciais, tarifa normal e sem tarifa social, com água ativa ou cortada, e com água desligada ou em outra situação quando o esgoto é ativo.'],
   ['Período histórico','nov/2025 a out/2026 (12 meses)','Dado','Consumo, faturamento e arrecadação por ligação.']]);
  h+='<h2>Tarifa</h2>'+T([
   ['Água por economia, 2027','R$ '+DEF4.tarMin.toLocaleString('pt-BR',{minimumFractionDigits:2}),'Premissa','Já com o reajuste.'],
   ['Água por economia, dez/2026','R$ '+(DEF4.tarMin*k26).toLocaleString('pt-BR',{minimumFractionDigits:2}),'Premissa','Tarifa atual, sem reajuste (valor de 2027 ÷ 1,092049).'],
   ['Esgoto coletado (56,2%)','+ R$ '+DEF4.esgCol.toLocaleString('pt-BR',{minimumFractionDigits:2}),'Premissa','Somado à água onde o esgoto é ativo.'],
   ['Esgoto tratado (93,8%)','+ R$ '+DEF4.esgTrat.toLocaleString('pt-BR',{minimumFractionDigits:2}),'Premissa','Somado à água onde o esgoto é ativo.'],
   ['Reajuste',pc(CX.reajuste/100,4),'Premissa','Vale a partir de janeiro de 2027.'],
   ['Desconto da tarifa social',pc(CX.desconto/100,0)+' da conta','Premissa','Incide sobre água e esgoto.']]);
  h+='<h2>Cobrança, inadimplência e cadastramento</h2>'+T([
   ['Conta normal da ligação','(água + esgoto) × economias da ligação','Premissa','A situação do esgoto vem do cadastro; sem esgoto ativo, só a água.'],
   ['Inadimplência utilizada',pc(CEN_INAD,2)+', igual antes e depois da tarifa social','Premissa','Percentual sugerido pelo corporativo, aplicado a todas as ligações e ao orçamento 2027. O histórico de cada ligação (nov/2025 a out/2026) não entra no cálculo; consta no analítico.'],
   ['Arrecadação','Faturamento × (1 − 5,23%)','Estimativa','Aplicado sobre o faturamento, antes e depois da tarifa social.'],
   ['Cadastramento','100% dos selecionados concluem','Premissa','Não há perda de adesão na simulação.'],
   ['Implantação','Mês único, escolhido na barra superior','Premissa','Todas as adicionais entram na tarifa social no mesmo mês, de dez/2026 a dez/2027.'],
   ['Orçamento 2027','Conta média por economia da carteira do Estudo 4','Estimativa','Mesmo desconto e mesma inadimplência (5,23%); igual nos três cenários.']]);
  h+='<h2>Água cortada, desligada ou em outra situação</h2>'+T([
   ['Cortadas com esgoto ativo','Entram só como número','Premissa','Água cortada e esgoto ativo (56,2% ou 93,8%). Não entram no faturamento nem na arrecadação, antes ou depois da tarifa social.'],
   ['Desligadas ou outra situação, com esgoto ativo','Esgoto faturado, com 50% de desconto','Estimativa','Água desligada a pedido, potencial ou factível, com esgoto ativo. A conta é só o esgoto, estimada pela tarifa de esgoto; grupo pequeno ('+int(X.out[2].rows.filter(r=>r.g==='DE').reduce((a,r)=>a+r.disp,0))+' economias disponíveis).'],
   ['Demais cortadas','Entram só como número','Premissa','Água cortada e esgoto não ativo. Não faturam, não recebem desconto e não arrecadam. Não há recuperação de ligações cortadas nesta simulação.']]);
  h+='<h2>Método de seleção</h2><ol class="m"><li>Cada cenário define uma sequência de grupos: prioridade e complementos. Cada grupo é usado por inteiro antes de passar ao seguinte.</li><li>Dentro de cada grupo, entram primeiro as ligações da lista de prioridade do estudo anterior, na ordem dela, e depois as demais, pelo menor consumo médio. A ligação entra inteira.</li><li>A seleção para quando as '+int(X.need)+' economias adicionais são completadas; o último grupo pode ser usado só em parte.</li><li>Os grupos são definidos pela situação do esgoto da ligação: ativas com esgoto de 93,8%, ativas com esgoto de 56,2%, ativas sem cobrança de esgoto (inclui esgoto factível ou potencial), cortadas com esgoto ativo, desligadas ou em outra situação com esgoto ativo e demais cortadas.</li></ol>';
  h+='<h2>Referências matemáticas</h2><p class="sub">Os limites de maior e menor impacto são cálculos de referência: escolhem as economias de maior ou menor perda em toda a base, fracionando economias de uma mesma ligação quando necessário, e consideram faturamento e arrecadação em seleções separadas.</p>';
  return h;
}
/*LOADER*/
