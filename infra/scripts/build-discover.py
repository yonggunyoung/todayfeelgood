"""Build the five public launch pages with no network access. Run from the repository root."""
from pathlib import Path
import html,json
from urllib.parse import urljoin
root=Path(__file__).resolve().parents[2]
src=Path(__file__).parent/'discover'
dest=root/'home'/'public'/'discover'
base="https://ddukkit.com"
public=base+"/discover/"
apps={a['id']:a for a in json.loads((root/'apps.json').read_text('utf-8'))['apps'] if a['status']=='live'}
cards,words=json.loads((src/'content.json').read_text('utf-8'))
langs=['ko','en','ja','de','pt-BR']
tag='ddukkit-offline-v1.1.0'
github='https://github.com/yonggunyoung/'
release=github+'todayfeelgood/releases/download/'+tag+'/'
assert len(cards)==len(apps) and {c[0] for c in cards}==apps.keys()
def esc(s):return html.escape(s,quote=True)
def icon(d):
 return '<svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="'+d+'"/></svg>'
star=icon('M12 2.5l3 6.3 7 1-5 4.9 1.2 6.9L12 18.4l-6.2 3.2 1.2-6.9-5-4.9 7-1z')
share=icon('M12 15V3M7 8l5-5 5 5M5 12H3v9h18v-9h-2')
search=icon('M16 16l5 5M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0')
def links(k,lang,t):
 a=apps[k]
 href=urljoin(base,a['path'])
 if k=='files':href=base+'/files/'+{'ko':'ko/','en':'','pt-BR':'pt/','ja':'ja/','de':'de/'}[lang]
 if k=='font' and lang!='ko':href+='/en'
 if k=='files':
  idx=langs.index(lang)
  return [(t[11],href),(['PDF 합치기','Merge PDFs','PDFを結合','PDFs verbinden','Juntar PDFs'][idx],href+'merge-pdf/'),(['PDF 압축','Compress PDF','PDFを圧縮','PDF komprimieren','Comprimir PDF'][idx],href+'compress-pdf/'),(['사진 압축','Compress photos','画像を圧縮','Fotos verkleinern','Comprimir fotos'][idx],href+'compress-image/')]
 if k=='font':
  return [(t[11],href),(['글꼴 만들기','Start drawing','文字を描く','Buchstaben zeichnen','Desenhar letras'][langs.index(lang)],href+'/studio'),(t[16],href+'/guide')]
 if k in ('naengbiseo','geulkkumi','gwangclick','mood'):
  slug='fridge' if k=='naengbiseo' else k
  return [(t[11],href+'/'),(t[26],release+'ddukkit-'+slug+'-offline.zip')]
 ms='https://apps.microsoft.com/detail/'
 if k=='summonpet':return [(t[27],href+'play/'),('Google Play','https://play.google.com/store/apps/details?id=com.mochinyang.app&hl='+lang.replace('-','_')),('App Store','https://apps.apple.com/app/id6849752853'),('Windows',ms+'9PBKJDJXRLZP'),('Chrome','https://chromewebstore.google.com/detail/mdhfdokgolojifcjfmkmblfhicajmldk'),('Edge','https://microsoftedge.microsoft.com/addons/detail/ogephgablpljanmbkflhjplngbgjjgno'),(t[12],href)]
 if k=='fleetai':return [(t[12],href+'?lang='+(lang if lang in ('ko','ja') else 'en')),('Windows ZIP',github+'fleetai-console/releases/download/v1.0.6/FleetAI_Console_Portable_v1.0.6.zip'),('Microsoft Store',ms+'9NDLZSFL340R')]
 if k=='startrawl':return [(t[12],href),('Microsoft Store',ms+'9N88DHGT5CND')]
 if k=='vaultfile-mcp':return [(t[16],href),('GitHub',github+'vaultfile-mcp')]
 return [(t[11],href)]
def write(name,s):
 (dest/name).write_text(s.rstrip()+'\n','utf-8',newline='\n')
def page(lang):return lang.lower()+'.html'
def alt(l):return public+page(l)
def meta(tags):return ''.join(f'<meta property="og:{k}" content="{esc(v)}">' for k,v in tags.items())
def manifest(lang,t):
 data={'id':'/discover/','name':'ddukkit · '+t[1],'short_name':'ddukkit','display':'standalone','scope':'/discover/','lang':lang,'start_url':'/discover/'+page(lang),'description':t[3],'theme_color':'#faf9f6','background_color':'#faf9f6','icons':[{'src':f'marks/icon-{n}.png','sizes':f'{n}x{n}','type':'image/png'} for n in (192,512)]}
 write(lang.lower()+'.webmanifest',json.dumps(data,ensure_ascii=False,indent=2))
