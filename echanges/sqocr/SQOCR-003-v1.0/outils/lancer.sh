# lancer.sh NOM DEPART PAS LR : reprend tout seul à la dernière sauvegarde
cd "$TRAVAIL"; export ALPHA3=1 ONEDNN_PRIMITIVE_CACHE_CAPACITY=64 MALLOC_ARENA_MAX=2 CORPUS_LIGNES=$TRAVAIL/corpus.pkl
NOM=$1; DEP=$2; PAS=$3; LR=$4
[ -f $NOM.fin ] && exit 0
if [ -f $NOM.opt ] && [ -f $NOM.log ]; then R=$(grep -oP 'MESURE \K[0-9]+' $NOM.log | tail -1); [ -n "$R" ] && export REPRISE=$R && DEP=$NOM.pt; fi
${PYTHON:-python3} entrainer.py $NOM $DEP $PAS 12 $LR >> $NOM.log 2>&1 && echo ok > $NOM.fin
