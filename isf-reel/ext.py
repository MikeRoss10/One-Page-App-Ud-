import sys,numpy as np,librosa,soundfile as sf
d=sys.argv[1];y,sr=sf.read(d+'/ref/st.wav');m=y.mean(1)
def refine(o,i,w=.35,s=.06):
    a=m[int((o-w)*sr):int((o+w)*sr)];best=(-9,0)
    for k in range(-int(s*sr),int(s*sr)):
        j=int((i-w)*sr)+k;b=m[j:j+len(a)];c=np.dot(a,b)/np.sqrt((a@a)*(b@b)+1e-9)
        if c>best[0]:best=(c,i+k/sr)
    return best
def join(A,B,o,i,x=.03):
    n=int(x*sr);t=np.linspace(0,np.pi/2,n)[:,None];oo=int(o*sr);ii=int(i*sr)
    return np.vstack([A[:oo-n],A[oo-n:oo]*np.cos(t)+B[ii-n:ii]*np.sin(t),B[ii:]])
c1,i1=refine(11.34,5.10);c2,i2=refine(14.55,11.43);print(c1,i1,c2,i2)
second=join(y,y,14.55,i2)          # tail with 8-beat repeat
out=join(y,second,11.34,i1);print(len(out)/sr,'splices at',11.34,11.34+14.55-i1)
sf.write(d+'/out/bgm.wav',out,sr)
o=librosa.onset.onset_strength(y=librosa.resample(out.mean(1),orig_sr=sr,target_sr=22050),sr=22050)
t,b=librosa.beat.beat_track(onset_envelope=o,sr=22050,units='time');print(t,'beat gaps',np.round(np.diff(b),2),'last',b[-1])
for s in(11.34,11.34+14.55-i1):
    k=int(s*sr);print('step at splice',np.abs(np.diff(out[k-2000:k+200],axis=0)).max(),'vs typical max',np.abs(np.diff(out[k-20000:k-4000],axis=0)).max())
