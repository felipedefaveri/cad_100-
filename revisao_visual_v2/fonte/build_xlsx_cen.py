import pandas as pd, json, xlsxwriter, sys
OUT=sys.argv[1]
b=pd.read_pickle('base.pkl'); SEL=json.load(open('cen2_sel.json')); D=json.load(open('cen2_data.json')); E0=D['porEnt'][0]
k26=1/(1+D['reaj']/100) if D['reaj']>1 else 1/(1+D['reaj'])
INAD=5.23
GN={'C':'Ativas com esgoto de 93,8%','B':'Ativas com esgoto de 56,2%','A':'Ativas sem cobrança de esgoto','CE':'Cortadas com esgoto ativo','DE':'Desligadas ou em outra situação de água','CO':'Demais cortadas'}
SC=['Cenário 1','Cenário 2','Cenário 3']
D4=json.load(open('dados4.json')); SIT2={r[0] for r in D4['rows'] if r[4]==2}
byMat={}
for k,sc in enumerate(SEL):
    for gi,g in enumerate(sc):
        for u in g['sel']: byMat.setdefault(u['mat'],{})[k]=(u,g['g'],gi+1)
wb=xlsxwriter.Workbook(OUT,{'nan_inf_to_errors':True})
f=lambda **k:wb.add_format({'font_name':'Calibri','font_size':10,**k})
H=f(bold=True,font_color='#FFFFFF',bg_color='#003A66',text_wrap=True,valign='vcenter',border=1,border_color='#9DB4C8')
HS=f(bold=True,font_color='#003A66',bg_color='#DCE6EE',text_wrap=True,valign='vcenter',border=1,border_color='#9DB4C8')
T=f(); N0=f(num_format='#,##0'); N2=f(num_format='#,##0.00'); P2=f(num_format='0.00%')
TT=f(bold=True,font_size=14,font_color='#003A66'); B=f(bold=True); NOTE=f(font_color='#5C6975',text_wrap=True,valign='top')
TOT=f(bold=True,top=1,num_format='#,##0.00'); TOTN=f(bold=True,top=1,num_format='#,##0'); TOTT=f(bold=True,top=1)
YES=f(font_color='#003A66',bold=True)
# ---------------- Base geral
ws=wb.add_worksheet('Base geral'); ws.freeze_panes(1,2)
cols=list(b.columns)
extra=['Cenário 1','Cenário 2','Cenário 3','Situação no estudo']
head=[cols[0]]+extra+cols[1:]
for j,h in enumerate(head): ws.write(0,j,h,H)
ws.set_row(0,32)
def situ(r,used):
    if r.atende=='NAO':
        if r.motivo_exclusao.startswith('Situacao da agua fora do escopo') and r.nm_sit_esgoto=='ATIVA' and r.tem_social=='NAO' and r.nm_categoria=='RESIDENCIAL': return 'Consideradas só com esgoto ativo' 
        return 'Fora do escopo: '+r.motivo_exclusao
    return 'No escopo'
for i,r in enumerate(b.itertuples(index=False),start=1):
    rr=r._asdict() if hasattr(r,'_asdict') else None
    d=dict(zip(cols,r)); m=d['matricula']; u=byMat.get(m,{})
    ws.write_string(i,0,m)
    for k in range(3):
        if k in u: ws.write_string(i,1+k,GN[u[k][1]],YES)
    if d['atende']=='SIM': s='No escopo: '+('utilizada em algum cenário' if u else 'disponível, não utilizada')
    elif m in SIT2: s='Água desligada ou em outra situação: '+('utilizada em algum cenário' if u else 'disponível, não utilizada')
    else: s='Fora do escopo: '+d['motivo_exclusao']
    ws.write_string(i,4,s)
    for j,c in enumerate(cols[1:]):
        v=d[c]
        if v is None or (isinstance(v,float) and v!=v): continue
        if isinstance(v,(int,float)): ws.write_number(i,5+j,float(v))
        else: ws.write_string(i,5+j,str(v))
ws.autofilter(0,0,len(b),len(head)-1)
ws.set_column(0,0,13); ws.set_column(1,3,26); ws.set_column(4,4,44); ws.set_column(5,len(head),14)
ws.set_column(5+cols.index('nm_bairro')-1,5+cols.index('nm_bairro')-1,20)
# ---------------- abas dos cenários
bi=b.set_index('matricula')
hdr=['Ordem de entrada','Matrícula','Bairro','Logradouro','Comunidade (cadastro)','Situação da água','Situação do esgoto','% esgoto','Economias','Grupo no cenário','Função do grupo','Origem na seleção',
 'Faturamento normal mensal (R$)','Faturamento mensal com tarifa social (R$)','Redução de faturamento mensal (R$)','Arrecadação normal mensal (R$)','Arrecadação mensal com tarifa social (R$)','Redução de arrecadação mensal (R$)',
 'Redução de faturamento, dez/26 a dez/27 (R$)','Redução de arrecadação, dez/26 a dez/27 (R$)','Redução anual recorrente de faturamento (R$)','Redução anual recorrente de arrecadação (R$)','Faturamento histórico 12 meses (R$)','Arrecadação histórica 12 meses (R$)','Inadimplência histórica (informativa)']
