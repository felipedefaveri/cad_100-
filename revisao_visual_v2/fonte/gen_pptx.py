import json, sys
from pptx import Presentation
from pptx.util import Inches, Pt, Emu
from pptx.dml.color import RGBColor
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR
from pptx.enum.shapes import MSO_SHAPE
from pptx.chart.data import CategoryChartData
from pptx.enum.chart import XL_CHART_TYPE, XL_LEGEND_POSITION, XL_LABEL_POSITION, XL_TICK_LABEL_POSITION, XL_TICK_MARK
from pptx.oxml.ns import qn
from lxml import etree

D=json.load(open('cen2_data.json')); LOGO='/tmp/claude-0/-home-user-cad-100-/6b64f751-5916-5ff6-b9f8-f4c09b3d909a/scratchpad/v2/logo.jpg'
OUT=sys.argv[1]
def C(h): return RGBColor.from_string(h)
NAVY,MID,SOFT,SAND,GREY,INK,MUTED,RULE,PALE,NEG='003A66','4F7699','9DB4C8','8C7B5A','C3C9CF','16222E','5C6975','D5DBE1','DCE6EE','9A2E2E'
SERIF,SANS='Cambria','Calibri'
GC={'C':NAVY,'B':MID,'A':SOFT,'CE':SAND,'DE':'B9AD92','CO':GREY}
GN={'C':'Ativas com esgoto de 93,8%','B':'Ativas com esgoto de 56,2%','A':'Ativas sem cobrança de esgoto','CE':'Cortadas com esgoto ativo','DE':'Desligadas ou outra situação, com esgoto ativo','CO':'Demais cortadas'}
def ni(n): return f'{round(n):,}'.replace(',','.')
def mi(n,d=2): return ('−' if n<-0.5 else '')+'R$ '+f'{abs(n)/1e6:,.{d}f}'.replace(',','X').replace('.',',').replace('X','.')+' mi'
def rs(n): return ('−' if n<-0.5 else '')+'R$ '+ni(abs(n))
def pc(v,d=1): return f'{v*100:.{d}f}'.replace('.',',')+'%'
MES=['jan','fev','mar','abr','mai','jun','jul','ago','set','out','nov','dez']
E0=D['porEnt'][0]; CEN=E0['cen']
order=sorted(range(3),key=lambda k:CEN[k]['T']['accA']); RK=[0]*3
for i,k in enumerate(order): RK[k]=i   # 0 = maior impacto (menor accA, mais negativo)
RANK=['Cenário de maior impacto financeiro','Cenário de impacto intermediário','Cenário de menor impacto financeiro']
RANKS=['maior impacto','impacto intermediário','menor impacto']
iMax=RK.index(0); iMin=RK.index(2)

prs=Presentation(); prs.slide_width=Inches(13.333); prs.slide_height=Inches(7.5)
blank=prs.slide_layouts[6]
LM=0.7; CW=13.333-2*LM

def tb(sl,x,y,w,h,text='',size=14,bold=False,color=INK,font=SANS,align=PP_ALIGN.LEFT,anchor=MSO_ANCHOR.TOP,italic=False,spacing=None,wrap=True):
    s=sl.shapes.add_textbox(Inches(x),Inches(y),Inches(w),Inches(h)); tf=s.text_frame; tf.word_wrap=wrap
    tf.margin_left=tf.margin_right=tf.margin_top=tf.margin_bottom=0; tf.vertical_anchor=anchor
    paras=text if isinstance(text,list) else [text]
    for i,pt in enumerate(paras):
        p=tf.paragraphs[0] if i==0 else tf.add_paragraph(); p.alignment=align
        if spacing: p.line_spacing=spacing
        runs=pt if isinstance(pt,list) else [(pt,{})]
        for t,o in runs:
            r=p.add_run(); r.text=t; f=r.font; f.name=o.get('font',font); f.size=Pt(o.get('size',size)); f.bold=o.get('bold',bold); f.italic=o.get('italic',italic); f.color.rgb=C(o.get('color',color))
    return s
