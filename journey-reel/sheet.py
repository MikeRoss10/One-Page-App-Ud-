import sys,glob
from PIL import Image,ImageDraw
L=sorted(glob.glob(sys.argv[1]+'/*.jpg'));c=int(sys.argv[3]) if len(sys.argv)>3 else 12;w=165 if c==12 else 1980//c;h=w*16//9;S=Image.new('RGB',(c*w,((len(L)+c-1)//c)*h))
for n,p in enumerate(L):
    i=Image.open(p).resize((w-2,h-2));ImageDraw.Draw(i).text((3,2),p[-8:-4],fill='yellow',font_size=14);S.paste(i,(n%c*w,n//c*h))
S.save(sys.argv[2])
