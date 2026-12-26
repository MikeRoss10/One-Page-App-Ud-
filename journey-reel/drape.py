import sys,cv2,numpy as np
from PIL import Image
h,w=1040,700;y,x=np.mgrid[0:h,0:w].astype(np.float32);g=np.random.default_rng(5)
def n(z,s):
    r=np.random.default_rng(s).random((h//z+3,w//z+3)).astype(np.float32);return cv2.resize(r,(w,h),interpolation=cv2.INTER_CUBIC)
u=x/w+(n(500,1)-.5)*.02;f=.5+.5*np.cos(u*2*np.pi*4);sh=.74+.26*np.floor(f*4+n(60,2)*.5)/4      # soft straight folds, inked in steps
c=np.float32([206,20,14])*(sh*(.90+.2*n(180,3)))[...,None]
ln=np.exp(-((f-.02)/.012)**2);c*=(1-.55*ln*(n(90,4)>.35))[...,None]
e=np.minimum(x,w-x);c*=np.where(e<14,.12,1)[...,None];c=np.where(((e>=14)&(e<24))[...,None],np.float32([240,60,34]),c)
Image.fromarray(np.clip(c,0,255).astype(np.uint8)).save(sys.argv[1]+'/dj/tex/drape.png')