def rect(sl,x,y,w,h,fill,line=None):
    s=sl.shapes.add_shape(MSO_SHAPE.RECTANGLE,Inches(x),Inches(y),Inches(w),Inches(h)); s.fill.solid(); s.fill.fore_color.rgb=C(fill)
    if line: s.line.color.rgb=C(line); s.line.width=Pt(.75)
    else: s.line.fill.background()
    s.shadow.inherit=False; st=s._element.find(qn('p:style')); (s._element.remove(st) if st is not None else None); return s
def noshadow(sh):
    sp=sh._element.spPr
    for e in sp.findall(qn('a:effectLst')): sp.remove(e)
    etree.SubElement(sp,qn('a:effectLst'))
    st=sh._element.find(qn('p:style'))
    if st is not None: sh._element.remove(st)
def hline(sl,x,y,w,color=RULE,wt=.75):
    l=sl.shapes.add_connector(1,Inches(x),Inches(y),Inches(x+w),Inches(y)); l.line.color.rgb=C(color); l.line.width=Pt(wt); noshadow(l); return l
def logo(sl,x,y,w): return sl.shapes.add_picture(LOGO,Inches(x),Inches(y),width=Inches(w))
def frame(sl,n,title,sub=None,one=False):
    logo(sl,LM,0.38,1.45)
    tb(sl,LM,0.9,CW,0.9,title,size=26,bold=True,color=NAVY,font=SERIF,spacing=.95)
    hline(sl,LM,1.45 if one else 1.82,0.7,NAVY,2)
    if sub: tb(sl,LM,1.6 if one else 1.95,CW,0.4,sub,size=14,color=MUTED)
    hline(sl,LM,7.0,CW)
    tb(sl,LM,7.08,8,0.25,'Inteligência Comercial  ·  Planejamento Tarifário 2027',size=10,color=MUTED)
    tb(sl,13.333-LM-1,7.08,1,0.25,str(n),size=10,color=MUTED,align=PP_ALIGN.RIGHT)
def notes(sl,t): sl.notes_slide.notes_text_frame.text=t
def legend(sl,x,y,items,gap=0.25,size=11):
    cx=x
    for lab,col in items:
        rect(sl,cx,y+0.04,0.14,0.14,col); w=0.07*len(lab)*size/11+0.15
        tb(sl,cx+0.22,y,w,0.25,lab,size=size,color=INK); cx+=0.22+w+gap
def style_axis_text(ax,size=11,color=MUTED):
    ax.tick_labels.font.size=Pt(size); ax.tick_labels.font.name=SANS; ax.tick_labels.font.color.rgb=C(color)
def no_line(ax): ax.format.line.fill.background()
def set_point_label(pt,text,size=11,color='FFFFFF',bold=True,pos=None):
    dl=pt.data_label; tf=dl.text_frame; tf.text=text
    r=tf.paragraphs[0].runs[0]; r.font.size=Pt(size); r.font.bold=bold; r.font.color.rgb=C(color); r.font.name=SANS
    if pos is not None: dl.position=pos
def cell_set(cell,text,size=11,bold=False,color=INK,align=PP_ALIGN.RIGHT,fill=None,font=SANS):
    cell.text=''; tf=cell.text_frame; p=tf.paragraphs[0]; p.alignment=align; r=p.add_run(); r.text=text
    r.font.size=Pt(size); r.font.bold=bold; r.font.color.rgb=C(color); r.font.name=font
    cell.margin_left=cell.margin_right=Inches(.08); cell.margin_top=cell.margin_bottom=Inches(.035); cell.vertical_anchor=MSO_ANCHOR.MIDDLE
    if fill: cell.fill.solid(); cell.fill.fore_color.rgb=C(fill)
    else: cell.fill.background()
