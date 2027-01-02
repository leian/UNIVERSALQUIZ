# mes.sh poids… : mesures, 4 à la fois sur un fil chacune ; jamais pendant un entraînement (mémoire)
cd "$TRAVAIL"; export ALPHA3=1 OMP_NUM_THREADS=1 MKL_NUM_THREADS=1
for m in "$@"; do n=$(basename $m .pt); while read s c; do [ -s mes/$n.$s.ok ] || echo "${PYTHON:-python3} $c > mes/$n.$s 2>&1 && echo ok > mes/$n.$s.ok"; done <<F
deg ev_deg.py $m
crit critiques3.py mes/$n-crit.json $m
pages ev_pages.py validation $m
ecoles ev3.py $m
photos ev3.py photos $m
enfants ev3.py enfants $m
rimes ev3.py rimes $m
F
done | xargs -P3 -d '\n' -I{} bash -c "{}"; echo ok > mes/file.fin
