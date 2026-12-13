# 010/07 attributs-animaux : case inférieure gauche (antenne d insecte) redessinée par code le 13 déc. 2026,
# sans image importée, pour remplacer le détail tiré de ant.png (origine inconnue). Usage : python3 <script> <image> <sortie.png>
import sys, math, random
from PIL import Image, ImageDraw, ImageFilter, ImageChops
random.seed(7)
src, out = sys.argv[1], sys.argv[2]
S=3; X0,Y0,X1,Y1=0,336,514,667; W,H=(X1-X0)*S,(Y1-Y0)*S
def radial(w,h,inner,outer,hl=(0.35,0.3)):
    """ellipse w×h, dégradé radial décalé vers le reflet, retourne RGBA"""
    im=Image.new('RGBA',(w,h),(0,0,0,0)); px=im.load()
    cx,cy=w*hl[0],h*hl[1]
    for y in range(h):
        for x in range(w):
            nx,ny=(x-w/2)/(w/2),(y-h/2)/(h/2)
            if nx*nx+ny*ny<=1:
                r=min(1,math.hypot((x-cx)/w,(y-cy)/h)*1.6)
                edge=max(0,(nx*nx+ny*ny)-0.75)*2.5
                col=[int(inner[j]+(outer[j]-inner[j])*r) for j in range(3)]
                col=[max(0,int(v*(1-0.45*edge))) for v in col]
                px[x,y]=(*col,255)
    return im
def noise(im,amp):
    n=Image.effect_noise(im.size,amp).convert('L').filter(ImageFilter.GaussianBlur(0.6))
    rgb=im.convert('RGB'); a=im.getchannel('A') if im.mode=='RGBA' else None
    out=ImageChops.add(rgb,Image.merge('RGB',[n]*3),scale=1.0,offset=-128)
    if a: out.putalpha(a)
    return out
c=Image.new('RGBA',(W,H),(255,255,255,255))
# tête
hw,hh=470*S//1,360*S//1
head=radial(hw//2,hh//2,(236,198,96),(92,66,26),(0.55,0.25)).resize((hw,hh),Image.BICUBIC)
head=noise(head,40)
hd=ImageDraw.Draw(head)
for i in range(140):            # ponctuations sombres
    x,y=random.uniform(0.1,0.9)*hw,random.uniform(0.05,0.6)*hh
    if ((x-hw/2)/(hw/2))**2+((y-hh/2)/(hh/2))**2<0.85:
        r=random.uniform(1.5,4)*S; hd.ellipse([x-r,y-r,x+r,y+r],fill=(70,52,26,255))
for (a,b) in []:
    hd.chord([hw*a,hh*0.02,hw*b,hh*0.55],200,340,fill=(48,38,24,255))
head=head.filter(ImageFilter.GaussianBlur(0.8))
c.alpha_composite(head,(int(-140*S),int(150*S)))
# œil composé
ew,eh=150*S,130*S
eye=radial(ew//2,eh//2,(120,128,140),(14,16,20),(0.32,0.28)).resize((ew,eh),Image.BICUBIC)
ed=ImageDraw.Draw(eye)
step=7*S
for j,gy in enumerate(range(0,eh,step)):
    for gx in range((j%2)*step//2,ew,step):
        if ((gx-ew/2)/(ew/2))**2+((gy-eh/2)/(eh/2))**2<0.9:
            ed.regular_polygon((gx,gy,step*0.55),6,outline=(10,12,14,255))
ed.ellipse([ew*0.22,eh*0.18,ew*0.38,eh*0.32],fill=(230,235,245,200))
c.alpha_composite(eye,(int(140*S),int(220*S)))
# antenne
p0,p1,p2,p3=(105,548),(170,300),(440,300),(472,667)
def B(t): return tuple((1-t)**3*p0[j]+3*(1-t)**2*t*p1[j]+3*(1-t)*t*t*p2[j]+t**3*p3[j] for j in range(2))
sc=radial(30*S,26*S,(170,150,120),(40,32,22));c.alpha_composite(sc,(int((105-15)*S),int((550-13)*S)))
n=17
for i in range(n):
    t=0.03+i*0.97/n; x,y=B(t); x2,y2=B(min(1,t+0.02))
    ang=math.degrees(math.atan2(y2-y,x2-x)); w=int((40+i*1.4)*S); h=int((30+i*0.9)*S)
    seg=radial(w,h,(150,115,85),(38,26,18),(0.4,0.25))
    sd=ImageDraw.Draw(seg)
    for k in range(5):  # stries
        yy=h*(0.25+k*0.12); sd.line([w*0.2,yy,w*0.8,yy+random.uniform(-2,2)*S],fill=(30,22,15,140),width=S)
    seg=noise(seg,25).rotate(-ang,expand=True,resample=Image.BICUBIC)
    cx,cy=(x-X0)*S,(y-Y0)*S
    c.alpha_composite(seg,(int(cx-seg.width/2),int(cy-seg.height/2)))
c=c.convert('RGB').resize((X1-X0,Y1-Y0),Image.LANCZOS)
im=Image.open(src).convert('RGB'); im.paste(c,(X0,Y0)); im.save(out)
a=im.copy(); dd=ImageDraw.Draw(a)
for (x,y,r) in [(240,166.75,70),(760,166.75,70),(300,400.2,32),(740,493.6,80)]:
    dd.ellipse([x-r,y-r,x+r,y+r],outline=(220,0,0),width=3)
a.save(out.replace('.png','-zones.png'))
