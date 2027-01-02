"""Recherche publique de SWIKO, comme le fait la page du site. Aucune restriction n'est contournée.
1. Dans un navigateur, ouvrir https://ifm-swiko.unifr.ch/, lire et accepter la mention CC BY 4.0, ouvrir la recherche de documents.
2. Enregistrer la page (page.html) et les cookies de cette session (cookies.txt, format Netscape). Ne jamais les déposer dans GitHub.
3. python swiko-requete.py page.html cookies.txt sortie.html cle=valeur ...   (clés = filtres de la page)
Les archives XML des transcriptions se téléchargent ensuite depuis la page de résultats."""
import re,sys,subprocess
page,cookies,sortie=sys.argv[1:4]; t=open(page).read(); jeton=re.search(r'"csrfToken":"(\w+)"',t)[1]
ids=re.findall(r'<(?:input|select)[^>]*?id="([^"]+)"[^>]*class="filter"|<(?:input|select)[^>]*class="filter"[^>]*id="([^"]+)"',t)
d={a or b:'' for a,b in ids}; d.update(inputMode='originalText',caseSensitive='0',project='SWIKO',debug='0',viewquery='0',notanonymized='0',mode='view_analysis',fromlimit='0',output='video',order='',displayTier='tok',csrf_token=jeton)
d.update(a.split('=',1) for a in sys.argv[4:]); c=['curl','-sS','-m','120','-b',cookies,'-H','X-Requested-With: XMLHttpRequest','https://ifm-swiko.unifr.ch/view_analysis.php','-o',sortie]
for k,v in d.items(): c+=['--data-urlencode',f'{k}={v}']
sys.exit(subprocess.run(c).returncode)
