import sys,os,subprocess,numpy as np,hashlib,json,cv2
W,H=1080,608
PQ='zscale=t=linear:npl=203,format=gbrpf32le,zscale=p=bt709,tonemap=mobius:desat=0,zscale=t=bt709:m=bt709:r=tv,format=yuv420p'
info={}
def probe(p):
    if p not in info:
        j=json.loads(subprocess.run(['ffprobe','-v','error','-select_streams','v:0','-show_streams','-of','json',p],capture_output=True,text=True).stdout)['streams'][0]
        r=[abs(s.get('rotation',0)) for s in j.get('side_data_list',[]) if 'rotation' in s];w,h=j['width'],j['height']
        if r and r[0]%180==90:w,h=h,w
        info[p]=(w,h,j.get('color_transfer')=='smpte2084')
    return info[p]
def rect(w,h,c):
    cw=w*c['w'];ch=cw*H/W
    if ch>h:ch=h;cw=ch*W/H
    x=min(max(c['cx']*w-cw/2,0),w-cw);y=min(max(c['cy']*h-ch/2,0),h-ch)
    return x,y,cw,ch
def load(root,c,n):
    p=root+'/'+c['f']
    if p.endswith('.jpg'):
        i=cv2.imread(p);h,w=i.shape[:2];x,y,cw,ch=rect(w,h,c);o=[]
        for k in range(n):
            z=1-.0022*k;a,b=cw*z,ch*z;x0,y0=x+(cw-a)/2,y+(ch-b)/2
            M=np.float32([[W/a,0,-x0*W/a],[0,H/b,-y0*H/b]])
            s=i if W/a>.7 else i
            o.append(cv2.warpAffine(s,M,(W,H),flags=cv2.INTER_AREA if a<=W else cv2.INTER_LINEAR))
        return np.stack(o)
    key=hashlib.md5(json.dumps([{k:z for k,z in c.items() if k!='me'},n],sort_keys=True).encode()).hexdigest()[:14];q=f'{root}/seg/{key}.npy'
    if os.path.exists(q):return np.load(q)
    w,h,pq=probe(p);vf=[]
    if c.get('rot'):vf.append('transpose=%d'%c['rot']);w,h=h,w
    x,y,cw,ch=rect(w,h,c);e=lambda a:int(a)//2*2
    vf+=[f'crop={e(cw)}:{e(ch)}:{e(x)}:{e(y)}',f'scale={W}:{H}:flags=lanczos']
    if pq:vf.append(PQ)
    vf.append('fps=30')
    r=subprocess.run(['ffmpeg','-v','error','-ss',str(c['t']),'-i',p,'-t',str(n/30+.3),'-vf',','.join(vf),'-frames:v',str(n),'-f','rawvideo','-pix_fmt','bgr24','-'],capture_output=True)
    a=np.frombuffer(r.stdout,np.uint8).reshape(-1,H,W,3)
    if len(a)==0:raise SystemExit('no frames '+str(c)+r.stderr.decode()[-300:])
    if len(a)<n:print('short',c,len(a),n);a=np.concatenate([a,np.repeat(a[-1:],n-len(a),0)])
    np.save(q,a);return a
