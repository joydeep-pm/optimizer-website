# Three original engravings. Nothing here copies a bank's card art.
import numpy as np
from PIL import Image, ImageFilter, ImageDraw
W,H=3172,2000;A=W/H
y,x=np.mgrid[0:H,0:W].astype(np.float32);u=(x/H)-A/2;v=.5-(y/H)
rng=np.random.default_rng(7)
def save(n,a,bits=8):
    a=np.clip(a,0,1)
    if bits==16: Image.fromarray((a*65535).astype(np.uint16)).save(f'tex/{n}.png')
    else: Image.fromarray((a*255).astype(np.uint8)).save(f'tex/{n}.png')
def noise(scale,seed,oct=4):
    r=np.random.default_rng(seed);out=np.zeros((H,W),np.float32);amp=1
    for o in range(oct):
        gw=max(3,int(scale*A*2**o)+3);gh=max(3,int(scale*2**o)+3)
        g=r.random((gh,gw)).astype(np.float32)
        out+=amp*np.asarray(Image.fromarray(g).resize((W,H),Image.BICUBIC));amp*=.42
    return (out-out.min())/(out.max()-out.min())
def blur(a,s):
    r=int(3*s)+1;k=np.exp(-np.arange(-r,r+1)**2/(2*s*s));k/=k.sum();a=np.pad(a,r,'edge')
    fw=np.fft.rfft(a,axis=0,n=a.shape[0]+2*r);a=np.fft.irfft(fw*np.fft.rfft(k,n=a.shape[0]+2*r)[:,None],axis=0,n=a.shape[0]+2*r)[2*r:-2*r]
    fw=np.fft.rfft(a,axis=1,n=a.shape[1]+2*r);return np.fft.irfft(fw*np.fft.rfft(k,n=a.shape[1]+2*r)[None],axis=1,n=a.shape[1]+2*r)[:,2*r:-2*r].astype(np.float32)
def iso(f,n,w,major=5,wm=1.9):
    g=np.hypot(*np.gradient(f*n));d=np.abs((f*n)-np.round(f*n))/np.maximum(g,1e-6)
    k=np.round(f*n)%major==0;ww=np.where(k,w*wm,w);return np.clip(ww/2+.5-d,0,1)
def normal(h,s):
    gy,gx=np.gradient(h);n=np.dstack([-gx*s,gy*s,np.ones_like(h)]);n/=np.linalg.norm(n,axis=2,keepdims=True);return n
def savenormal(n,a): Image.fromarray(((a*.5+.5)*255).round().astype(np.uint8)).save(f'tex/{n}.png')
# Atlas: a mountain range seen from above, contour lines inlaid in gold
f=noise(1.7,11,3);peak=np.exp(-(((u-.42)/.42)**2+((v+.02)/.36)**2));f=.55*f+.75*peak
f=blur(f,14);f=(f-f.min())/(f.max()-f.min())
L=iso(f,34,2.6);sm=lambda e0,e1,z:(lambda q:q*q*(3-2*q))(np.clip((z-e0)/(e1-e0),0,1));clear=sm(-.02,.16,np.maximum(np.abs(u+.52)-.26,np.abs(v+.37)-.075))*sm(.0,.13,np.maximum(np.abs(u+.47)-.21,np.abs(v-.085)-.10));L=L*clear;save('atlas_line',L);savenormal('atlas_n',normal(blur(L.astype(np.float32),1.6),-1.1))
# Emeralde: cut stone. Every facet has its own tilt, so each one catches the light at a different moment
P=[(.33,.02)]
def ring(n,r,off,sx=1.0,sy=.78): return [(.33+r*sx*np.cos(2*np.pi*(i+off)/n),.02+r*sy*np.sin(2*np.pi*(i+off)/n)) for i in range(n)]
rings=[ring(8,.17,.5),ring(8,.33,0),ring(16,.52,.5),ring(16,.80,0),ring(16,1.25,.5),ring(16,1.75,0)]
import itertools
tris=[]
def strip(a,b):
    # triangulate between two rings by angle
    ang=lambda p:np.arctan2((p[1]-.02)/.78,p[0]-.33)%(2*np.pi)
    a=sorted(a,key=ang);b=sorted(b,key=ang)
    i=j=0;na,nb=len(a),len(b);T=[]
    aa=[ang(p) for p in a]+[ang(a[0])+2*np.pi];bb=[ang(p) for p in b]+[ang(b[0])+2*np.pi]
    while i<na or j<nb:
        if j>=nb or (i<na and aa[i+1]<=bb[min(j+1,nb)]): T.append((a[i%na],a[(i+1)%na],b[j%nb]));i+=1
        else: T.append((b[j%nb],b[(j+1)%nb],a[i%na]));j+=1
    return T
