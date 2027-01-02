# file unique, relançable : chaque modèle est retenté (reprise à la dernière sauvegarde)
cd "$TRAVAIL"; C="ENFANTS=$TRAVAIL/cz.pkl"; NC="RIMES=$TRAVAIL/rimes.pkl EMA=$TRAVAIL/ema/ema.pkl"
r(){ for i in 1 2 3 4; do [ -f $1.fin ] && return; shift 0; env $ENVV bash lancer.sh "$@"; sleep 5; done; }
while pgrep -f "lancer.sh H11" >/dev/null; do sleep 5; done
ENVV="$C $NC GRAINE=42 DOSE=ema=.36,fr=.07,ri=.09,etr=.03,de=.08,enf=.05,photo=.07,syn=.03,sm=.05,mw=.07,bh=.03,smhd=.07" r H11 H10.pt 2400 4e-4
ENVV="$C SANS=bressay MATHS=1 GRAINE=43 PASMES=300 DOSE=sm=.40,bh=.45,fr=.05,enf=.05,photo=.05" r SK K4.pt 900 4e-4
ENVV="$C EMA=$TRAVAIL/ema/ema.pkl MATHS=1 GRAINE=44 PASMES=300 DOSE=mw=.50,sm=.22,bh=.18,ema=.05,photo=.05" r SH H11.pt 900 4e-4
DC=fr=.24,etr=.08,de=.14,enf=.10,photo=.13,sm=.11,bh=.08; DN=ema=.34,fr=.07,ri=.08,etr=.02,de=.06,enf=.05,photo=.07,sm=.05,mw=.05,bh=.03,smhd=.06
for x in KT:syn KS:sw; do ENVV="$C SANS=bressay PLUS=timeus2k.pkl GRAINE=51 DOSE=$DC,${x#*:}=.12" r ${x%:*} K4.pt 300 1.5e-4; done
for x in HT:syn HS:sw; do ENVV="$C $NC GRAINE=52 DOSE=$DN,${x#*:}=.12" r ${x%:*} H11.pt 300 1.5e-4; done
ENVV="PETIT=1 MATHS=1 GRAINE=45 PASMES=1000 DOSE=mw=.45,sm=.25,bh=.30" r PH - 3000 2e-3
