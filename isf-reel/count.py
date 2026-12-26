import sys;sys.path.insert(0,sys.argv[1]+'/py')
from edl import *
f=[0]*823
for s,n,c in MONT:
    for i in range(s,s+n):f[i]=c.get('me',0)
if HOLD.get('me'):
    for i in range(47,72):f[i]=1   # strips cover the face after this
for s,e,c in SHOTS:
    for i in range(s,e):f[i]=c.get('me',0)
for s,c0,e,c in BLOCKS:
    for i in range(c0 if not c.get('me') else s,e):f[i]=c.get('me',0)
for s,fl,e,L in PUSH:
    q=(fl-2-s)/len(L)
    for i in range(s,e):f[i]=L[min(int((i-s)/q),len(L)-1)].get('me',0)
runs=sum(1 for i in range(1,823) if f[i] and not f[i-1])
print(VAR,'on screen %.1fs of 27.4 = %d%%'%(sum(f)/30,100*sum(f)/823),'appearances',runs,'after title',sum(1 for i in range(141,823) if f[i] and not f[i-1]))
