# Europeana Transcribe : documents dont la transcription est terminée (statut 4), en français ; puis droits de chaque dossier. Une demande par seconde au plus, sans compte.
import json,time,sys,os,subprocess
A='https://europeana.transcribathon.eu/wp-content/themes/transcribathon/requests/api.php'
get=lambda u:json.loads(subprocess.run(['curl','-s','-m','90',A+u],capture_output=True,text=True).stdout)
st=sys.argv[1]; f=f'tb-{st}.json'; P=json.load(open(f)) if os.path.exists(f) else {'page':0,'fiches':[]}; der=P.get('der',1); S=json.load(open('tb-dossiers.json')) if os.path.exists('tb-dossiers.json') else {}
while P['page']<der:
    try: r=get(f"/items?limit=100&page={P['page']+1}&TranscriptionStatusId={st}")
    except Exception as e: print('reprise',e,flush=True); time.sleep(5); continue
    der=P['der']=r['meta']['lastPage']; P['page']+=1
    for x in r['data']:
        T=x.get('Transcription') or {}
        if any(l.get('Code')=='fr' for l in (T.get('Language') or [])) and not T.get('NoText'): P['fiches'].append(x)
    if P['page']%10==0: json.dump(P,open(f,'w')); print(P['page'],der,len(P['fiches']),flush=True)
    time.sleep(.6)
json.dump(P,open(f,'w'))
for s in sorted({str(x['StoryId']) for x in P['fiches']}):
    if s in S: continue
    try: d=get('/stories/'+s)['data']; S[s]={k:d.get(k) for k in('RecordId','Dc','Edm','ItemIds')}
    except Exception as e: print('dossier',s,e,flush=True)
    time.sleep(.5)
json.dump(S,open('tb-dossiers.json','w')); print('fini',len(P['fiches']),len(S),flush=True)