for a,b in zip(rings,rings[1:]): tris+=strip(a,b)
ss=1;fac=Image.new('I',(W,H),0);dr=ImageDraw.Draw(fac);ed=Image.new('L',(W,H),0);de=ImageDraw.Draw(ed)
px=lambda p:((p[0]+A/2)*H,(.5-p[1])*H)
table=[px(p) for p in rings[0]];dr.polygon(table,fill=1)
N=[(0,0,1),(0.03,.05,1)]
for k,t in enumerate(tris):
    dr.polygon([px(p) for p in t],fill=k+2);c=np.mean(t,axis=0);d=np.array([c[0]-.33,(c[1]-.02)/.78]);r=np.hypot(*d);d/=max(r,1e-6)
    m=.17+.10*rng.random();j=rng.normal(0,.075,2);N.append((d[0]*m*(1 if k%2 else -.45)+j[0],d[1]*m*(1 if k%2 else -.45)+j[1],1))
    q=[px(p) for p in t];de.line(q+[q[0]],fill=255,width=5,joint='curve')
de.line(table+[table[0]],fill=255,width=6)
N=np.array(N);N/=np.linalg.norm(N,axis=1,keepdims=True);n=N[np.asarray(fac)];savenormal('emerald_n',n)
np.save  # noqa
save('emerald_line',np.asarray(ed.filter(ImageFilter.GaussianBlur(1.1)))/255.)
# Millennia: two wave sources interfering, milled into brushed blue titanium
d1=np.hypot(u-.62,v-.36);d2=np.hypot(u-.30,v+.62);w=.5+.5*np.cos(2*np.pi*d1*26);w2=.5+.5*np.cos(2*np.pi*d2*26)
h=(w+w2)/2;fade=np.clip((u+.55)/.75,0,1)**1.3
br=np.asarray(Image.fromarray(rng.random((H,W//90)).astype(np.float32)).resize((W,H),Image.BILINEAR));br2=np.asarray(Image.fromarray(rng.random((H//2,W//30)).astype(np.float32)).resize((W,H),Image.BILINEAR))
n=normal(h*fade,9.0);n[...,1]+=(br-.5)*.10+(br2-.5)*.05;n/=np.linalg.norm(n,axis=2,keepdims=True);savenormal('mill_n',n)
save('mill_line',np.clip((h-.78)/.12,0,1)*fade)
# Black steel: engine turning, like the back of a watch. Fine rays from one point, waved so the light spins round it
cx,cy=.40,.05;a=np.arctan2(v-cy,u-cx);r=np.hypot(u-cx,v-cy);wv=np.cos(a*72+np.sin(r*26)*2.1);n=normal(wv*.5*np.clip(r*9,0,1),4.2);n[...,1]+=(br-.5)*.05;n/=np.linalg.norm(n,axis=2,keepdims=True);savenormal('steel_n',n)
save('steel_line',np.clip((wv-.86)/.1,0,1)*np.clip(r*5-.25,0,1)*clear*.55)
print('ok',len(tris))
