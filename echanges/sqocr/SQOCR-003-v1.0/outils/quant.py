import os; TR=os.environ["TRAVAIL"].rstrip("/")+"/"
import sys,pickle,numpy as np,random
from ev import inv
from onnxruntime.quantization import quantize_static,quantize_dynamic,CalibrationDataReader,QuantFormat,QuantType,CalibrationMethod
from onnxruntime.quantization.shape_inference import quant_pre_process
src,dst=sys.argv[1:3]; quant_pre_process(src,TR+'pre.onnx',skip_symbolic_shape=True)
E=[o for o in pickle.load(open(TR+'ema/ema.pkl','rb')) if o['part']=='apprentissage' and o['g'].shape[1]<1200]; random.Random(1).shuffle(E)
class R(CalibrationDataReader):
    def __init__(s): s.i=iter(E[:60])
    def get_next(s):
        o=next(s.i,None)
        return None if o is None else {'image':np.repeat(np.pad(inv(o['g'],80),((0,0),(16,16)))[None,None].astype(np.float32),3,1)}
quantize_static(TR+'pre.onnx',dst+'-conv.onnx',R(),quant_format=QuantFormat.QDQ,per_channel=True,op_types_to_quantize=['Conv'],activation_type=QuantType.QUInt8,weight_type=QuantType.QInt8,calibrate_method=CalibrationMethod.MinMax)
quantize_dynamic(TR+'pre.onnx',dst+'-mat.onnx',per_channel=True,op_types_to_quantize=['MatMul'],weight_type=QuantType.QInt8)
