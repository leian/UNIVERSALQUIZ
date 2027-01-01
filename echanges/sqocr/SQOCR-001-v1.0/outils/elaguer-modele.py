#!/usr/bin/env python3
"""Réduit PP-OCRv6 small (18 708 caractères) à l'alphabet scolaire français.

Aucun entraînement : on garde les colonnes de la dernière couche qui
correspondent aux caractères utiles, les autres (chinois, emoji…) sont retirées.
Usage : elaguer-modele.py entree.onnx sortie.onnx alphabet.json
"""
import json, sys
import numpy as np, onnx
from onnx import numpy_helper

ALPHABET = (
    "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ"
    "àâäçéèêëîïôöùûüÿœæÀÂÄÇÉÈÊËÎÏÔÖÙÛÜŸŒÆñÑáíóúÁÍÓÚ"
    ".,;:!?…'’\"“”«»()[]{}/\\|-–—_*+=<>≤≥≠≈±×÷√∞°%‰€$&@#~^§·•"
    "²³¹⁰⁴⁵⁶⁷⁸⁹⁺⁻₀₁₂₃₄₅₆₇₈₉₊₋½¼¾"
    "αβγδεθλμπρσφωΔΣΩπ∈∉⊂∪∩∅∥⊥∠∑∫∝"
    "←→↑↓↔⇒⇔➔➜❶❷❸❹❺❻❼❽❾❿①②③④⑤⑥⑦⑧⑨⑩□■☐☑✓✗✘★♂♀"
)

def main(entree, sortie, table):
    m = onnx.load(entree)
    cars = next(p.value for p in m.metadata_props if p.key == "character").split("\n")
    # Classe 0 = blanc CTC, 1..N = caractères, dernière = espace.
    poids = next(i for i in m.graph.initializer if i.name == "linear_8.w_0")
    biais = next(i for i in m.graph.initializer if i.name == "linear_8.b_0")
    w, b = numpy_helper.to_array(poids), numpy_helper.to_array(biais)
    assert w.shape[1] == len(cars) + 2, "alphabet et modèle incohérents"
    voulus = set(ALPHABET)
    garde = [i for i, c in enumerate(cars) if c in voulus]
    manquants = sorted(voulus - set(cars))
    cols = [0] + [i + 1 for i in garde] + [w.shape[1] - 1]
    poids.CopyFrom(numpy_helper.from_array(w[:, cols], poids.name))
    biais.CopyFrom(numpy_helper.from_array(b[cols], biais.name))
    alphabet = [""] + [cars[i] for i in garde] + [" "]
    m.graph.output[0].type.tensor_type.shape.dim[2].dim_value = len(cols)
    del m.graph.value_info[:]  # formes intermédiaires de l’ancien alphabet, recalculées au chargement
    del m.metadata_props[:]
    onnx.checker.check_model(m)
    onnx.save(m, sortie)
    json.dump(alphabet, open(table, "w"), ensure_ascii=False)
    print(f"{w.shape[1]} -> {len(cols)} classes ; absents du modèle : {''.join(manquants) or 'aucun'}")

if __name__ == "__main__":
    main(*sys.argv[1:4])