def table(sl,x,y,w,colw,rows,header=1,size=11,rowh=0.3,boldrows=(),firstleft=True):
    nr,nc=len(rows),len(rows[0])
    gs=sl.shapes.add_table(nr,nc,Inches(x),Inches(y),Inches(w),Inches(rowh*nr)); t=gs.table
    tblPr=gs._element.graphic.graphicData.tbl.tblPr
    for a in ('firstRow','bandRow'): tblPr.set(a,'0')
    sid=tblPr.find(qn('a:tableStyleId'))
    if sid is not None: sid.text='{2D5ABB26-0587-4C30-8999-92F81FD0307C}'   # sem estilo, sem grade
    for j,cw in enumerate(colw): t.columns[j].width=Inches(cw)
    for i,row in enumerate(rows):
        t.rows[i].height=Inches(rowh)
        for j,v in enumerate(row):
            hd=i<header; al=PP_ALIGN.LEFT if (j==0 and firstleft) else PP_ALIGN.RIGHT
            cell_set(t.cell(i,j),v,size=size-1 if hd else size,bold=hd or i in boldrows,color=NAVY if hd else INK,align=al)
            # borda inferior
            tcPr=t.cell(i,j)._tc.get_or_add_tcPr()
            for tag in ('a:lnL','a:lnR','a:lnT','a:lnB'):
                ln=etree.SubElement(tcPr,qn(tag)); 
                if tag=='a:lnB':
                    ln.set('w','12700' if i==header-1 else '6350'); sf=etree.SubElement(ln,qn('a:solidFill')); c=etree.SubElement(sf,qn('a:srgbClr')); c.set('val',NAVY if i==header-1 else 'E7EBEF')
                else: ln.set('w','0'); etree.SubElement(ln,qn('a:noFill'))
            # lnX devem vir antes do fill: reordena
            fills=[e for e in tcPr if e.tag in (qn('a:solidFill'),qn('a:noFill'))]
            for f in fills: tcPr.remove(f); tcPr.append(f)
    return t

# ============================================================ 1. capa
s=prs.slides.add_slide(blank)
logo(s,0.9,0.85,4.4)
tb(s,0.9,2.55,7,1.6,'Ampliação da tarifa social',size=44,bold=True,color=NAVY,font=SERIF,spacing=.95)
hline(s,0.9,4.12,0.9,NAVY,2.25)
tb(s,0.9,4.32,6.4,0.9,'Análise dos cenários para atingir 20.000 economias.',size=20,color=MUTED)
tb(s,0.9,6.35,7,0.3,'Inteligência Comercial  ·  Planejamento Tarifário 2027',size=12,color=NAVY,bold=True)
tb(s,0.9,6.65,7,0.3,'Dezembro de 2026',size=12,color=MUTED)
tb(s,7.9,1.7,4.8,1.9,'20.000',size=96,bold=True,color=NAVY,font=SERIF,align=PP_ALIGN.RIGHT)
tb(s,7.9,3.55,4.8,0.4,'economias com tarifa social  ·  meta institucional',size=14,color=MUTED,align=PP_ALIGN.RIGHT)
bx,bw=7.9,4.8; a,o,n=D['tsHoje'],E0['orcN'],E0['need']; tot=D['meta']; y0=4.35
wa,wo=bw*a/tot,bw*o/tot; wn=bw-wa-wo
rect(s,bx,y0,wa,0.28,NAVY); rect(s,bx+wa,y0,wo,0.28,SOFT); rect(s,bx+wa+wo,y0,wn,0.28,MID)
tb(s,bx,y0+0.4,wa,0.55,[[(ni(a),{'bold':True,'size':16,'font':SERIF,'color':NAVY})],[('base atual',{'size':11,'color':MUTED})]])
tb(s,bx+wa-0.05,y0+0.4,1.1,0.55,[[(ni(o),{'bold':True,'size':16,'font':SERIF,'color':NAVY})],[('orçamento 2027',{'size':11,'color':MUTED})]])
tb(s,bx+wa+wo+0.9,y0+0.4,bw-wa-wo-0.9,0.55,[[(ni(n),{'bold':True,'size':16,'font':SERIF,'color':NAVY})],[('adicionais',{'size':11,'color':MUTED})]],align=PP_ALIGN.RIGHT)
notes(s,'Abertura. Meta institucional: 20.000 economias com tarifa social = 9.873 (base atual) + 1.200 (orçamento 2027, 100 por mês de jan a dez/2027, contabilizadas uma única vez) + 8.927 (adicionais, objeto do estudo). O estudo compara três cenários que atingem a mesma meta e diferem na ordem de entrada dos grupos de ligações.')

