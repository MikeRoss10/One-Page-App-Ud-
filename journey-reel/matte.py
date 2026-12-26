import sys,cv2,numpy as np,onnxruntime as ort
r=sys.argv[1];ort.set_default_logger_severity(3);s=ort.InferenceSession(r+'/models/lite.onnx',providers=['CPUExecutionProvider'])
n=s.get_inputs()[0];ty=np.float16 if '16' in n.type else np.float32
J=[('st/20261220_155410.jpg','hero1',(.12,.36,.72,1)),('st/20261220_173334.jpg','hero2',(.38,.27,.70,.92)),('dj/src/nora.png','p_nora',(.45,0,1,1)),
('dj/src/g18b.png','p_g18',(0,0,1,.85)),('st/20261220_213511.jpg','peace',(.1,.25,.75,1))]
for f,o,(a,b,c,d) in J:
    i=cv2.imread(r+'/'+f);h,w=i.shape[:2];i=i[int(b*h):int(d*h),int(a*w):int(c*w)]
    k=1600/max(i.shape[:2]);i=cv2.resize(i,None,fx=k,fy=k,interpolation=cv2.INTER_AREA if k<1 else cv2.INTER_CUBIC)
    x=cv2.resize(i,(1024,1024))[...,::-1]/255.;x=(x-[.485,.456,.406])/[.229,.224,.225]
    y=s.run(None,{n.name:x.transpose(2,0,1)[None].astype(ty)})[-1][0,0].astype(np.float32)
    if y.min()<-.01 or y.max()>1.01:y=1/(1+np.exp(-y))
    m=cv2.resize(y,(i.shape[1],i.shape[0]));cv2.imwrite(f'{r}/dj/cut/{o}.png',np.dstack([i,(np.clip(m,0,1)*255).astype(np.uint8)]));print(o,i.shape,m.mean(),flush=True)