style=(src/'directory.css').read_text('utf-8')
js=(src/'directory.js').read_text('utf-8')
for i,lang in enumerate(langs):
 t=words[i]
 assert len(t)==31
 manifest(lang,t)
 title='ddukkit · '+t[1]
 out=[f'<!DOCTYPE html><html lang="{lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{esc(title)}</title><meta name="description" content="{esc(t[3])}"><link rel="canonical" href="{alt(lang)}"><link rel="icon" href="marks/logo.svg"><link rel="apple-touch-icon" href="marks/icon-180.png"><link rel="manifest" href="{lang.lower()}.webmanifest"><meta name="theme-color" content="#faf9f6"><meta name="twitter:card" content="summary_large_image">',meta({'type':'website','title':title,'url':alt(lang),'description':t[3],'image':public+'marks/og.png','image:width':'1200','image:height':'630','locale':('pt_BR' if i==4 else ['ko_KR','en_US','ja_JP','de_DE'][i])})]
 out.extend(f'<link rel="alternate" hreflang="{l}" href="{alt(l)}">' for l in langs)
 out.append('<link rel="alternate" hreflang="x-default" href="'+alt('en')+'">')
 out.append(f'<style>{style}</style></head><body><main><header><a class="brand" href="{base}{"" if i==0 else "/en"}"><img alt="" width="33" height="33" src="marks/logo.svg">ddukkit</a><nav>')
 out.extend(f'<a lang="{l}" hreflang="{l}" href="{page(l)}"'+(' aria-current="page"' if l==lang else '')+'>'+words[j][0]+'</a>' for j,l in enumerate(langs))
 out.append(f'</nav></header><section class="intro"><div><h1>{esc(t[2])}</h1><p>{esc(t[3])}</p></div><details><summary>{t[22]}</summary><p>{t[23]}</p></details></section><div class="controls" hidden><label>{search}<input type="search" placeholder="{t[4]}" aria-label="{t[4]}" id="find" autocomplete="off"></label><div class="filters">')
 out.extend(f'<button data-kind="{key}" aria-pressed="{str(j==0).lower()}">{star if j==5 else ""}{t[5+j]}</button>' for j,key in enumerate(['all','make','work','daily','play','star']))
 out.append(f'</div><output id="total" aria-live="polite"></output></div><section class="grid">')
 items=[]
 for j,c in enumerate(cards,1):
  k,group,en,ko=c[:4];name=ko if i==0 else en;desc=c[4+i];a=apps[k]
  assert len(c)==9 and (dest/'marks'/(k+'.svg')).exists()
  price=t[{'free':13,'opensource':13,'paid':14,'freemium':15}[a['pricing']]]
  items.append({'@type':'ListItem','position':j,'name':name,'url':alt(lang)+'#'+k})
  out.append(f'<article id="{k}" data-group="{group}" data-names="{esc(k+" "+ko+" "+en)}" tabindex="-1"><div class="head"><img src="marks/{k}.svg" alt="" width="55" height="55"><div><h2>{esc(name)}</h2><span>{esc(price)}</span></div><button hidden class="star" aria-label="{t[10]} · {esc(name)}" aria-pressed="false" title="{t[10]}">{star}</button></div><p>{esc(desc)}</p><div class="links">')
  out.extend(f'<a href="{esc(url)}">{esc(label)}</a>' for label,url in links(k,lang,t))
  out.append(f'</div><button hidden class="share" aria-label="{t[17]} · {esc(name)}">{share}{t[17]}</button></article>')
 out.append(f'</section><div id="empty" hidden><p>{t[20]}</p><button id="reset">{t[21]}</button></div><footer><span id="notice">{t[28]}</span><a href="{github}todayfeelgood/releases/tag/{tag}">{t[26]} · ZIP</a></footer></main><div role="status" hidden id="toast"></div>')
 data={'@context':'https://schema.org','@type':'ItemList','name':t[1],'numberOfItems':len(cards),'itemListElement':items}
 out.append('<script type="application/ld+json">'+json.dumps(data,ensure_ascii=False)+'</script><script>const copy='+json.dumps([t[18],t[25],t[30]],ensure_ascii=False)+';\n'+js+'</script></body></html>')
 write(page(lang),'\n'.join(out))
 print(lang,len(items),'cards',sum(x.count('href=') for x in out),'links')