# ============================================================ 2. composição
s=prs.slides.add_slide(blank)
frame(s,2,'Os três cenários completam as 8.927 economias com grupos de ligações diferentes')
# equação
xs=[(ni(a),'base atual com tarifa social'),(ni(o),'orçamento 2027, 100 por mês'),(ni(n),'adicionais do estudo'),(ni(tot),'meta institucional')]
x=LM
for i,(v,l) in enumerate(xs):
    tb(s,x,2.1,2.5,0.55,v,size=30,bold=True,color=NAVY,font=SERIF)
    tb(s,x,2.68,2.6,0.3,l,size=11,color=MUTED)
    if i<3: tb(s,x+1.95,2.18,0.4,0.5,'=' if i==2 else '+',size=24,color=MUTED,align=PP_ALIGN.CENTER)
    x+=2.75
tb(s,LM+11.0,2.1,1.9,0.8,'',size=10)
# gráfico empilhado
cd=CategoryChartData(); cd.categories=[c['nome'] for c in CEN]
groups=['C','B','A','CE','DE','CO']
def eco(c,g):
    for r in c['rows']:
        if r['g']==g: return r['eco']
    return 0
for g in groups: cd.add_series(GN[g],[round(eco(c,g)) for c in CEN])
gf=s.shapes.add_chart(XL_CHART_TYPE.BAR_STACKED,Inches(LM),Inches(3.3),Inches(CW-0.1),Inches(2.5),cd); ch=gf.chart
ch.has_legend=False; ch.has_title=False; ch.font.name=SANS
pl=ch.plots[0]; pl.gap_width=45; pl.overlap=100
ca=ch.category_axis; ca.reverse_order=True; style_axis_text(ca,13,INK); ca.format.line.fill.background(); ca.major_tick_mark=XL_TICK_MARK.NONE; ca.tick_labels.font.bold=True
va=ch.value_axis; va.visible=False; va.has_major_gridlines=False; va.maximum_scale=n; va.minimum_scale=0
for i,g in enumerate(groups):
    ser=pl.series[i]; ser.format.fill.solid(); ser.format.fill.fore_color.rgb=C(GC[g]); ser.format.line.color.rgb=C('FFFFFF'); ser.format.line.width=Pt(1)
    for k,c in enumerate(CEN):
        e=eco(c,g)
        if e>200: set_point_label(ser.points[k],ni(e),size=13,color=('16222E' if g in('A','CO') else 'FFFFFF'),pos=XL_LABEL_POSITION.CENTER)
legend(s,LM+1.35,5.88,[(GN[g],GC[g]) for g in groups[:4]],gap=0.2,size=11)
legend(s,LM+1.35,6.15,[(GN['DE']+' ('+ni(eco(CEN[2],'DE'))+' economias, cenário 3)',GC['DE']),(GN['CO'],GC['CO'])],gap=0.2,size=11)
tb(s,LM,6.5,CW,0.4,'Cada barra soma as mesmas 8.927 economias adicionais; muda a ordem em que os grupos entram. Cada grupo é usado por inteiro antes de passar ao seguinte. Base atual (9.873) e orçamento 2027 (1.200) são iguais nos três cenários.',size=11,color=MUTED)
notes(s,'Composição das 8.927 economias adicionais por cenário. Cenário 1: ativas com esgoto 93,8% (1.985), ativas com esgoto 56,2% (5.044) e ativas sem cobrança de esgoto (1.898 de 3.026 disponíveis). Cenário 2: ativas 56,2% (5.044), ativas sem esgoto (3.026) e demais cortadas (857 de 936). Cenário 3: cortadas com esgoto ativo (1.224; só número), desligadas ou em outra situação de água com esgoto ativo (50; pagam só o esgoto), demais cortadas (936; só número), ativas sem esgoto (3.026) e ativas 56,2% (3.691 de 5.044).\n\nMétodo: cada grupo é calculado em separado e usado por inteiro antes do seguinte; dentro do grupo, ordem da lista de prioridade do estudo anterior e depois menor consumo médio; a ligação entra inteira. Água cortada (com ou sem esgoto ativo): a ligação entra só como número, sem faturamento e sem arrecadação, antes e depois da tarifa social. Água desligada a pedido, potencial ou factível com esgoto ativo (grupo pequeno, vindo da base geral): entra com a conta de esgoto estimada pela tarifa e 50% de desconto. Ligações fora desses casos seguem fora do estudo.')

