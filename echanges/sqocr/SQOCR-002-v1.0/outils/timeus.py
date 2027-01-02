import os,sys; TR=os.environ['TRAVAIL'].rstrip('/')+'/'; ICI=os.path.dirname(os.path.abspath(__file__)); sys.path[:0]=[ICI,ICI+'/../../SQOCR-001-v1.0/outils/adaptation'] # $TRAVAIL : dossier de travail hors dépôt
import corpus as C,glob,os,pickle,sys
src=open(TR+'corpus.py').read().replace("os.path.join(os.path.dirname(xml),n),","os.path.join(os.path.dirname(xml),n),os.path.join(os.path.dirname(os.path.dirname(xml)),n),"); g={'__name__':'c'}; exec(src,g)
if __name__=='__main__':
    R=[]
    for x in glob.glob(TR+'tel/timeuscorpus/data/*/alto/*.xml'):
        if 'METS' not in x: R+=g['alto'](('timeus',x))
    pickle.dump(R,open(TR+'timeus.pkl','wb')); print(len(R),[r[3] for r in R[::900]]); import numpy as np,cv2
    H=[np.pad(r[2][:,:1000],((0,4),(0,max(0,1000-r[2].shape[1]))),constant_values=255) for r in R[50::len(R)//10]]; cv2.imwrite(''+TR+'v2.png',np.vstack(H))
