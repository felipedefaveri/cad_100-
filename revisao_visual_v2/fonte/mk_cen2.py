import re, sys, base64
css=re.sub(r'/\*.*?\*/','',open('cen2.css').read(),flags=re.S)
css+=open('leaf/leaflet.css').read().replace('url(images/layers-2x.png)','none').replace('url(images/layers.png)','none').replace('url(images/marker-icon.png)','none')+'.leaflet-control-layers-toggle{width:36px;height:36px;background:#fff}.leaflet-container{font-family:var(--sans)}'
leaf=open('leaf/leaflet.js').read().replace('</script','<\\/script')
def strip(t): return '\n'.join(l for l in t.split('\n') if not l.startswith('if (typeof module') and not l.startswith('const GN') and not l.startswith('function r1') and not l.startswith('//'))
core3=strip(open('core3.js').read()); core4=strip(open('core4_e4.js').read()); lib=strip(open('cen_lib2.js').read())
logo='data:image/jpeg;base64,'+base64.b64encode(open('../v2/logo.jpg','rb').read()).decode() if False else 'data:image/jpeg;base64,'+base64.b64encode(open('/tmp/claude-0/-home-user-cad-100-/6b64f751-5916-5ff6-b9f8-f4c09b3d909a/scratchpad/v2/logo.jpg','rb').read()).decode()
ui=open('cen2_ui.js').read().replace('/*LOADER*/',open(sys.argv[2]).read()).replace('__LOGO__',logo)
head='<!doctype html>\n<html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">\n<title>Estudo de Tarifa Social 2027</title>\n<style>'+css+'</style></head><body>\n<script>'+leaf+'</script>\n<script>\n'
html=head+core3+'\n'+core4+'\n'+lib+'\n'+ui+'\n</script></body></html>\n'
open(sys.argv[1],'w').write(html);print('ok',len(html))