# ============================================================ 3. impacto financeiro
T=[c['T'] for c in CEN]
dA=T[iMin]['accA']-T[iMax]['accA']
s=prs.slides.add_slide(blank)
frame(s,3,f'Até dez/2027 a redução de arrecadação varia de {mi(-T[iMin]["accA"]).replace("−","")} a {mi(-T[iMax]["accA"]).replace("−","")}, conforme o cenário')
tb(s,LM,2.05,6.4,0.5,[[('Redução acumulada, dez/2026 a dez/2027',{'bold':True,'size':13,'color':NAVY})],[('R$ milhões; adicionais com entrada em dez/2026, mais o orçamento 2027',{'size':11,'color':MUTED})]])
cd=CategoryChartData(); cd.categories=[c['nome'] for c in CEN]
cd.add_series('Faturamento',[round(-t['accF']/1e6,2) for t in T]); cd.add_series('Arrecadação',[round(-t['accA']/1e6,2) for t in T])
gf=s.shapes.add_chart(XL_CHART_TYPE.BAR_CLUSTERED,Inches(LM),Inches(2.75),Inches(6.3),Inches(3.7),cd); ch=gf.chart
ch.has_title=False; ch.has_legend=False; ch.font.name=SANS; pl=ch.plots[0]; pl.gap_width=55; pl.overlap=-5
ca=ch.category_axis; ca.reverse_order=True; style_axis_text(ca,12,INK); ca.format.line.color.rgb=C(RULE); ca.major_tick_mark=XL_TICK_MARK.NONE
va=ch.value_axis; va.visible=False; va.has_major_gridlines=False; va.minimum_scale=0; va.maximum_scale=7.6
for i,(col) in enumerate([SOFT,NAVY]):
    ser=pl.series[i]; ser.format.fill.solid(); ser.format.fill.fore_color.rgb=C(col)
    for k,t in enumerate(T):
        v=-(t['accF'] if i==0 else t['accA'])
        set_point_label(ser.points[k],mi(-v),size=12,color=INK if i==0 else NAVY,bold=(i==1),pos=XL_LABEL_POSITION.OUTSIDE_END)
legend(s,LM+1.2,6.55,[('Faturamento',SOFT),('Arrecadação',NAVY)],size=11)
# tabelas
tx=7.5; tw=13.333-LM-tx
def sect(lab,key,y,k0):
    rows=[[lab,'Dez/2026','2027','Acumulado','Anual recorrente']]
    for k in range(3):
        t=T[k]; rows.append([CEN[k]['nome'],mi(t['d26'+key],2),mi(t['d27'+key],2),mi(t['acc'+key],2),mi(t['an'+key],2)])
    table(s,tx,y,tw,[1.1,0.95,0.95,1.05,tw-4.05],rows,size=11,rowh=0.34,boldrows=())
sect('Arrecadação','A',2.1,0); sect('Faturamento','F',3.9,0)
tb(s,tx,5.55,tw,1.2,[[('O efeito anual recorrente ',{'bold':True,'size':11,'color':NAVY}),('é a redução em 12 meses com todas as economias na tarifa social. Não depende do mês de implantação e não deve ser somado ao acumulado.',{'size':11,'color':MUTED})],[('Dezembro de 2026 usa a tarifa atual, sem reajuste; o reajuste de 9,2049% vale a partir de janeiro de 2027.',{'size':11,'color':MUTED})]],spacing=1.05)
notes(s,f'Impacto financeiro com as 8.927 adicionais entrando na tarifa social em dezembro/2026, mais o orçamento 2027 (1.200 economias, 100 por mês, valorizadas pela conta média das ativas do Estudo 4 e iguais nos três cenários). Redução = faturamento (ou arrecadação) com tarifa normal menos o valor com 50% de desconto. Arrecadação = faturamento × (1 − 5,23%): inadimplência única sugerida pelo corporativo, igual antes e depois da tarifa social; o histórico de cada ligação (nov/2025 a out/2026) não entra no cálculo.\n\nDiferença entre o cenário de maior e o de menor impacto financeiro: {rs(dA)} na arrecadação acumulada e {rs(T[iMin]["accF"]-T[iMax]["accF"])} no faturamento, calculadas sobre os valores sem arredondamento. O detalhamento por período, por grupo e por mês está no HTML (Estudo de Tarifa Social 2027).')