tot_rows={}
for k,sc in enumerate(SEL):
    w=wb.add_worksheet(SC[k]); w.freeze_panes(2,2)
    w.write(0,0,f'{SC[k]}: ligações utilizadas ({E0["cen"][k]["desc"]}). Entrada de todas as economias adicionais em dez/2026; inadimplência de {INAD:.2f}%'.replace('.',','),TT)
    for j,h in enumerate(hdr): w.write(1,j,h,H)
    w.set_row(1,58); r=2; first=r; n=0; acc=[0.0]*25
    for gi,g in enumerate(sc):
        for u in sorted(g['sel'],key=lambda x:x['ord']):
            n+=1; x=bi.loc[u['mat']]; nm=u['nMes']; red=u['red']; imp=u['imp']
            w.write_number(r,0,n,N0); w.write_string(r,1,u['mat']); w.write_string(r,2,str(x.nm_bairro or '')); w.write_string(r,3,str(x.logradouro or '')); w.write_string(r,4,str(x.nm_comunidade or ''))
            w.write_string(r,5,x.nm_sit_agua); w.write_string(r,6,x.nm_sit_esgoto); w.write_number(r,7,float(x.pesg or 0),P2); w.write_number(r,8,u['eco'],N0)
            w.write_string(r,9,GN[g['g']]); w.write_string(r,10,'Prioridade' if g['papel']=='prioridade' else 'Complemento'); w.write_string(r,11,u['orig'])
            w.write_number(r,12,nm,N2); w.write_number(r,13,nm-red,N2); w.write_number(r,14,-red,N2)
            w.write_number(r,15,u['arrS'],N2); w.write_number(r,16,u['arrC'],N2); w.write_number(r,17,imp,N2)
            w.write_formula(r,18,f'=O{r+1}*(12+{k26!r})',N2,-red*(12+k26)); w.write_formula(r,19,f'=R{r+1}*(12+{k26!r})',N2,imp*(12+k26))
            w.write_formula(r,20,f'=O{r+1}*12',N2,-red*12); w.write_formula(r,21,f'=R{r+1}*12',N2,imp*12)
            w.write_number(r,22,float(x.fat_12m),N2); w.write_number(r,23,float(x.arrec_acum),N2)
            if x.ind==x.ind: w.write_number(r,24,1-float(x.ind),P2)
            for jj,vv in ((8,u['eco']),(12,nm),(13,nm-red),(14,-red),(15,u['arrS']),(16,u['arrC']),(17,imp),(18,-red*(12+k26)),(19,imp*(12+k26)),(20,-red*12),(21,imp*12),(22,float(x.fat_12m)),(23,float(x.arrec_acum))): acc[jj]+=vv
            r+=1
    last=r
    w.write(r,0,'Total',TOTT)
    for j in range(1,25): w.write_blank(r,j,None,TOTT)
    w.write_formula(r,8,f'=SUM(I{first+1}:I{last})',TOTN,acc[8])
    for j in list(range(12,24)):
        c=xlsxwriter.utility.xl_col_to_name(j); w.write_formula(r,j,f'=SUM({c}{first+1}:{c}{last})',TOT,acc[j])
    w.autofilter(1,0,last-1,len(hdr)-1)
    w.set_column(0,0,9); w.set_column(1,1,12); w.set_column(2,4,22); w.set_column(5,6,13); w.set_column(7,8,10); w.set_column(9,9,34); w.set_column(10,11,18); w.set_column(12,24,16)
    tot_rows[k]=(first,last)
