#!/usr/bin/env python3
"""Génère le PDF A4 paysage depuis les textes et le logo du HTML canonique.
Dépendances : Python, lxml, reportlab. Aucun accès réseau."""
from pathlib import Path
from base64 import b64decode
from io import BytesIO
from html import escape
from lxml import html
from reportlab.pdfgen import canvas
from reportlab.lib.pagesizes import A4, landscape
from reportlab.lib.colors import HexColor
from reportlab.lib.utils import ImageReader
from reportlab.platypus import Paragraph
from reportlab.lib.styles import ParagraphStyle

HERE=Path(__file__).resolve().parent
src=html.parse(str(HERE/'SoccaQuiz-architecture.html'))
pages=src.xpath('//section[contains(concat(" ",normalize-space(@class)," ")," page ")]')
assert len(pages)==2
W,H=landscape(A4)
C=canvas.Canvas(str(HERE/'SoccaQuiz-architecture.pdf'),pagesize=(W,H),invariant=1)
C.setTitle("SoccaQuiz - Comment ça fonctionne")
C.setAuthor("SoccaQuiz (leian)")
RED='#b3001b'; CREAM='#fff8ee'; GOLD='#edb84c'; INK='#2f2520'; SOFT='#665951'; LINE='#e6d7c6'
M=33; CW=W-2*M
def tx(n):
    for br in n.xpath('.//br'):
        br.tail=' '+(br.tail or '')
    return ' '.join(n.text_content().split())
def rect(x,y,w,h,fill='#ffffff',stroke=LINE,r=7):
    C.setFillColor(HexColor(fill)); C.setStrokeColor(HexColor(stroke)); C.roundRect(x,H-y-h,w,h,r,fill=1,stroke=1)
def line(x,y,x2,y2,color=LINE):
    C.setStrokeColor(HexColor(color)); C.setLineWidth(0.7); C.line(x,H-y,x2,H-y2)
def p(t,x,y,w,size=10,bold=False,color=INK,maximum=100):
    st=ParagraphStyle('p',fontName='Helvetica-Bold' if bold else 'Helvetica',fontSize=size,leading=size*1.25,textColor=HexColor(color),spaceBefore=0,spaceAfter=0)
    el=Paragraph(escape(t),st); _,h=el.wrap(w,H)
    assert h<=maximum, (t,h,maximum)
    el.drawOn(C,x,H-y-h); return h
def get(n,xp): return n.xpath(xp)[0]
def card(n,x,y,w,h,fill='#ffffff',fs=10,head=12):
    rect(x,y,w,h,fill)
    title=get(n,'./h3|./b'); height=p(tx(title),x+10,y+9,w-20,head,True,RED,34)
    if n.xpath('./p|./small'):
        texts=[tx(z) for z in n.xpath('./p|./small')]
    else: texts=[(' '.join(n.xpath('./text()')).strip())]
    p(' '.join(texts),x+10,y+13+height,w-20,fs,maximum=h-22-height)
def grid(nodes,x,y,w,h,gap,**kwargs):
    bw=(w-gap*(len(nodes)-1))/len(nodes)
    for i,n in enumerate(nodes): card(n,x+i*(bw+gap),y,bw,h,**kwargs)
def start(n):
    C.setFillColor(HexColor(CREAM)); C.rect(0,0,W,H,fill=1,stroke=0)
    img=get(n,'.//header//img').get('src').split(',')[1]
    C.drawImage(ImageReader(BytesIO(b64decode(img))),M,H-55,30,30,mask='auto')
    p('SoccaQuiz',M+38,30,220,19,True,RED)
    p(tx(get(n,'.//header/div[@class="tag"]')),W-335,32,302,10,True,RED)
    line(M,62,W-M,62)
def end(n):
    line(M,552,W-M,552)
    f=n.xpath('./footer/span')
    p(tx(f[0]),M,560,CW*.62,8,color=SOFT,maximum=16)
    p(tx(f[1]),M+CW*.65,560,CW*.35,8,color=SOFT,maximum=16)
    C.showPage()
def title(n,fs):
    p(tx(get(n,'.//h1')),M,74,CW,fs,True,RED,50)
    p(tx(get(n,'.//p[@class="lead"]')),M,110,CW,11,color=SOFT,maximum=33)
n=pages[0]; start(n); title(n,28)
nodes=n.xpath('./div[@class="flow"]/article'); bw=(CW-3*23)/4
for i,it in enumerate(nodes):
    x=M+i*(bw+23); y=150; rect(x,y,bw,158)
    C.setFillColor(HexColor(RED)); C.circle(x+20,H-y-20,10,fill=1,stroke=0)
    C.setFont('Helvetica-Bold',11); C.setFillColor(HexColor('#ffffff')); C.drawCentredString(x+20,H-y-24,str(i+1))
    hh=p(tx(get(it,'./h3')),x+10,y+37,bw-20,13,True,RED,35)
    p(tx(get(it,'./p')),x+10,y+43+hh,bw-20,11,maximum=100)
    if i<3:
        C.setStrokeColor(HexColor(RED)); C.setLineWidth(1.7); xx=x+bw+4; yy=H-y-78
        C.line(xx,yy,xx+14,yy); C.line(xx+14,yy,xx+9,yy+4); C.line(xx+14,yy,xx+9,yy-4)
p(tx(get(n,'./h2')),M,322,CW,15,True)
grid(n.xpath('./div[@class="roles"]/article'),M,346,CW,83,10,fill='#fffdf9',fs=10)
grid(n.xpath('./div[@class="privacy"]/div'),M,440,CW,97,10,fill='#f8e9ca',fs=10.4)
end(n)
n=pages[1]; start(n); title(n,24)
nodes=n.xpath('./div[@class="arch"]/article'); bw=(CW-2*45)/3
for i,it in enumerate(nodes):
    x=M+i*(bw+45); card(it,x,141,bw,116,fs=9.6,head=12)
    if i<2:
        xx=x+bw+5; yy=H-182; C.setLineWidth(1.4); C.setStrokeColor(HexColor(RED))
        C.line(xx,yy,xx+35,yy); C.line(xx+35,yy,xx+30,yy+4); C.line(xx,yy,xx+5,yy-4)
        a=n.xpath('./div[@class="arch"]/div/small')[i]
        for k, lab in enumerate(['HTTPS','quiz et','résultats'] if i==0 else ['API Drive','lire /','écrire']):
            p(lab,xx-2,190+k*9,40,7.3,color=SOFT,maximum=10)
grid(n.xpath('./div[@class="under"]/article'),M,268,CW,89,10,fill='#fffdf9',fs=9.5)
p(tx(get(n,'./h2')),M,366,CW,14,True)
grid(n.xpath('./div[@class="motors"]/article'),M,388,CW,79,6,fill='#f8e9ca',fs=9,head=11.5)
rect(M,476,CW,43)
p(tx(get(n,'./div[@class="deploy"]')),M+9,483,CW-18,9.3,maximum=30)
p(tx(get(n,'./p[@class="note"]')),M,525,CW,8.2,color=SOFT,maximum=25)
end(n)
C.save()
