"""Two cuts of the same edit. VAR=A: about half the creator, VAR=B: mostly other people.
name: v(file, start, cx, cy, w) as fractions of the displayed frame; me=1 marks shots the creator is in."""
import os
VAR=os.environ.get('VAR','A');A_=VAR=='A'
D='drive/';G='gpd/';A='20261219_';B='20261220_'
def v(f,t,cx,cy,w,**k):return dict(f=f,t=t,cx=cx,cy=cy,w=w,**k)
P=lambda n,cx,cy,w,**k:v('st/'+n+'.jpg',0,cx,cy,w,**k)
d=lambda n,t,cx,cy,w,**k:v(D+n+'.mp4',t,cx,cy,w,**k)
g=lambda n,t,cx,cy,w,**k:v(G+n+'.mp4',t,cx,cy,w,**k)
# shots without the creator
women=g('G00',4.0,.6,.38,.8);dancer=g('G19',3.0,.74,.475,.52);booth=g('G08',1.5,.6,.5,.8);laugh=g('G12',11.05,.80,.425,.40)
crowdL=lambda t:g('G10',t,.3,.6,.55);table=lambda t:g('G20',t,.27,.41,.54);makeup=d(A+'175038',8.5,.5,.45,1);mirror=d(A+'175038',1.0,.55,.42,.8)
friend=lambda t:d(A+'173748',t,.5,.36,1,rot=1);guard=d(A+'161404',9.6,.5,.45,1,rot=1);girl=d(B+'154548',8.4,.5,.5,1)
selfie=P(B+'152842',.76,.5,.48);glam=P(A+'175653',.74,.40,.52);pal=P(B+'173420',.19,.62,.37);mic=g('G12',13.6,.4,.5,.8);snap=P(B+'152804',.40,.575,.46)
band=P('IMG-20261220-WA0002',.5,.5,1);bus=P(B+'154449',.5,.45,1);stage=d(B+'154654',.4,.5,.5,1);beams=P(A+'202831',.5,.5,1)
smoke=P(B+'194057',.5,.6,1);pink=P(B+'194106',.5,.6,1)
night=lambda t:d(A+'203008',t,.5,.5,1);show=lambda t:d(B+'184557',t,.5,.6,.85);perf=lambda t,cx,cy,w:d(B+'193947',t,cx,cy,w);blue=lambda t:d(A+'202619',t,.5,.5,1)
hands=lambda t:d(A+'203008',t,.5,.55,1)
# shots with the creator
popup=d(B+'140956',15.45,.5,.5,1,me=1);peace=P(B+'213502',.5,.49,1,me=1);ending=d(A+'203008',59.95,.55,.5,.95,me=1);hype=g('G10',1.35,.55,.55,.9,me=1)
instax=d(A+'130406',4.9,.5,.49,1,me=1)
FR=[(1,2),(3,2),(5,3),(8,2),(10,3),(13,2),(15,3),(18,2),(20,3),(23,2),(25,3),(28,2),(30,3),(33,2),(35,2),(37,3),(40,2),(42,3),(45,2)]
MA=[hands(29.9),perf(10,.5,.55,.9),blue(8),P(A+'165525',.5,.55,.8,me=1),laugh,dancer,g('G10',2.0,.5,.5,1,me=1),mirror,g('G20',7.6,.5,.4,1,me=1),women,
 d(B+'140956',15.9,.45,.45,.9,me=1),pal,g('G03',23.6,.5,.45,1,me=1),show(14),booth,P(B+'173335',.45,.48,1,me=1),girl,stage,d(A+'202833',1,.5,.5,1)]
MB=[hands(29.9),perf(10,.5,.55,.9),blue(8),bus,laugh,dancer,g('G10',2.0,.5,.5,1,me=1),mirror,glam,women,snap,pal,guard,show(14),booth,P(B+'173335',.45,.48,1,me=1),girl,stage,d(A+'202833',1,.5,.5,1)]
MONT=[(s,n,c) for (s,n),c in zip(FR,MA if A_ else MB)]
HOLD=g('G18',.7,.5,.42,1,me=1) if A_ else friend(53.4)
TITLE=d(A+'202833',4.0,.5,.5,1)
pick=lambda a,b:a if A_ else b
SHOTS=[(141,156,pick(g('G16',1.5,.5,.842,1,me=1),band)),(156,177,women),
(177,211,pick(g('G20',6.7,.55,.405,1,me=1),table(4.0))),(224,236,dancer),(236,247,pick(instax,mirror)),(247,253,guard),
(253,259,booth),(259,271,pick(g('G03',9.2,.5,.22,1,me=1),selfie)),(271,285,laugh),
(344,365,popup),(365,399,d(B+'154654',1.75,.5,.5,1)),
(412,424,perf(36,.72,.42,.62)),(424,435,d(B+'184557',24,.55,.55,.7)),(435,441,night(5.9)),(441,447,beams),(447,459,perf(9.6,.5,.6,.8)),(459,473,d(B+'184557',28,.5,.5,1)),
(541,564,night(52)),(564,588,pick(crowdL(3.3),show(4))),(588,611,makeup),
(611,635,pick(d(A+'164435',33.6,.5,.465,1,me=1),perf(22,.62,.55,.75))),(635,657,pick(table(4.0),g('G20',10.75,.21,.475,.42))),
(657,681,pick(g('G03',21.2,.5,.42,1,me=1),pink)),(681,704,girl),(704,728,show(16)),(728,750,night(42)),
(750,776,pick(selfie,blue(8.6))),(776,798,perf(33.8,.65,.55,.7)),(798,823,ending)]
BLOCKS=[(189,211,224,hype),(377,399,412,hands(29.3))]
PUSH=[(285,328,344,pick([glam,g('G21',2.5,.5,.42,1,me=1),mic,P(A+'165525',.5,.53,.75,me=1),pal,snap,band,g('G16',32.6,.5,.45,1,me=1)],
  [glam,bus,pal,table(4.3),P(A+'113514',.5,.6,1),snap,stage,crowdL(3.3)])),
(473,516,541,[smoke,night(36),pick(friend(53.8),d(B+'141344',4,.5,.45,1)),mirror,blue(3),show(20),perf(38,.6,.42,.7),peace])]
