import sys,os,subprocess,numpy as np,cv2
r=sys.argv[1];FRD=r+'/fr'+os.environ.get('VAR','A');sys.path.insert(0,r+'/py');cv2.setNumThreads(1)
from edl import *;from seg import *
from PIL import Image,ImageDraw,ImageFont,ImageFilter
from concurrent.futures import ProcessPoolExecutor
N=823
yy,xx=np.mgrid[0:H,0:W].astype(np.float32);R=np.sqrt(((xx-W/2)/(W/2))**2+((yy-H/2)/(H/2))**2)
EDGE=np.clip((R-.42)/.6,0,1)[...,None];VIG=(1-.30*np.clip(R-.45,0,1)**1.5)[...,None]
def radial(f,amt,n=12,mask=None):
    f=f.astype(np.float32);a=np.zeros_like(f)
    for k in range(n):
        z=1+amt*k/(n-1);M=np.float32([[z,0,W/2*(1-z)],[0,z,H/2*(1-z)]]);a+=cv2.warpAffine(f,M,(W,H),borderMode=cv2.BORDER_REFLECT)
    a/=n
    return a if mask is None else f*(1-mask)+a*mask
def grade(f):
    x=f.astype(np.float32)/255;l=(x@np.float32([.114,.587,.299]))[...,None]
    # pull exposure of very bright frames down, lift dark ones a touch
    m=float(l.mean());x=x**float(np.interp(m,[.2,.5],[.86,1.0]))
    x=x+(x-l)*.22
    b,g,rr=x[...,0],x[...,1],x[...,2]
    sky=np.clip((b-np.maximum(rr,g*.92))*2.2,0,1)*np.clip(1.4-2.6*np.clip(rr-g,0,1),0,1) # blues -> teal, purples kept
    g2=g+sky*.10;b2=b*(1-.16*sky);r2=rr*(1-.10*sky)
    x=np.stack([b2,g2,r2],-1)
    x=np.clip(x,0,1);x=x*x*(3-2*x)*.62+x*.38
    l=(x@np.float32([.114,.587,.299]))[...,None]
    sh=(1-l)**3;hi=l**1.6
    x=x+sh*np.float32([.030,.026,-.012])+hi*np.float32([-.135,-.035,.0])
    return np.clip(x*.95,0,1)*VIG
def bw(f,k=1.0):
    l=(f.astype(np.float32)/255@np.float32([.114,.587,.299]))[...,None];l=np.clip((l/max(float(np.percentile(l,96)),.45)-.10)*1.12,0,1)**.85
    return np.clip(l*np.float32([.66,.80,.80])+(1-l)*np.float32([.05,.045,.02]),0,1)*k
CREAM=np.float32([.86,.94,.955])
def mix(a,b,k):return a*(1-k)+b*k
def title():
    s=3;im=Image.new('RGBA',(W*s,H*s));d=ImageDraw.Draw(im);F=lambda n,z:ImageFont.truetype(r+'/fonts/'+n,z*s)
    cream=(247,240,224,255);yel=(255,205,40,255)
    a=F('anton-latin-400-normal.ttf',74);b=F('playfair-display-latin-800-italic.ttf',78);c=F('playfair-display-latin-400-italic.ttf',58)
    sh=Image.new('RGBA',im.size)
    x0,y1,y2=356*s,300*s,384*s
    it=[(x0,y1,'SNEAKER',a,cream)];x=x0+a.getlength('SNEAKER')+3*s
    for ch in 'FEST':it.append((x,y1,ch,b,yel));x+=b.getlength(ch)+3*s
    it.append((x0,y2,'ISF 2026',a,cream))
    it.append((x0-158*s,336*s,'inside',c,cream))
    ds=ImageDraw.Draw(sh)
    for X,Y,t,f,col in it:ds.text((X+3*s,Y+4*s),t,font=f,fill=(0,0,0,190),anchor='ls')
    im=Image.alpha_composite(im,sh.filter(ImageFilter.GaussianBlur(3*s)));im=Image.alpha_composite(im,sh);d=ImageDraw.Draw(im)
    for X,Y,t,f,col in it:d.text((X,Y),t,font=f,fill=col,anchor='ls')
    return np.asarray(im.resize((W,H),Image.LANCZOS)).astype(np.float32)/255
T=title();TA=T[...,3:];TC=T[...,2::-1]
job=[]
def seq():
    """list of (outframe, fn) grouped into jobs"""
def j_mont(_):
    o={}
    for s,n,c in MONT:
        a=load(r,c,n)
        for k in range(n):
            i=s+k;f=radial(a[k],.10,10,EDGE);e=np.clip((i-1)/17,0,1)**2.2 if i<18 else 1
            o[i]=grade(f)*(.04+.96*e if i>1 else .03)
    return o
