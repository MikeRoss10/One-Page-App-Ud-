import sys,cv2,numpy as np,math
from PIL import Image,ImageDraw,ImageFont,ImageFilter
r=sys.argv[1]+'/dj/';T=r+'tex/';R=np.random.default_rng(7)
def font(n,z):return ImageFont.truetype(r+n+'.ttf',z)
def noise(h,w,s,o=4,seed=0):
    g=np.random.default_rng(seed);z=np.zeros((h,w),np.float32);a=1;t=0
    for k in range(o):
        q=max(2,int(s/2**k));n=g.random((h//q+3,w//q+3)).astype(np.float32)
        z+=a*cv2.resize(n,(w+2*q,h+2*q),interpolation=cv2.INTER_CUBIC)[q:q+h,q:q+w];t+=a;a*=.55
    return np.clip(z/t,0,1)
def save(n,rgb,a=None):
    x=np.clip(rgb,0,255).astype(np.uint8)
    if a is not None:x=np.dstack([x,np.clip(a*255,0,255).astype(np.uint8)])
    Image.fromarray(x).save(T+n+'.png')
def hatch(h,w,p=9,ang=.9,seed=1):
    y,x=np.mgrid[0:h,0:w].astype(np.float32);n=noise(h,w,60,3,seed)
    return .5+.5*np.sin((x*math.cos(ang)+y*math.sin(ang)+n*26)*2*math.pi/p)
def lines(g,s=1.4,k=1.6,t=.012):
    a=cv2.GaussianBlur(g,(0,0),s);b=cv2.GaussianBlur(g,(0,0),s*k);return np.clip(1-(b-a-t*.35)*38,0,1)
def load(n):
    i=cv2.cvtColor(cv2.imread(r+'cut/'+n+'.png',-1),cv2.COLOR_BGRA2RGBA);return i[...,:3].copy(),i[...,3].astype(np.float32)/255
def tone(rgb,a,sm=9):
    b=rgb
    for _ in range(2):b=cv2.bilateralFilter(b,sm,45,9)
    g=cv2.cvtColor(b,cv2.COLOR_RGB2GRAY);m=a>.5
    lo,hi=np.percentile(g[m],[2,97]);g=np.clip((g.astype(np.float32)-lo)/(hi-lo),0,1)
    g8=cv2.createCLAHE(2.6,(6,6)).apply((g*255).astype(np.uint8)).astype(np.float32)/255
    return b,g*.45+g8*.55
def steps(g,ts=((.24,.0,.34),(.46,.34,.70),(.68,.70,1.)),w=.035):
    o=np.zeros_like(g)
    for t,a,b in ts:o+=(b-a)*np.clip((g-t)/w+.5,0,1)
    return o
def splat(h,w,seed,n=26,big=20):
    g=np.random.default_rng(seed);m=np.zeros((h,w),np.uint8)
    for _ in range(n):
        x,y=g.integers(0,w),g.integers(0,h);z=int(g.random()**2.5*big)+2;cv2.circle(m,(x,y),z,255,-1,cv2.LINE_AA)
        for _ in range(7):
            t=g.random()*6.28;d=z*(1+g.random()*2.2);cv2.circle(m,(int(x+d*math.cos(t)),int(y+d*math.sin(t))),max(1,int(z*.22*g.random()+1)),255,-1,cv2.LINE_AA)
    return m.astype(np.float32)/255
def hero(n,out,seed,top,low,split,gam=1.0):
    rgb,a=load(n);h,w=a.shape;b,g=tone(rgb,a,7);hv=cv2.cvtColor(b,cv2.COLOR_RGB2HSV).astype(np.float32);H_,S_,V_=hv[...,0],hv[...,1]/255,hv[...,2]/255
    yy,xx=np.mgrid[0:h,0:w]/np.float32([h,w])[:,None,None];hb=split[2];skin=(V_>hb[4])&(yy<split[1]+.0);g=np.where(sum([0]) or True,np.clip(g,0,1)**gam,g)
    sk=cv2.morphologyEx(skin.astype(np.uint8),cv2.MORPH_OPEN,np.ones((7,7)));sk=cv2.morphologyEx(sk,cv2.MORPH_CLOSE,np.ones((19,19)));sk=cv2.GaussianBlur(sk.astype(np.float32),(0,0),2)
    head=cv2.GaussianBlur(((xx>hb[0])&(xx<hb[1])&(yy>hb[2])&(yy<hb[3])).astype(np.float32),(0,0),4);sk=np.maximum(sk,head)
    # skin keeps a hard black and white print, cloth gets its own exposure so black clothes still read
    cg=b.mean(2).astype(np.float32);m=(a>.6)&(sk<.3);lo,hi=np.percentile(cg[m],[4,97]);cg=np.clip((cg-lo)/(hi-lo),0,1)**.72
    ss=steps(g,((.22,.0,.34),(.42,.34,.72),(.62,.72,1.)));cs=steps(cg,((.20,.10,.36),(.42,.36,.66),(.66,.66,1.)))
    ht=hatch(h,w,7,.75,seed);ss=np.where((g>.18)&(g<.5),ss*(.62+.38*(ht>.42)),ss);cs=np.where((cg>.14)&(cg<.58),cs*(.66+.34*(ht>.42)),cs)
    ln=lines(g,1.5);lw=np.clip((yy-split[1])*30,0,1)[...,None];cl=np.float32(top)*(1-lw)+np.float32(low)*lw
    o=np.float32([13,13,19])+np.float32([233,229,222])*ss[...,None];c=np.float32([10,10,15])+cl*cs[...,None];o=o*sk[...,None]+c*(1-sk[...,None]);o*=(.12+.88*ln)[...,None]
    rim=np.clip(np.clip(a-cv2.GaussianBlur(np.roll(a,-10,1),(0,0),3),0,1)[...,None]*1.3,0,1);r2=np.clip(a-cv2.GaussianBlur(np.roll(a,9,1),(0,0),2),0,1)[...,None]*.9
    o=o*(1-rim)+np.float32([232,26,14])*rim;o=o*(1-r2)+np.float32([255,176,80])*r2
    sp=splat(h,w,seed,16,12)*(sk<.3);o=o*(1-sp[...,None]*.85)+np.float32([214,16,12])*sp[...,None]*.85
    cont=cv2.dilate(a,np.ones((7,7)));save(out,o*a[...,None]+np.float32([6,5,8])*(1-a[...,None]),cont)
hero('flex','hero1',3,(48,132,144),(84,94,118),(0,.335,(.40,.625,0,.145,.36)),gam=.95);hero('shoot','hero2',5,(48,132,144),(120,126,140),(0,.93,(.25,.63,0,.285,.40)),gam=1.55)
def torn(h,w,seed,m=.085):
    y,x=np.mgrid[0:h,0:w].astype(np.float32);n=noise(h,w,150,5,seed);n2=noise(h,w,22,3,seed+9)
    d=np.minimum(np.minimum(x/w,1-x/w)*w/h,np.minimum(y/h,1-y/h));e=d-m*(n*1.75-.25)-.018*n2
    return np.clip(e*h/3,0,1),e
def paper(h,w,seed):
    n=noise(h,w,260,6,seed+2);f=noise(h,w,9,2,seed+3);c=np.float32([226,20,12])*(.50+.62*n)[...,None]+np.float32([30,6,2])*(f-.5)[...,None]
    for k in range(5): # creases
        g=np.random.default_rng(seed*31+k);p=np.array([[g.random()*w,g.random()*h] for _ in range(2)]);y,x=np.mgrid[0:h,0:w].astype(np.float32)
        d=p[1]-p[0];d/=np.linalg.norm(d)+1e-6;q=(x-p[0][0])*d[1]-(y-p[0][1])*d[0]+(n-.5)*70;c*=(1-.30*np.exp(-(q/7)**2)+.14*np.exp(-((q-12)/9)**2))[...,None]
    return c
def poster(name,cut,seed,scale,dy,cap=None,capsz=120,w=1100,h=1300,dx=0):
    a,e=torn(h,w,seed);c=paper(h,w,seed);ink=np.zeros((h,w),np.float32)
    if cut:
        rgb,al=load(cut);k=scale*w/rgb.shape[1];rgb=cv2.resize(rgb,None,fx=k,fy=k,interpolation=cv2.INTER_AREA);al=cv2.resize(al,(rgb.shape[1],rgb.shape[0]))
        _,g=tone(rgb,al,7);s=steps(g,((.20,0,.28),(.40,.28,.66),(.60,.66,1.)));ht=hatch(*g.shape,7,.8,seed);s=np.where((g>.16)&(g<.62),s*(.66+.34*(ht>.4)),s);d=(1-s*lines(g,1.2))*al
        cont=cv2.dilate(al,np.ones((7,7)))-al;d=np.maximum(d,cont);x0=int((w-d.shape[1])/2+dx);y0=int(dy*h)
        ys,xs=max(0,y0),max(0,x0);sub=d[ys-y0:ys-y0+h-ys,xs-x0:xs-x0+w-xs];ink[ys:ys+sub.shape[0],xs:xs+sub.shape[1]]=sub
        lit=np.zeros((h,w),np.float32);q=al[ys-y0:ys-y0+h-ys,xs-x0:xs-x0+w-xs];lit[ys:ys+q.shape[0],xs:xs+q.shape[1]]=q;c=c*(1+.16*lit[...,None])
    if cap:
        im=Image.new('L',(w,h));d=ImageDraw.Draw(im);L=cap.split('\n');y=(.5*h-len(L)*capsz*.58) if not cut else .775*h
        for i,t in enumerate(L):
            f=font('permanent-marker' if cut else 'caveat-brush',capsz);x=(w-f.getlength(t))/2;d.text((x+R.integers(-14,14),y+i*capsz*1.12),t,font=f,fill=255)
        if not cut:
            yb=y+len(L)*capsz*1.12+50;d.line([(w*.33,yb+16),(w*.70,yb-14)],fill=255,width=12);d.line([(w*.42,yb+44),(w*.62,yb+24)],fill=255,width=8)
        t=np.asarray(im).astype(np.float32)/255;t*=np.clip(noise(h,w,7,2,seed+5)*5-1.1,0,1)
        if cut:
            band=cv2.GaussianBlur(cv2.dilate(t,np.ones((70,60))),(0,0),12)[...,None];ink=ink*(1-band[...,0]*.0);c=c*(1-band*.0)
            c=c*(1-ink[...,None]*.96);blk=np.clip(band*1.4,0,1)*.88;c=c*(1-blk);c=c*(1-t[...,None])+np.float32([255,226,190])*t[...,None];ink=np.zeros_like(ink)
        else:ink=np.maximum(ink,t)
    ink=np.maximum(ink,splat(h,w,seed+4,10,17)*.9*(1 if not cut else .0));c=c*(1-ink[...,None]*.96)
    burn=np.clip(1-e/.020,0,1)[...,None];c=c*(1-burn*.88);save(name,c,a)
poster('poster1',None,11,1,0,'NO SCRIPT.\nJUST\nMY LIFE.',192)
poster('poster2','stare',14,1.18,.03,'MARKETER BY DAY',80,dx=-150)
poster('poster3','phones',19,1.02,.02,'CREATOR BY NIGHT',78,dx=-20)
poster('wp1','smirk',23,.98,.08,dx=0);poster('wp2','peace',27,1.0,.04,dx=60);poster('wp3','p_nora',29,1.0,.06,dx=-60)
# ---- buildings
def J(d,pts,f,w=3,a=2.2):
    q=[]
    for (x0,y0),(x1,y1) in zip(pts,pts[1:]):
        n=max(2,int(math.hypot(x1-x0,y1-y0)/38))
        for i in range(n+1):q.append((x0+(x1-x0)*i/n+R.normal(0,a*.5),y0+(y1-y0)*i/n+R.normal(0,a*.5)))
    d.line(q,fill=f,width=w,joint='curve')
def box(d,x0,y0,x1,y1,f,o=(6,6,9),w=4):
    d.rectangle([x0,y0,x1,y1],fill=f);J(d,[(x0,y0),(x1,y0),(x1,y1),(x0,y1),(x0,y0)],o,w)
def facade(name,seed,signs):
    global R;R=np.random.default_rng(seed);W,H=2400,1300;im=Image.new('RGB',(W,H),(33,35,45));d=ImageDraw.Draw(im);glow=Image.new('RGB',(W,H));gd=ImageDraw.Draw(glow)
    fl=[(70,390),(410,730),(750,1290)]
    for x in range(0,W,12):J(d,[(x,60),(x+R.integers(-3,4),H)],(24,25,33),2,3)
    for i,(y0,y1) in enumerate(fl):
        box(d,-10,y0-26,W+10,y0+14,(48,50,62));J(d,[(0,y0-20),(W,y0-20)],(92,96,112),3)
        for x in range(0,W,46):box(d,x,y0+14,x+20,y0+36,(40,42,53),w=2)
        if i<2:
            n=9
            for k in range(n):
                x=k*W/n+44;ww=W/n-88;lit=R.random()<.62;top=y0+74;bot=y1-34
                box(d,x-16,top-22,x+ww+16,bot+14,(42,44,55));d.pieslice([x-16,top-70,x+ww+16,top+38],180,360,fill=(46,48,60),outline=(6,6,9),width=4)
                c=(214,74,20) if lit else (14,13,18);box(d,x,top,x+ww,bot,c)
                if lit:
                    gd.rectangle([x,top,x+ww,bot],fill=(255,70,14));d.rectangle([x+14,top+20,x+ww-14,bot-60],fill=(246,140,44))
                for q in range(1,4):J(d,[(x+ww*q/4,top),(x+ww*q/4,bot)],(9,8,11),5)
                for q in(1,2):J(d,[(x,top+(bot-top)*q/3),(x+ww,top+(bot-top)*q/3)],(9,8,11),5)
                if R.random()<.5:J(d,[(x-10,bot+10),(x+ww*.5,bot+16),(x+ww+12,bot+10)],(224,196,76),5,5)
            for x in range(0,W,22):J(d,[(x,y1-10),(x,y1+18)],(62,65,80),3,1)
        else:
            n=6
            for k in range(n):
                x=k*W/n+26;ww=W/n-52;box(d,x,y0+150,x+ww,H+5,(15,14,19))
                if R.random()<.6:d.rectangle([x+30,y0+200,x+ww-30,H],fill=(70,18,12));gd.rectangle([x+30,y0+200,x+ww-30,H],fill=(160,26,8))
                for q in range(9):J(d,[(x+ww*q/8,y0+150),(x+ww*q/8,H)],(8,7,10),4)
                p=[(x-24,y0+150),(x+ww+24,y0+150),(x+ww-6,y0+66),(x+6,y0+66)];d.polygon(p,fill=(58,60,74) if k%2 else (92,20,18),outline=(6,6,9))
                for q in range(1,8):J(d,[(x+6+(ww-12)*q/8,y0+66),(x-24+(ww+48)*q/8,y0+150)],(20,18,24),5)
                J(d,[(x-24,y0+152),(x+ww*.4,y0+160),(x+ww+24,y0+152)],(222,198,82),6,6)
                if signs:
                    t=signs[k%len(signs)];f=font('anton',76);tw=f.getlength(t);cx=x+ww/2;box(d,cx-tw/2-26,y0-34,cx+tw/2+26,y0+64,(120,14,12));d.text((cx-tw/2,y0-34),t,font=f,fill=(250,214,150));gd.rectangle([cx-tw/2-26,y0-34,cx+tw/2+26,y0+64],fill=(120,14,6))
    a=np.asarray(im).astype(np.float32);h=hatch(H,W,8,1.15,seed);n=noise(H,W,240,5,seed);a*=(.55+.75*n)[...,None];dk=a.max(2)<75;a=np.where((dk&(h<.33))[...,None],a*.6,a)
    g=np.asarray(glow.filter(ImageFilter.GaussianBlur(26))).astype(np.float32);a=a+g*.42
    y=np.mgrid[0:H,0:W][0]/H;a+=np.float32([72,14,5])*np.clip(y-.45,0,1)[...,None]*n[...,None]
    al=np.ones((H,W),np.float32);ed=30+18*noise(1,W,60,3,seed)[0]
    for x in range(W):al[:int(ed[x]),x]=0
    save(name,a,al)
#facade('fac1',21,['REELS','HOOKS','ROI','BRAND','STORY','COFFEE']);facade('fac2',22,['IDEAS','EDIT','MONEY','GROWTH','TRENDS','CLIENTS'])
# ---- street gate
W,H=1800,1200;im=Image.new('RGBA',(W,H));d=ImageDraw.Draw(im)
for x in(60,1560):
    for i,(w,y0,y1,c) in enumerate([(180,960,1200,(40,42,54)),(130,330,960,(52,55,70)),(180,270,330,(74,78,96))]):
        cx=x+90;d.rectangle([cx-w/2,y0,cx+w/2,y1],fill=c,outline=(6,6,9),width=6)
    for q in range(5):J(d,[(x+40+q*25,335),(x+40+q*25,955)],(22,22,30),5)
    d.ellipse([x+42,380,x+138,476],fill=(236,206,140),outline=(6,6,9),width=8);J(d,[(x+90,428),(x+90,392)],(6,6,9),7);J(d,[(x+90,428),(x+118,440)],(6,6,9),7)
    d.polygon([(x-4,270),(x+184,270),(x+90,150)],fill=(140,18,14),outline=(6,6,9))
cx,cy,ra=900,1010,850
def arc(r0,a0=218,a1=322):return [(cx+r0*math.cos(math.radians(a0+(a1-a0)*i/60)),cy+r0*math.sin(math.radians(a0+(a1-a0)*i/60))) for i in range(61)]
d.polygon(arc(850)+arc(700)[::-1],fill=(120,14,12),outline=(6,6,9));J(d,arc(850),(6,6,9),12);J(d,arc(700),(6,6,9),12);J(d,arc(836),(232,90,40),5);J(d,arc(714),(232,90,40),5)
t='WELCOME TO DAY ONE';f=font('anton',104);tot=sum(f.getlength(c)+9 for c in t);ang=270-math.degrees(tot/2/772)
for c in t:
    w=f.getlength(c);am=ang+math.degrees((w/2)/772);g=Image.new('RGBA',(200,200));ImageDraw.Draw(g).text((100,100),c,font=f,fill=(255,196,120),anchor='mm',stroke_width=3,stroke_fill=(30,4,2));g=g.rotate(-(am-270),resample=Image.BICUBIC)
    im.alpha_composite(g,(int(cx+772*math.cos(math.radians(am))-100),int(cy+772*math.sin(math.radians(am))-100)));ang+=math.degrees((w+9)/772)
x=np.asarray(im).astype(np.float32);n=noise(H,W,120,4,4);save('gate',x[...,:3]*(.62+.6*n)[...,None],x[...,3]/255)
# ---- mughal archway
W,H=2200,1300;im=Image.new('RGBA',(W,H));d=ImageDraw.Draw(im);d.rectangle([0,330,W,H],fill=(44,46,58))
for y in range(360,H,52):J(d,[(0,y),(W,y)],(26,27,36),4)
for x in range(0,W,110):J(d,[(x,360),(x,H)],(28,29,38),3)
for x in range(0,W,74):d.polygon([(x+4,330),(x+4,262),(x+37,226),(x+70,262),(x+70,330)],fill=(150,18,14),outline=(6,6,9));d.ellipse([x+25,268,x+49,300],fill=(20,5,5))
d.rectangle([0,322,W,362],fill=(96,14,12),outline=(6,6,9),width=5)
for x in(70,560,1640-0,2130-0):
    X=x-60;d.rectangle([X,150,X+120,330],fill=(58,60,76),outline=(6,6,9),width=5);d.rectangle([X+30,190,X+90,320],fill=(250,150,50),outline=(6,6,9),width=5);d.pieslice([X-22,30,X+142,270],180,360,fill=(150,20,16),outline=(6,6,9),width=6);d.line([(X+60,34),(X+60,0)],fill=(230,180,90),width=7)
    d.rectangle([X+6,362,X+114,H],fill=(56,59,74),outline=(6,6,9),width=6)
    for q in range(4):J(d,[(X+24+q*24,372),(X+24+q*24,H)],(30,31,42),5)
def opening(k):
    q=[];hw=430*k
    for i in range(81):
        u=i/80*2-1;q.append((1100+u*hw,1300-(880*k-(180*k)*abs(u)**1.35*1.6-26*k*abs(math.sin(u*math.pi*3.5)))))
    return [(1100-hw,1310)]+q+[(1100+hw,1310)]
d.polygon(opening(1.16),fill=(70,73,92),outline=(6,6,9));d.polygon(opening(1.09),fill=(34,35,46),outline=(6,6,9));J(d,opening(1.13),(214,70,30),6)
m=Image.new('L',(W,H),255);ImageDraw.Draw(m).polygon(opening(1),fill=0);J(d,opening(1.005),(6,6,9),12)
x=np.asarray(im).astype(np.float32);n=noise(H,W,200,5,8);h=hatch(H,W,8,.9,8);c=x[...,:3]*(.5+.85*n)[...,None];c=np.where(((c.max(2)<70)&(h<.3))[...,None],c*.6,c);y=np.mgrid[0:H,0:W][0]/H;c+=np.float32([80,16,5])*np.clip(y-.4,0,1)[...,None]
save('arch',c,x[...,3]/255*np.asarray(m)/255.)
# ---- floors
def planks(name,w,h,pw,base,red,seed,vert=True):
    global R;R=np.random.default_rng(seed);im=Image.new('RGB',(w,h),base);d=ImageDraw.Draw(im)
    for x in range(0,w,pw):
        s=R.uniform(.78,1.2);d.rectangle([x,0,x+pw,h],fill=tuple(int(b*s) for b in base))
        for _ in range(4):
            q=x+R.uniform(.15,.85)*pw;J(d,[(q,0),(q+R.uniform(-8,8),h)],tuple(int(b*.62) for b in base),3,6)
        J(d,[(x,0),(x,h)],(7,5,6),7,3)
        for y in np.cumsum(R.uniform(300,800,12)):J(d,[(x,y),(x+pw,y)],(7,5,6),6)
    a=np.asarray(im).astype(np.float32)*(.45+1.0*noise(h,w,300,5,seed))[...,None]
    if red:a=a*(1-.8*np.clip(noise(h,w,420,4,seed+3)*2.6-1.35,0,1)[...,None]*red)+np.float32([176,10,8])*np.clip(noise(h,w,420,4,seed+3)*2.6-1.35,0,1)[...,None]*red*.8;s=splat(h,w,seed,60,15)[...,None]*red;a=a*(1-s)+np.float32([200,14,10])*s
    save(name,a)
planks('floor',2048,2048,128,(80,66,60),.16,31);planks('deck',1400,1400,100,(38,42,50),.18,33)
planks('table',1800,900,1800//1,(92,26,34),.35,35)
im=Image.open(T+'table.png');d=ImageDraw.Draw(im);R=np.random.default_rng(4)
for y in range(0,900,112):J(d,[(0,y),(1800,y+R.uniform(-6,6))],(8,4,7),8,5)
for _ in range(16):
    x,y=R.uniform(0,1700),R.uniform(20,880);J(d,[(x,y),(x+R.uniform(80,420),y+R.uniform(-8,8))],(14,6,10),4,5)
a=np.asarray(im).astype(np.float32);k=np.clip(noise(900,1800,300,4,9)*2-.7,0,1)[...,None];a=a*(1-k*.6)+np.float32([26,32,66])*k*.6;save('table',a*1.25)
c=noise(1024,1024,46,3,41);c2=noise(1024,1024,300,3,42);save('dirt',np.float32([58,40,44])*((c>.5)*.42+.42+c*.4)[...,None]*(.4+.9*c2)[...,None])
# ---- notebook, pen, phone-free desk props
W,H=1300,860;im=Image.new('RGBA',(W,H));d=ImageDraw.Draw(im)
d.polygon([(30,70),(1270,50),(1290,800),(20,820)],fill=(120,82,28),outline=(6,6,9))
for s,(x0,x1) in enumerate([(55,645),(655,1245)]):
    d.polygon([(x0,60+20*(s==0)),(x1,60+20*(s==1)),(x1,785),(x0,785)],fill=(240,200,132),outline=(6,6,9))
    for y in range(190,770,74):J(d,[(x0+26,y),(x1-26,y)],(176,128,66),3)
J(d,[(650,70),(650,790)],(40,20,8),10)
mk=font('permanent-marker',56);d.text((95,112),'old me',font=font('caveat-brush',58),fill=(40,22,14));d.text((1010,112),'now',font=font('caveat-brush',58),fill=(40,22,14))
for i,t in enumerate(['overthinking','waiting','what will','people say?']):
    f=font('caveat-brush',72);y=212+i*140;d.text((105,y),t,font=f,fill=(52,30,20));J(d,[(92,y+48),(110+f.getlength(t),y+40)],(150,10,8),9,6)
for i,t in enumerate(['JUST','POST IT.']):
    f=font('permanent-marker',136);d.text((950-f.getlength(t)/2,232+i*205),t,font=f,fill=(16,10,10))
J(d,[(770,690),(1130,668)],(190,14,10),15,7);J(d,[(840,724),(1080,708)],(190,14,10),9,7)
x=np.asarray(im).astype(np.float32);save('book',x[...,:3]*(.80+.3*noise(H,W,160,5,6))[...,None],x[...,3]/255)
im=Image.new('RGBA',(700,130));d=ImageDraw.Draw(im);d.rounded_rectangle([90,30,470,100],20,fill=(224,96,28),outline=(6,6,9),width=8);d.rounded_rectangle([430,24,680,106],20,fill=(26,24,30),outline=(6,6,9),width=8);d.polygon([(96,34),(96,96),(10,65)],fill=(236,206,150),outline=(6,6,9));d.line([(120,46),(420,46)],fill=(255,170,90),width=8);im.save(T+'pen.png')
# ---- chair back, flying play-button dart
im=Image.new('RGBA',(1000,1200));d=ImageDraw.Draw(im);d.rounded_rectangle([90,60,910,1300],170,fill=(150,14,14),outline=(6,6,9),width=16);d.rounded_rectangle([170,150,830,1300],120,fill=(190,18,16),outline=(20,4,4),width=10)
for y in range(280,1200,190):
    for x in range(270,800,155):d.ellipse([x-15,y-15,x+15,y+15],fill=(60,4,6));J(d,[(x,y),(x+78,y+95),(x+155,y)],(96,8,10),6)
x=np.asarray(im).astype(np.float32);save('chair',x[...,:3]*(.5+.8*noise(1200,1000,200,4,5))[...,None],x[...,3]/255)
W,H=1500,520;im=Image.new('RGBA',(W,H));d=ImageDraw.Draw(im)
for k in range(15):
    y=60+k*28;L=R.uniform(150,560);d.polygon([(L,y),(980,240+(y-256)*.35),(980,250+(y-256)*.35)],fill=(255,250,236,235))
d.rounded_rectangle([900,70,1440,450],110,fill=(8,7,9));d.rounded_rectangle([922,92,1418,428],92,fill=(250,190,24));d.rounded_rectangle([922,92,1418,200],80,fill=(255,226,96));d.rounded_rectangle([950,130,1390,420],76,fill=(246,176,14));d.polygon([(1095,160),(1095,362),(1275,261)],fill=(12,9,10));im.save(T+'dart.png')
# ---- wrecking ball: a burning play button on a chain
im=Image.new('RGBA',(700,1500));d=ImageDraw.Draw(im)
for k in range(22):
    y=k*48;d.ellipse([326 if k%2 else 336,y,374 if k%2 else 364,y+62],outline=(120,112,110),width=10)
d.ellipse([110,960,590,1440],fill=(6,6,9));d.ellipse([130,980,570,1420],fill=(176,20,14));d.ellipse([170,1000,470,1240],fill=(226,48,24));d.polygon([(280,1090),(280,1310),(470,1200)],fill=(255,232,190),outline=(6,6,9));im.save(T+'ball.png')
# ---- floor title
W,H=2000,1100;im=Image.new('L',(W,H));d=ImageDraw.Draw(im);f=font('anton',640);t='MY LIFE';w=f.getlength(t);d.text(((W-w)/2,110),t,font=f,fill=255);al=np.asarray(im).astype(np.float32)/255
cut=np.clip(noise(H,W,16,3,61)*9-1.5,0,1);al=al*cut;c=np.ones((H,W,3),np.float32)*np.float32([222,14,12])*(.75+.45*noise(H,W,90,3,62))[...,None]
im2=Image.new('L',(W,H));d2=ImageDraw.Draw(im2);f=font('cinzel-decorative',178);t='The Main Character';w=f.getlength(t);f=font('cinzel-decorative',int(178*1560/w)) if w>1560 else f;w=f.getlength(t);d2.text(((W-w)/2,455),t,font=f,fill=255,stroke_width=5);m=np.asarray(im2).astype(np.float32)/255
shd=np.clip(cv2.GaussianBlur(cv2.dilate(al,np.ones((25,25))),(0,0),9),0,1);c=c*1.12*al[...,None]+np.float32([12,5,6])*(1-al[...,None]);al=np.maximum(al,shd*.86)
o=cv2.GaussianBlur(cv2.dilate(m,np.ones((21,21))),(0,0),2);y=np.mgrid[0:H,0:W][0];met=np.clip((.70+.36*np.cos((y-505)/190*math.pi*2.0))*(.75+.5*noise(H,W,30,4,63)),.34,1.1)[...,None]*np.float32([248,242,238])
c=c*(1-o[...,None])+np.float32([10,4,5])*o[...,None];c=c*(1-m[...,None])+met*m[...,None];al=np.maximum(al,o)
s_=splat(H,W,64,34,16);s_[180:900,200:1800]=0;c=c*(1-s_[...,None])+np.float32([206,12,10])*s_[...,None];save('title',c,np.maximum(al,s_*.9))
# ---- fires: looping cel-shaded frames in an atlas (8 frames)
def fire(name,kind,seed,w=720,h=960,N=8):
    y,x=np.mgrid[0:h,0:w].astype(np.float32);u=(x/w-.5)*2;v=1-y/h;fr=[]
    def tall(z,k,st):return cv2.resize(noise(int(h*3/st),w,z,3,seed+k),(w,h*3),interpolation=cv2.INTER_CUBIC)
    big=[tall(150,0,2.2),tall(58,1,2.6),tall(24,2,2.8),noise(h*3,w,13,2,seed+3)]
    spark=noise(h,w,34,2,seed+60)
    for k in range(N):
        q=k/N
        def samp(b,sp):
            t=h*2*sp;return np.roll(b,int(-t*q),0)[:h]*(1-q)+np.roll(b,int(-t*q+t),0)[:h]*q
        f=[(samp(b,sp)-.5) for b,sp in zip(big,(.25,.4,.5,.6))]
        ux=(x+f[0]*90+f[1]*46).clip(0,w-1);U=(ux/w-.5)*2;n=f[0]*1.7+f[1]*1.35+f[2]*.55+f[3]*.12
        if kind=='col':
            wd=.66*(1-v)**.6+.12;z=1.12-np.abs(U+.20*np.sin(v*5+q*6.28)*v)/wd*1.02-v*.42+n*.62
            strand=np.sin(U*24+f[0]*16+v*3);z+=strand*.085*(1-v*.4);z*=np.clip(v*16,0,1)*np.clip((1.02-v)*4,0,1)
        else:
            ang=np.arctan2(v+.03,U);rad=np.sqrt(U**2+(v*1.08)**2);sp=np.cos(ang*15+f[0]*11)*.17+np.cos(ang*29+f[1]*9)*.10
            z=1.10-rad*1.28+sp*np.clip(rad*2.2,0,1)+n*.5;z+=np.sin(ang*46+f[1]*14)*.06;z*=np.clip((1.0-np.abs(U))*9,0,1)*np.clip((1.02-v)*6,0,1)
        z=np.clip(z,0,None);c=np.zeros((h,w,3),np.float32);al=np.clip((z-.15)*30,0,1)
        L=((.15,(34,15,12)),(.24,(78,34,16)),(.35,(136,66,20)),(.48,(190,106,34)),(.64,(228,164,70)),(.84,(246,218,150)),(1.05,(252,242,208)))
        for t,col in L:
            m=np.clip((z-t)*34,0,1)[...,None];c=c*(1-m)+np.float32(col)*m
        g=np.abs(cv2.Sobel(z,cv2.CV_32F,1,0,ksize=3))+np.abs(cv2.Sobel(z,cv2.CV_32F,0,1,ksize=3))+1e-3
        for t,_ in L[1:]:c*=(1-.62*np.exp(-((z-t)/(g*.085+.0012))**2))[...,None]
        hole=np.clip((spark+f[2]*.5-.70)*30,0,1)*(z>.3)*(z<1.0);c*=(1-hole*.92)[...,None]
        fr.append(np.dstack([c,al*255]))
    at=np.vstack([np.hstack(fr[:4]),np.hstack(fr[4:])]);save(name,at[...,:3],at[...,3]/255)
fire('fire_col','col',71);fire('fire_burst','burst',72)
g=np.exp(-((np.mgrid[0:256,0:256][0]-128)**2+(np.mgrid[0:256,0:256][1]-128)**2)/2/46**2);save('glow',np.ones((256,256,3))*255,g*(g>.02))
s=splat(1024,1024,81,46,60);rr=np.hypot(*(np.mgrid[0:1024,0:1024]-512))/512;s=np.maximum(s,np.clip((.62+.35*noise(1024,1024,70,4,82)-rr)*9-1,0,1))*(rr<.97);pn=noise(1024,1024,120,5,83);save('paint',np.float32([176,8,8])*(.35+.95*pn)[...,None],s*np.clip(.25+1.25*noise(1024,1024,90,5,84)-.12*rr,0,.88))

# ---- low wall in front of the second hero
W,H=2000,760;im=Image.new('RGBA',(W,H));d=ImageDraw.Draw(im);R=np.random.default_rng(12);d.rectangle([0,150,W,H],fill=(50,52,66))
for k,y in enumerate(range(170,H,98)):
    J(d,[(0,y),(W,y)],(20,20,28),6)
    for x in range((k%2)*110,W,220):J(d,[(x,y),(x,y+98)],(20,20,28),6)
for x in range(0,W,125):d.polygon([(x+5,150),(x+5,64),(x+62,8),(x+120,64),(x+120,150)],fill=(158,18,14),outline=(6,6,9));d.ellipse([x+44,72,x+82,122],fill=(20,5,5))
d.rectangle([0,140,W,182],fill=(100,14,12),outline=(6,6,9),width=6)
x=np.asarray(im).astype(np.float32);c=x[...,:3]*(.5+.85*noise(H,W,170,5,91))[...,None];im2=Image.new('L',(W,H));d2=ImageDraw.Draw(im2);f=font('permanent-marker',330);d2.text(((W-f.getlength('DAY 01'))/2,232),'DAY 01',font=f,fill=255)
for q in(560,980,1300):d2.line([(q,540),(q+4,600+q%90)],fill=255,width=11)
m=np.asarray(im2).astype(np.float32)/255*np.clip(noise(H,W,14,3,92)*7-1.4,0,1);c=c*(1-m[...,None])+np.float32([226,24,16])*m[...,None];save('wall',c,x[...,3]/255)

# ================= textures for the solid 3D world
def tile(h,w,z,o,seed):
    a=noise(h*2,w*2,z,o,seed);y=np.linspace(0,1,h)[:,None];x=np.linspace(0,1,w)[None];y=y*y*(3-2*y);x=x*x*(3-2*x)
    return (a[:h,:w]*x+a[:h,w:]*(1-x))*y+(a[h:,:w]*x+a[h:,w:]*(1-x))*(1-y)
n1,n2,n3=tile(1024,1024,220,5,101),tile(1024,1024,40,4,102),tile(1024,1024,9,2,103)
st=.42+.62*n1+.34*(n2-.5)+.16*(n3-.5);im=Image.new('L',(1024,1024));d=ImageDraw.Draw(im);R=np.random.default_rng(104)
for _ in range(46):
    x,y=R.uniform(0,1024,2);p=[(x,y)];a=R.uniform(0,6.28)
    for k in range(R.integers(4,11)):a+=R.normal(0,.55);x+=math.cos(a)*22;y+=math.sin(a)*22;p.append((x,y))
    d.line(p,fill=255,width=int(R.integers(2,5)))
ck=np.asarray(im).astype(np.float32)/255;st=st*(1-.75*ck);save('stone',np.repeat(np.clip(st,0,1.2)[...,None]*210,3,2))
A=Image.new('RGB',(1536,512))
for k in range(4):
    im=Image.new('RGB',(384,512),(12,11,16));d=ImageDraw.Draw(im)
    if k<2:
        c=(255,150,46) if k==0 else (214,62,20);d.rectangle([0,0,384,512],fill=c);d.ellipse([60,60,330,420],fill=tuple(min(255,int(v*1.25)) for v in c))
        if k==1:d.rectangle([0,250,384,512],fill=(120,26,14));d.ellipse([140,150,240,260],fill=(40,10,10));d.rectangle([120,250,262,512],fill=(40,10,10))
    if k==3:
        d.rectangle([0,0,384,512],fill=(92,22,16))
        for y in range(0,512,26):J(d,[(0,y),(384,y)],(38,9,9),7)
    if k<3:
        for x in(96,192,288):J(d,[(x,0),(x,512)],(10,7,9),13)
        for y in(128,256,384):J(d,[(0,y),(384,y)],(10,7,9),13)
    d.rectangle([0,0,383,511],outline=(8,6,8),width=20);A.paste(im,(k*384,0))
a=np.asarray(A).astype(np.float32)*(.72+.5*noise(512,1536,40,3,105))[...,None];save('win',a)
S=['MUSIC','GYM','CHAI','REELS','CAMERA','FINANCE','SNEAKERS','STUDIO','NO SLEEP','STORIES','BRANDS','GOOD VIBES'];im=Image.new('RGB',(1536,1536),(120,14,12));d=ImageDraw.Draw(im)
for k,t in enumerate(S):
    x,y=(k%2)*768,(k//2)*256;d.rectangle([x+4,y+4,x+764,y+252],fill=[(140,16,14),(34,36,48),(150,92,20)][k%3],outline=(8,6,8),width=16);z=170
    while font('anton',z).getlength(t)>670:z-=6
    d.text((x+384,y+124),t,font=font('anton',z),fill=(255,218,150),anchor='mm',stroke_width=4,stroke_fill=(20,6,6))
save('signs',np.asarray(im).astype(np.float32)*(.7+.5*noise(1536,1536,60,4,106))[...,None])
im=Image.new('RGB',(2400,320),(150,16,13));d=ImageDraw.Draw(im);J(d,[(0,20),(2400,20)],(242,120,50),10);J(d,[(0,300),(2400,300)],(242,120,50),10);t='WELCOME TO MY WORLD';f=font('anton',152);w=sum(f.getlength(c)+4 for c in t);x=(2400-w)/2
for c in t:d.text((x,160),c,font=f,fill=(255,206,130),anchor='lm',stroke_width=5,stroke_fill=(30,4,2));x+=f.getlength(c)+4
save('banner',np.asarray(im).astype(np.float32)*(.68+.55*noise(320,2400,70,4,107))[...,None])
W,H=2000,560;im=Image.new('L',(W,H));d=ImageDraw.Draw(im)
f=font('permanent-marker',300);d.text(((W-f.getlength('MY RULES.'))/2,235),'MY RULES.',font=f,fill=255);f=font('permanent-marker',190);d.text(((W-f.getlength('MY LIFE.'))/2,20),'MY LIFE.',font=f,fill=255)
for q in(420,900,1320,1560):d.line([(q,500),(q+3,520+q%40)],fill=255,width=11)
m=np.asarray(im).astype(np.float32)/255*np.clip(noise(H,W,14,3,92)*8-1.4,0,1);save('wallt',np.ones((H,W,3))*np.float32([236,26,16]),m)
def smoke(name,seed):
    h=w=900;y,x=np.mgrid[0:h,0:w].astype(np.float32);u=(x/w-.5)*2;v=(y/h-.5)*2;n=noise(h,w,240,4,seed);n2=noise(h,w,90,4,seed+1);z=1.02-np.hypot(u,v)*1.15+(n-.5)*1.5+(n2-.5)*.7;z=np.clip(z*np.clip((1-np.abs(u))*6,0,1)*np.clip((1-np.abs(v))*6,0,1),0,None);c=np.zeros((h,w,3),np.float32)
    L=((.22,(30,18,22)),(.38,(46,27,30)),(.56,(66,38,36)),(.78,(88,50,42)))
    for t,col in L:q=np.clip((z-t)*40,0,1)[...,None];c=c*(1-q)+np.float32(col)*q
    g=np.abs(cv2.Sobel(z,cv2.CV_32F,1,0,ksize=3))+np.abs(cv2.Sobel(z,cv2.CV_32F,0,1,ksize=3))+1e-3
    for t,_ in L:c*=(1-.7*np.exp(-((z-t)/(g*.22+.002))**2))[...,None]
    save(name,c,np.clip((z-.2)*40,0,1))
smoke('smoke1',121);smoke('smoke2',131)
