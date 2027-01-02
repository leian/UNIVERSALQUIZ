# Complète les manifestes de SQOCR-002 : mêmes corpus et mêmes étapes, plus ce que SQOCR-003 ajoute.
import json,os; D=os.path.dirname(os.path.abspath(__file__)); A=D+'/../../SQOCR-002-v1.0/manifestes/'; S=D+'/../manifestes/'
Z=lambda n,l,c,u,**k:{"corpus":n,"langue":l,"licence":c,"source":u,**k}
deux=[Z("German Handwriting (FH-SWF)","de","AFL 3.0","https://huggingface.co/datasets/fhswf/german_handwriting",lignes=5719),Z("BHMSDS","signes","MIT","https://github.com/wblachowski/bhmsds",lignes=8899),Z("Calculs et phrases de maths synthétiques","fr","polices libres (SQOCR-001)","généré (gen3.mjs, textes3.py)",lignes=8954)]
nc=[Z("MathWriting","maths","CC BY-NC-SA 4.0","https://huggingface.co/datasets/deepcopy/MathWriting-human"),Z("SMHD, lignes","en","CC BY-NC 4.0","https://doi.org/10.25439/rmt.24419986.v1")]
lots={"de.pkl":"5634f7d66b072d0c0617b57c1344654c7bd4c7f8bdd9f082cffa1a0c90377049","bh-appr.pkl":"e78738c4577b086280085a6a40ddb685f1b54100fb9f08fe87e9997c356a9c44","synmath.pkl":"40b85e092a5ca362defe96b34b600733e038b1ae904edf4cf3fc8354607bdf8e"}
lnc={"mw-train0.pkl":"62dfb859a89e842a5fbb9c8e42cca01f938a9a6572d4e9fc1d10d4501c266be0","smhd-appr.pkl":"8ae236edbdee51f14cddedb11fb1429729dbc72b0c7105d809d21bf783bd5636"}
for f,plus,l,e in(('commercial',deux,lots,{"poids":"K4 (candidat)","depart":"KC","pas":2400,"sha256":"4ff44cdf7b86418535f7e5d80a74eb3b4eff7f5db038baa2a8cc09611eb473f1","onnx_f16_sha256":"76a0e288b2cdddb41ef8762ad742e6331e5ffc6721df26993e1998399ac39559"}),('non-commercial',deux+nc,{**lots,**lnc},{"poids":"H11 (candidat)","depart":"H10","pas":2400,"sha256":"eb1fba0761fdcf6023a186bb58e9148660ea5d2b2a4e12844e1f4f1de3353c91"})):
    m=json.load(open(A+f+'.json')); m['corpus']+=plus; m['lots_sha256'].update(l); m['etapes'].append(e); m['alphabet']='176 signes (173 de SQOCR-001, plus ≤, ≥ et la barre de ≠)'
    if f=='commercial': m['exclus']+=['MathWriting','SMHD','NIST SD19 (licence incertaine, test seulement)','DrawEduMath (test seulement)']
    json.dump(m,open(S+f+'.json','w'),ensure_ascii=False,indent=1)