def ease(t):t=np.clip(t,0,1);return 1-(1-t)**3
def j_title(_):
    o={};h=load(r,HOLD,47);p=load(r,TITLE,96);q=W//4
    # strip: column, start frame, dir (+1 from bottom, -1 from top), duration
    ST=[(0,49,1,4),(2,57,1,5),(1,68,-1,5),(3,80,-1,6)]
    for i in range(47,93):
        k=i-47;f=grade(radial(h[min(k,46)],.10,10,EDGE*(max(.35,1-k/30))))
        if i>66:f=f*max(.12,1-(i-66)/18)
        b=bw(p[0],.95)
        for col,s,dr,du in ST:
            if i>=s:
                e=ease((i-s+1)/du);off=int(round(H*(1-e)));x=col*q
                if dr>0:f[off:,x:x+q]=b[:H-off,x:x+q]
                else:f[:H-off,x:x+q]=b[off:,x:x+q]
        o[i]=f
    for i in(93,94):o[i]=np.zeros((H,W,3),np.float32)
    for i in range(95,141):
        k=i-95;f=p[k]
        if i<97:g=np.clip(bw(f)*2.1-.12,0,1)*np.float32([.72,.9,.93])
        elif i<99:g=(1-bw(f))*np.float32([.82,.93,.92])
        else:g=grade(f)*.88
        if i>=98:g=mix(g,TC,TA)
        o[i]=g
    return o
def j_shot(x):
    s,e,c=x;a=load(r,c,e-s);o={}
    for k in range(e-s):
        f=grade(a[k]);i=s+k
        if i>=N-14:f=f*max(0,1-(i-(N-14))/11)**1.3
        if i in(283,471):f=mix(f,CREAM,.62)
        if i in(284,472):f=mix(f,CREAM,.85)
        if not any(z[0]<=i<z[2] for z in BLOCKS):o[i]=f
    return o
def j_block(x):
    s,col,end,c=x;n=end-s;a=load(r,c,n);out=[z for z in SHOTS if z[0]<=s<z[1]][0];b=load(r,out[2],out[1]-out[0]);o={}
    U,V=W//4,H//4
    # (reveal offset, cells rect list (x0,y0,x1,y1) in 4x4 grid)
    RV=[(0,[(1,1,3,2),(1,2,3,3)]),(6,[(0,0,2,1),(0,1,1,2)]),(11,[(2,3,4,4),(3,2,4,3)]),(16,[(2,0,4,1),(3,1,4,2),(0,2,1,4),(1,3,2,4)])]
    for i in range(s,end):
        k=i-s;src=a[k]
        if i<col:
            f=grade(b[i-out[0]]);B=bw(src,.93);t=k/(col-s);f=mix(f,mix(f,bw(b[i-out[0]]),.5),t)
            for of,cells in RV:
                if k>=of:
                    q=[.8,.25][k-of] if k-of<2 else 0
                    for x0,y0,x1,y1 in cells:
                        sl=np.s_[y0*V:y1*V,x0*U:x1*U];f[sl]=mix(B[sl],CREAM*.85,q)
        else:
            d=i-col
            if d==0:f=mix(bw(src,.95),CREAM,.6)
            elif d==1:f=mix(grade(radial(src,.45,18)),CREAM,.65)
            else:
                m=max(0,1-(d-2)/7);f=mix(grade(src),grade(radial(src,.42,18)),m)
        o[i]=f
    return o
def j_push(x):
    s,fl,end,cl=x;o={};L=(fl-2-s)/len(cl);A=[load(r,c,16 if k<len(cl)-1 else end-s) for k,c in enumerate(cl)]
    prev=[z for z in SHOTS if z[1]==s][0];pv=load(r,prev[2],prev[1]-prev[0])[-1];G={}
    def fr(c,k):
        k=min(max(k,0),len(A[c])-1)
        if (c,k) not in G:G[c,k]=grade(radial(A[c][k],.10,10,np.maximum(EDGE,.12)))
        return G[c,k]
    for i in range(s,end):
        if i<fl-1:
            ph=(i-s+1)/L;c=min(int(ph),len(cl)-1);u=ph-c;st=s+int(c*L);k=i-st
            u=min(1,u*1.12);y=int(round(H*u))
            up=fr(c,k);lo=grade(radial(pv,.08,8,EDGE)) if c==0 else fr(c-1,k+int(L))
            f=lo.copy()
            if y>0:f[:y]=up[H-y:]
            f=cv2.blur(f,(1,5)) if u<.95 else f
        else:
            k=i-s-int((len(cl)-1)*L);src=A[-1][min(k,len(A[-1])-1)];d=i-(fl-1)
            if d==0:f=mix(grade(src),CREAM,.4)
            elif d==1:f=mix(grade(src),CREAM,.94)
            else:
                m=max(0,1-(d-2)/9)**.8;f=mix(grade(src),grade(radial(src,.6,24)),m)
                if d==2:f=mix(f,CREAM,.35)
        o[i]=f
    return o
def run(j):
    fn,x=j;o=globals()[fn](x);rng=np.random.default_rng(len(o))
    for i,f in o.items():
        f=f+rng.normal(0,.010,(H,W,1)).astype(np.float32)*(f.max()>.02)
        cv2.imwrite(f'{FRD}/{i:04d}.png',np.clip(f*255,0,255).astype(np.uint8),[cv2.IMWRITE_PNG_COMPRESSION,1])
    return sorted(o)
if __name__=='__main__':
    os.makedirs(FRD,exist_ok=True);J=[('j_title',0),('j_mont',0)]+[('j_push',x) for x in PUSH]+[('j_block',x) for x in BLOCKS]+[('j_shot',x) for x in SHOTS]
    if len(sys.argv)>2:
        w=sys.argv[2].split(',');J=[j for j in J if j[0] in w]
    cv2.imwrite(FRD+'/0000.png',np.zeros((H,W,3),np.uint8))
    with ProcessPoolExecutor(4) as e:list(e.map(run,J))
    m=[i for i in range(N) if not os.path.exists(f'{FRD}/{i:04d}.png')];print('missing',m)
