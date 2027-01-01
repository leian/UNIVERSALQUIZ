#!/usr/bin/env python3
"""Divise par deux le téléchargement : poids stockés en 16 bits, calcul inchangé en 32 bits.

Chaque poids volumineux est enregistré en float16, puis reconverti au chargement
par un nœud Cast. Usage : compacter-poids.py entree.onnx sortie.onnx
"""
import sys
import numpy as np, onnx
from onnx import numpy_helper, helper, TensorProto

def main(entree, sortie):
    m = onnx.load(entree)
    casts, n = [], 0
    for i in list(m.graph.initializer):
        if i.data_type != TensorProto.FLOAT or np.prod(i.dims) < 256:
            continue
        a = numpy_helper.to_array(i)
        if np.abs(a).max() > 65000:
            continue
        nom = i.name
        i.CopyFrom(numpy_helper.from_array(a.astype(np.float16), nom + "_f16"))
        casts.append(helper.make_node("Cast", [nom + "_f16"], [nom], to=TensorProto.FLOAT))
        n += 1
    noeuds = casts + list(m.graph.node)
    del m.graph.node[:]
    m.graph.node.extend(noeuds)
    del m.metadata_props[:]
    onnx.checker.check_model(m)
    onnx.save(m, sortie)
    print(n, "poids convertis")

if __name__ == "__main__":
    main(*sys.argv[1:3])