# ============================================================ 4. o que explica
s=prs.slides.add_slide(blank)
frame(s,4,'O que explica a diferença financeira?','Valor por economia de cada grupo e contribuição de cada um para a redução acumulada.',one=True)
# por economia, por grupo (grupo usado por inteiro)
per={}
for c in CEN:
    for r in c['rows']:
        if r['g'] not in per or abs(r['eco']-r['disp'])<0.5: per[r['g']]=(r['fatSemM']/r['eco'],-r['dAm']/r['eco'],r['eco'])
tb(s,LM,2.05,5.6,0.55,[[('Redução mensal de arrecadação por economia',{'bold':True,'size':13,'color':NAVY})],[('R$ por mês, com a tarifa de 2027 e inadimplência de 5,23%',{'size':11,'color':MUTED})]])
gs=['C','B','A','CE','DE','CO']
cd=CategoryChartData(); cd.categories=[GN[g] for g in gs]; cd.add_series('Redução por economia',[round(per[g][1],2) if g in per else 0 for g in gs])
gf=s.shapes.add_chart(XL_CHART_TYPE.BAR_CLUSTERED,Inches(LM),Inches(2.75),Inches(5.7),Inches(3.0),cd); ch=gf.chart
ch.has_title=False; ch.has_title=False; ch.has_legend=False; ch.font.name=SANS; pl=ch.plots[0]; pl.gap_width=50; pl.vary_by_categories=False
ca=ch.category_axis; ca.reverse_order=True; style_axis_text(ca,11,INK); ca.format.line.color.rgb=C(RULE); ca.major_tick_mark=XL_TICK_MARK.NONE
va=ch.value_axis; va.visible=False; va.has_major_gridlines=False; va.minimum_scale=0; va.maximum_scale=80
ser=pl.series[0]
for k,g in enumerate(gs):
    pt=ser.points[k]; pt.format.fill.solid(); pt.format.fill.fore_color.rgb=C(GC[g])
    v=per[g][1] if g in per else 0
    set_point_label(pt,('R$ '+f'{v:.2f}'.replace('.',',')) if v>0.005 else 'R$ 0,00',size=11,color=INK,bold=True,pos=XL_LABEL_POSITION.OUTSIDE_END)
tb(s,LM,5.85,5.7,1.0,[[('Esgoto coletado (56,2%) e tratado (93,8%) elevam a conta e, com ela, o valor do desconto. ',{'size':11,'color':MUTED}),('Cortadas com esgoto ativo',{'size':11,'bold':True,'color':INK}),(' e ',{'size':11,'color':MUTED}),('demais cortadas',{'size':11,'bold':True,'color':INK}),(' não entram no faturamento nem na arrecadação: contam só como economias. ',{'size':11,'color':MUTED}),('Desligadas com esgoto ativo',{'size':11,'bold':True,'color':INK}),(' pagam só o esgoto.',{'size':11,'color':MUTED})]],spacing=1.05)
# contribuição por cenário
x2=6.9; w2=13.333-LM-x2
tb(s,x2,2.05,w2,0.55,[[('Redução acumulada por grupo, dez/2026 a dez/2027',{'bold':True,'size':13,'color':NAVY})],[('R$ milhões, por cenário; orçamento 2027 igual nos três',{'size':11,'color':MUTED})]])
cd=CategoryChartData(); cd.categories=[c['nome'] for c in CEN]
def acc(c,g):
    for r in c['rows']:
        if r['g']==g: return -(r['d26A']+r['d27A'])/1e6
    return 0
