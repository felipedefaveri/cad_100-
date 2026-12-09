const c3=require('./core3.js'),c4=require('./core4_e4n.js'),fs=require('fs'),L=require('./cen_lib2.js');
const D=JSON.parse(fs.readFileSync("dados4.json"));const R=c3.prep(D.rows,D.cart);
const c={...c3.DEF,pctMes:[...c3.DEF.pctMes],aguaEco:c4.DEF4.tarMin,esgColV:c4.DEF4.esgCol,esgTratV:c4.DEF4.esgTrat};const R3=c3.prep(D.rows.filter(r=>r[4]!==2),D.cart);const O=c3.run(R3,c,{});
const out={meta:c.metaTotal,tsHoje:c.tsHoje,reaj:c.reajuste,desc:c.desconto,tarMin:c4.DEF4.tarMin,esgCol:c4.DEF4.esgCol,esgTrat:c4.DEF4.esgTrat,ligs:R.length,eco:R.reduce((a,p)=>a+p.eco,0),porEnt:[]};
for(let m=0;m<=12;m++){const o=m===0?{eco26:1e9,mesImpl:1}:{eco26:0,mesImpl:m};const X=L.cenarios(c4,R,c,O,o);const B=L.limites(c4,R,c,O,o,X);
 const e={m,need:X.need,orcN:X.orcN,k26:X.k26,orc:X.orc,B,cen:X.out.map(z=>({nome:z.S.nome,desc:z.S.desc,rows:z.rows.map(r=>({...r,monF:undefined,monA:undefined,sel:undefined})),T:z.T}))};out.porEnt.push(e)}
fs.writeFileSync('cen2_data.json',JSON.stringify(out));
const X0=L.cenarios(c4,R,c,O,{eco26:1e9,mesImpl:1});fs.writeFileSync('cen2_sel.json',JSON.stringify(X0.out.map(z=>z.rows.map(r=>({g:r.g,nome:r.nome,papel:r.papel,sel:r.sel})))));
const e0=out.porEnt[0];console.log(e0.need,e0.orcN,e0.cen.map(z=>Math.round(z.T.accA)),Object.keys(e0.B),Object.keys(e0.B.A.pior));