# ---------------- resumo
w=wb.add_worksheet('Resumo e premissas'); w.hide_gridlines(2)
w.set_column(0,0,48); w.set_column(1,8,18)
w.write(0,0,'Resumo dos cenários e premissas do analítico',TT)
w.merge_range(1,0,1,8,'Mesmos números do HTML e da apresentação (Estudo de Tarifa Social 2027). Valores em R$; redução = tarifa normal menos tarifa social. Entrada de todas as economias adicionais em dez/2026. O orçamento 2027 (1.200 economias, 100 por mês) não tem ligações definidas: é valorizado pela conta média das ativas do Estudo 4 e entra igual nos três cenários.',NOTE); w.set_row(1,44)
r=3
for k,cn in enumerate(E0['cen']):
    w.write(r,0,SC[k]+' · '+cn['desc'],B); r+=1
    for j,h in enumerate(['Grupo','Ligações','Economias','Redução mensal de faturamento','Redução mensal de arrecadação','Redução dez/26 a dez/27, faturamento','Redução dez/26 a dez/27, arrecadação']): w.write(r,j,h,HS)
    w.set_row(r,44); r+=1; r0=r
    for gi,g in enumerate(SEL[k]):
        row=cn['rows'][gi]
        w.write(r,0,GN[g['g']]); w.write_number(r,1,len(g['sel']),N0); w.write_number(r,2,sum(u['eco'] for u in g['sel']),N0)
        w.write_number(r,3,row['dFm'],N2); w.write_number(r,4,row['dAm'],N2); w.write_number(r,5,row['d26F']+row['d27F'],N2); w.write_number(r,6,row['d26A']+row['d27A'],N2); r+=1
    w.write(r,0,'Adicionais (objeto do estudo)',TOTT)
    vs=[0,len(SEL[k] and [u for g in SEL[k] for u in g['sel']]),sum(u['eco'] for g in SEL[k] for u in g['sel']),sum(x['dFm'] for x in cn['rows']),sum(x['dAm'] for x in cn['rows']),sum(x['d26F']+x['d27F'] for x in cn['rows']),sum(x['d26A']+x['d27A'] for x in cn['rows'])]
    for j in range(1,7):
        c=xlsxwriter.utility.xl_col_to_name(j); w.write_formula(r,j,f'=SUM({c}{r0+1}:{c}{r})',TOTN if j<3 else TOT,vs[j])
    ra=r; r+=1
    o=E0['orc']; w.write(r,0,'Orçamento 2027 (1.200 economias, valorizado pela média)'); w.write_number(r,2,o['eco'],N0); w.write_number(r,3,o['dFm'],N2); w.write_number(r,4,o['dAm'],N2); w.write_number(r,5,o['d26F']+o['d27F'],N2); w.write_number(r,6,o['d26A']+o['d27A'],N2); r+=1
    w.write(r,0,'Total do cenário',TOTT)
    for j in range(2,7):
        c=xlsxwriter.utility.xl_col_to_name(j); w.write_formula(r,j,f'={c}{ra+1}+{c}{ra+2}',TOTN if j<3 else TOT,vs[j]+[0,0,o['eco'],o['dFm'],o['dAm'],o['d26F']+o['d27F'],o['d26A']+o['d27A']][j])
    w.write_blank(r,1,None,TOTT); r+=1
    t=cn['T']; w.write(r,0,'Anual recorrente (12 meses, implantação completa)'); w.write_number(r,5,t['anF'],N2); w.write_number(r,6,t['anA'],N2); r+=2
w.write(r,0,'Redução acumulada de arrecadação (dez/26 a dez/27) segundo o mês de entrada das adicionais',B); r+=1
w.write(r,0,'Mês de entrada',HS)
for k in range(3): w.write(r,1+k,SC[k],HS)
r+=1
for e in D['porEnt']:
    w.write(r,0,'dezembro/2026' if e['m']==0 else ['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'][e['m']-1]+'/2027')
    for k in range(3): w.write_number(r,1+k,e['cen'][k]['T']['accA'],N2)
    r+=1
r+=1
w.write(r,0,'Premissas',B); r+=1
for a,t in [('Meta institucional','20.000 economias com tarifa social = 9.873 (base atual) + 1.200 (orçamento 2027) + 8.927 (adicionais)'),
 ('Tarifa 2027','Água R$ 66,72 por economia; esgoto coletado (56,2%) + R$ 37,49; esgoto tratado (93,8%) + R$ 62,58. Dezembro/2026 sem reajuste (reajuste de 9,2049% a partir de janeiro/2027)'),
 ('Desconto da tarifa social','50% da conta de água e esgoto'),
 ('Inadimplência','5,23%, percentual único sugerido pelo corporativo, antes e depois da tarifa social. A inadimplência histórica da ligação consta nas abas apenas como informação'),
 ('Cortadas com esgoto ativo','Água cortada: entram só como número, sem faturamento e sem arrecadação'),
 ('Água desligada ou em outra situação','Água desligada a pedido, potencial ou factível (qualquer situação de esgoto), vindas da base geral (residenciais, sem tarifa social): entram só como número, sem faturamento e sem arrecadação, como as cortadas. Usadas apenas no cenário 3'),
 ('Demais cortadas','Água cortada e esgoto não ativo: só número, sem faturamento e sem arrecadação'),
 ('Seleção','Cada grupo é usado por inteiro, na ordem do cenário; dentro do grupo, lista de prioridade do estudo anterior e depois menor consumo médio; a ligação entra inteira'),
 ('Colunas por mês de entrada','Para entrada em outro mês m de 2027, a redução acumulada é a redução mensal × (13 − m); para dez/2026, mensal × (12 + 1/1,092049)')]:
    w.write(r,0,a,B); w.merge_range(r,1,r,8,t,NOTE); w.set_row(r,30); r+=1
wb.worksheets_objs.sort(key=lambda s:['Base geral','Cenário 1','Cenário 2','Cenário 3','Resumo e premissas'].index(s.name))
wb.close(); print('ok')
