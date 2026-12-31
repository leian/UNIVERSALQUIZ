#!/usr/bin/env python3
"""Comparaison seulement : convertit PyLaia RIMES (Teklia, MIT) en ONNX, sans PyTorch.

Usage : convertir-pylaia.py weights.ckpt syms.txt sortie.onnx alphabet.json
Fichiers : https://huggingface.co/Teklia/pylaia-rimes
Le fichier .ckpt est lu sans exécuter le code qu'il pourrait contenir.
"""
import io, json, pickle, sys, zipfile
import numpy as np, onnx
from onnx import TensorProto, helper as h, numpy_helper as nh

class Neutre:
    def __new__(cls, *a, **k): return object.__new__(cls)
    def __init__(self, *a, **k): pass
    def __setstate__(self, x): pass
    def __call__(self, *a, **k): return None

class Dico(dict): pass

def poids(fichier):
    z = zipfile.ZipFile(fichier); racine = next(n for n in z.namelist() if n.endswith("data.pkl"))
    def tenseur(st, debut, taille, pas, *_):
        a = np.frombuffer(z.read(racine[:-8] + "data/" + st[2]), {"FloatStorage": np.float32, "LongStorage": np.int64}[st[1].__name__])[debut:]
        return np.lib.stride_tricks.as_strided(a, taille, [p * a.itemsize for p in pas]).copy()
    class Lecteur(pickle.Unpickler):
        def find_class(self, module, nom): return {"_rebuild_tensor_v2": tenseur, "OrderedDict": Dico}.get(nom) or type(nom, (Neutre,), {})
        def persistent_load(self, p): return p
    return {k.removeprefix("model."): v for k, v in Lecteur(io.BytesIO(z.read(racine))).load()["state_dict"].items()}

def main(ckpt, syms, sortie, table):
    sd, I, N = poids(ckpt), [], []
    def cst(n, a): I.append(nh.from_array(np.asarray(a), n)); return n
    x = "image"
    for i, p in enumerate((2, 2, 0, 2)):
        b = f"conv.{i}."
        N.append(h.make_node("Conv", [x, cst(b + "w", sd[b + "conv.weight"])], [b + "c"], kernel_shape=[3, 3], pads=[1] * 4))
        N.append(h.make_node("BatchNormalization", [b + "c"] + [cst(b + n, sd[b + "batchnorm." + n]) for n in ("weight", "bias", "running_mean", "running_var")], [b + "n"], epsilon=1e-5))
        x = b + "a"; N.append(h.make_node("LeakyRelu", [b + "n"], [x], alpha=.01))
        if p: N.append(h.make_node("MaxPool", [x], [b + "p"], kernel_shape=[p, p], strides=[p, p])); x = b + "p"
    N += [h.make_node("Transpose", [x], ["t"], perm=[3, 0, 1, 2]), h.make_node("Reshape", ["t", cst("s", np.array([0, 1, 768], np.int64))], ["seq"])]; x = "seq"
    portes = lambda a: np.concatenate([a[:256], a[768:], a[256:512], a[512:768]])  # PyTorch i,f,c,o -> ONNX i,o,f,c
    for l in range(3):
        g = lambda k: np.stack([portes(sd[f"rnn.{k}_l{l}{s}"]) for s in ("", "_reverse")])
        N += [h.make_node("LSTM", [x, cst(f"W{l}", g("weight_ih")), cst(f"R{l}", g("weight_hh")), cst(f"B{l}", np.concatenate([g("bias_ih"), g("bias_hh")], 1))], [f"y{l}"], hidden_size=256, direction="bidirectional"),
              h.make_node("Transpose", [f"y{l}"], [f"z{l}"], perm=[0, 2, 1, 3]), h.make_node("Reshape", [f"z{l}", cst(f"s{l}", np.array([0, 0, 512], np.int64))], [f"q{l}"])]; x = f"q{l}"
    N += [h.make_node("MatMul", [x, cst("lw", sd["linear.weight"].T)], ["m"]), h.make_node("Add", ["m", cst("lb", sd["linear.bias"])], ["lo"]), h.make_node("Softmax", ["lo"], ["probs"], axis=2)]
    g = h.make_graph(N, "pylaia", [h.make_tensor_value_info("image", TensorProto.FLOAT, [1, 1, 128, "L"])], [h.make_tensor_value_info("probs", TensorProto.FLOAT, ["T", 1, 100])], I)
    m = h.make_model(g, opset_imports=[h.make_opsetid("", 17)], ir_version=8); onnx.checker.check_model(m); onnx.save(m, sortie)
    a = [l.rsplit(" ", 1)[0] for l in open(syms, encoding="utf8").read().splitlines()]
    a[0], a[-1], a[a.index("<unk>")] = "", " ", "\ufffd"; json.dump(a, open(table, "w"), ensure_ascii=False)

if __name__ == "__main__":
    main(*sys.argv[1:5])
