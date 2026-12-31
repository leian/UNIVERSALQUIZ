#!/usr/bin/env python3
"""Réduit PP-OCRv6 HTR (kraken, Inria, 1 622 caractères) aux caractères français, sans entraînement.
Usage : elaguer-htr.py entree.onnx codec.json alphabet-fr.json sortie.onnx alphabet.json
"""
import json, sys
import onnx
from onnx import numpy_helper

def main(entree, codec, francais, sortie, table):
    # Ce modèle lit la lettre puis l'accent : on garde donc aussi les accents isolés.
    voulus = set(json.load(open(francais))) | set("\u0300\u0301\u0302\u0308\u0327")
    classes = json.load(open(codec))["caracteres"]
    n = len(classes) + 1
    alphabet = [""] * n
    for c, i in classes.items():
        alphabet[i] = c
    cols = [i for i, c in enumerate(alphabet) if i == 0 or c in voulus]
    m = onnx.load(entree)
    touches = 0
    for i in m.graph.initializer:
        if n in i.dims:
            i.CopyFrom(numpy_helper.from_array(numpy_helper.to_array(i)[..., cols], i.name)); touches += 1
    assert touches == 2, "structure inattendue"
    m.graph.output[0].type.tensor_type.shape.dim[1].dim_value = len(cols)
    del m.graph.value_info[:]
    onnx.save(m, sortie)
    json.dump([alphabet[i] for i in cols], open(table, "w"), ensure_ascii=False)
    print(f"{n} -> {len(cols)} classes")

if __name__ == "__main__":
    main(*sys.argv[1:6])