sers=gs+['ORC']
for g in gs: cd.add_series(GN[g],[round(acc(c,g),3) for c in CEN])
orc=-(E0['orc']['d26A']+E0['orc']['d27A'])/1e6
cd.add_series('Orçamento 2027',[round(orc,3)]*3)
gf=s.shapes.add_chart(XL_CHART_TYPE.BAR_STACKED,Inches(x2),Inches(2.75),Inches(w2),Inches(2.35),cd); ch=gf.chart
ch.has_title=False; ch.has_legend=False; ch.font.name=SANS; pl=ch.plots[0]; pl.gap_width=40; pl.overlap=100
ca=ch.category_axis; ca.reverse_order=True; style_axis_text(ca,12,INK); ca.format.line.fill.background(); ca.major_tick_mark=XL_TICK_MARK.NONE
va=ch.value_axis; va.visible=False; va.has_major_gridlines=False; va.minimum_scale=0; va.maximum_scale=6.9
for i,g in enumerate(sers):
    col=GC.get(g,PALE); ser=pl.series[i]; ser.format.fill.solid(); ser.format.fill.fore_color.rgb=C(col); ser.format.line.color.rgb=C('FFFFFF'); ser.format.line.width=Pt(.75)
    for k,c in enumerate(CEN):
        v=orc if g=='ORC' else acc(c,g)
        if v>0.45: set_point_label(ser.points[k],f'{v:.2f}'.replace('.',','),size=11,color=('16222E' if g in('A','CO','ORC') else 'FFFFFF'),pos=XL_LABEL_POSITION.CENTER)
for k,c in enumerate(CEN): pass
legend(s,x2,5.15,[(GN[g],GC[g]) for g in ['C','B','A']],gap=.15,size=10)
legend(s,x2,5.4,[('Desligadas, esgoto ativo',GC['DE']),('Orçamento 2027',PALE)],gap=.15,size=10)
# destaque
rect(s,x2,5.85,0.05,0.9,NAVY)
tb(s,x2+0.2,5.82,w2-0.2,1.0,[[(f'{mi(dA).replace("−","")} ',{'bold':True,'size':20,'color':NAVY,'font':SERIF}),('separam os cenários 1 e 3 na arrecadação acumulada.',{'size':12,'color':INK})],[('O cenário 1 começa pelas ativas com esgoto, onde a conta e o desconto são maiores; o cenário 3 começa por cortadas, que não entram no faturamento, e só depois usa as ativas.',{'size':11,'color':MUTED})]],spacing=1.0)
notes(s,'Valores por economia: redução mensal de arrecadação com a tarifa de 2027 (água 66,72; esgoto coletado 56,2% +37,49; esgoto tratado 93,8% +62,58), desconto de 50% e inadimplência de 5,23%. Cada valor é a média do grupo quando usado por inteiro. Ativas sem cobrança de esgoto: só água. Cortadas (com ou sem esgoto ativo): sem faturamento e sem arrecadação, antes e depois; não são tratadas como recuperação financeira. Desligadas ou em outra situação com esgoto ativo: só a conta de esgoto, estimada pela tarifa, com 50% de desconto.\n\nO gráfico da direita decompõe a redução acumulada de dez/2026 a dez/2027 (entrada em dez/2026) por grupo, mais o orçamento 2027. A diferença entre os cenários vem do tamanho de cada grupo usado e do valor por economia de cada um. Cálculos feitos sobre valores sem arredondamento.')

