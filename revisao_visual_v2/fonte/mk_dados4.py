import pandas as pd,json,numpy as np
b=pd.read_pickle('base.pkl'); M=pd.read_pickle('mensal.pkl')
D=json.load(open('dados3.json'))
TAR={t:i for i,t in enumerate(D['tar'])}
SES={'ATIVA':1,'FACTÍVEL':2,'POTENCIAL':3}
ok=(b.nm_categoria=='RESIDENCIAL')&(b.nm_tipo_cliente=='NORMAL')&(b.nm_tarifa.isin(TAR))&(b.qtd_economia<=10)&(b.tem_social=='NAO')
x=b[ok&(b.atende=='NAO')&(~b.nm_sit_agua.isin(['ATIVA','CORTADA POR DÉBITO']))&(b.nm_sit_esgoto=='ATIVA')]
print(len(x),x.eco_res.sum(),x.nm_sit_agua.value_counts().to_dict(),x.motivo_exclusao.value_counts().to_dict())
fl=lambda v:-1 if v!=v else float(v)
rows=[]
for _,r in x.iterrows():
    m=r.matricula; Fn=M['Fn'].loc[m].fillna(0).values; VE=M['VE'].loc[m].fillna(-1).values
    rows.append([m,r.nm_bairro,r.logradouro,int(r.id_ciclo),2,int(r.eco_res),int(r.qtd_economia),(0.0 if r.pesg!=r.pesg else float(r.pesg)),int(r.n_abertas_venc),fl(r.ind),float(r.saldo_aberto),(-1 if r.vol_med_eco!=r.vol_med_eco else round(float(r.vol_med_eco),4))]+[float(v) for v in VE]+[float(v) for v in Fn]+[float(r.fat_12m),float(r.arrec_acum),float(r.fat_mad),float(r.arrec_mad),SES[r.nm_sit_esgoto],TAR[r.nm_tarifa]])
assert all(len(r)==42 for r in rows)
D['rows']=D['rows']+rows
json.dump(D,open('dados4.json','w'),ensure_ascii=False)
print(len(D['rows']))
print(x[['matricula','nm_sit_agua','pesg','qtd_economia','fat_12m','n_fat_meses','vol_med_eco']].head(8))