# ============================================================ 5. implantação e decisão
s=prs.slides.add_slide(blank)
frame(s,5,'Quanto mais tarde a implantação, menor o efeito em 2027; o efeito recorrente permanece')
labs=['dez/26']+[m+'/27' for m in MES]
tb(s,LM,2.05,7.4,0.55,[[('Redução acumulada de arrecadação até dez/2027, segundo o mês de entrada das adicionais',{'bold':True,'size':13,'color':NAVY})],[('R$ milhões; inclui o orçamento 2027',{'size':11,'color':MUTED})]])
cd=CategoryChartData(); cd.categories=labs
for k,c in enumerate(CEN): cd.add_series(c['nome'],[round(-e['cen'][k]['T']['accA']/1e6,3) for e in D['porEnt']])
gf=s.shapes.add_chart(XL_CHART_TYPE.LINE_MARKERS,Inches(LM),Inches(2.75),Inches(7.4),Inches(3.85),cd); ch=gf.chart
ch.has_title=False; ch.has_legend=False; ch.font.name=SANS
va=ch.value_axis; va.minimum_scale=0; va.maximum_scale=6; va.major_unit=1; va.has_major_gridlines=True; va.major_gridlines.format.line.color.rgb=C('E7EBEF'); style_axis_text(va,11); va.format.line.fill.background(); va.tick_labels.number_format='0'; va.tick_labels.number_format_is_linked=False
ca=ch.category_axis; style_axis_text(ca,10); ca.format.line.color.rgb=C(RULE); ca.major_tick_mark=XL_TICK_MARK.NONE
from pptx.enum.chart import XL_MARKER_STYLE
lcol=[NAVY,MID,'7A8791']
for k,ser in enumerate(ch.plots[0].series):
    ser.smooth=False; ser.format.line.color.rgb=C(lcol[k]); ser.format.line.width=Pt(2.5)
    if k==2: ser.format.line.dash_style=4
    ser.marker.style=XL_MARKER_STYLE.CIRCLE; ser.marker.size=5; ser.marker.format.fill.solid(); ser.marker.format.fill.fore_color.rgb=C(lcol[k]); ser.marker.format.line.color.rgb=C(lcol[k])
legend(s,LM+0.6,6.65,[(c['nome'],lcol[k]) for k,c in enumerate(CEN)],size=11)
# painel de decisão
x3=8.55; w3=13.333-LM-x3
tb(s,x3,2.05,w3,0.3,'Redução acumulada de arrecadação até dez/2027',size=13,bold=True,color=NAVY)
sel=[0,6,12]; rows=[['Entrada em']+[c['nome'] for c in CEN]]
for m in sel:
    e=D['porEnt'][m]; rows.append([('Dez/2026' if m==0 else MES[m-1].capitalize()+'/2027')]+[mi(z['T']['accA'],2) for z in e['cen']])
rows.append(['Anual recorrente']+[mi(t['anA'],2) for t in T])
table(s,x3,2.45,w3,[1.3,(w3-1.3)/3,(w3-1.3)/3,(w3-1.3)/3],rows,size=10.5,rowh=0.33,boldrows=(4,))
tb(s,x3,4.25,w3,0.3,'Decisões necessárias',size=13,bold=True,color=NAVY)
dec=[('Carteira','qual cenário será priorizado (1, 2 ou 3).'),('Mês de implantação','dez/2026 ou algum mês de 2027.'),('Exposição em 2027','valor acumulado até dez/2027 no mês escolhido.'),('Efeito recorrente','R$ '+f'{-T[iMin]["anA"]/1e6:.2f}'.replace('.',',')+' a '+f'{-T[iMax]["anA"]/1e6:.2f}'.replace('.',',')+' milhões por ano, a partir da implantação completa.')]
y=4.68
for a_,b_ in dec:
    tb(s,x3,y,w3,0.5,[[(a_+'. ',{'bold':True,'size':11.5,'color':INK}),(b_,{'size':11.5,'color':MUTED})]],spacing=1.0); y+=(0.4 if len(a_+b_)<55 else 0.62)
notes(s,'Entrada em mês posterior reduz o impacto dentro do exercício porque a tarifa social passa a valer por menos meses; o efeito anual recorrente (12 meses com todas as economias na tarifa social) é o mesmo em qualquer mês de implantação e não deve ser somado ao acumulado. Dezembro de 2026 usa a tarifa atual, sem reajuste; a partir de janeiro de 2027 vale o reajuste de 9,2049% (água 66,72). O orçamento 2027 (100 economias por mês) é contabilizado uma só vez e é igual nos três cenários.\n\nA simulação considera todas as 8.927 economias adicionais entrando no mesmo mês. O HTML permite escolher o mês e mostra o quadro mensal completo, faturamento e arrecadação.')
prs.save(OUT);print('ok',OUT)
