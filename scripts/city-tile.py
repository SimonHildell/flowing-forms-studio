"""Makes the endless city tile from city-5196.webp.
Run from the repo root: pip install opencv-python scipy, then python scripts/city-tile.py"""
import cv2,numpy as np,json,heapq
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import dijkstra
im=cv2.imread('src/assets/city/city-5196.webp')
Y0,Y1=80,2950; X0,X1=100,5096
g=cv2.cvtColor(im,cv2.COLOR_BGR2GRAY)[Y0:Y1]
S=6
# activity: edges -> buildings; ground is flat
e=cv2.morphologyEx(g,cv2.MORPH_GRADIENT,np.ones((3,3),np.uint8))
act=cv2.GaussianBlur(cv2.dilate((e>14).astype(np.float32),np.ones((9,9))),(0,0),4)
# interiors of roofs/courtyards are flat but brighter/darker than ground; penalise a little
# project buildings that must never be cut: name, x0, y0, x1, y1
B=[["naturum", 2414, 1306, 2793, 1691], ["rainhub", 2530, 1928, 2854, 2129], ["zephyr", 382, 780, 1021, 1199], ["sportcenter", 1522, 1598, 1701, 1763], ["byggcad", 900, 1953, 1104, 2128], ["nagakin", 1966, 1900, 2125, 2052], ["artiststudios", 2417, 654, 2514, 792], ["tratten", 1852, 1274, 2029, 1388], ["notredam", 1454, 532, 1638, 712], ["raincatcher", 2900, 1219, 3030, 1319]]
proj=np.zeros(g.shape,np.uint8)
for n,x0,y0,x1,y1 in B: proj[max(0,y0-Y0-45):y1-Y0+45,max(0,x0-40):x1+40]=1
sm=lambda a:cv2.resize(a.astype(np.float32),None,fx=1/S,fy=1/S,interpolation=cv2.INTER_AREA)
A,G,Pm=sm(act),sm(g),sm(proj)
best=[]
def seam(P,ov):
    x0=X0//S; p=P//S; w=min(ov//S,(X1//S)-x0-p)
    if w<40: return None
    la,ra=A[:,x0:x0+w],A[:,x0+p:x0+p+w]
    c=(la+ra)*1.0+np.abs(G[:,x0:x0+w]-G[:,x0+p:x0+p+w])/60+0.02
    c=c**1.5
    # left image is kept right of the seam, right copy kept left of it.
    # projects in left strip must be right of the seam; in the right copy left of it.
    block=np.zeros_like(c)
    L=Pm[:,x0:x0+w]>0; Rr=Pm[:,x0+p:x0+p+w]>0
    block[np.maximum.accumulate(L,1)]=1
    block[np.maximum.accumulate(Rr[:,::-1],1)[:,::-1]]=1
    c=c+block*1e3
    h=c.shape[0]; idx=np.arange(h*w).reshape(h,w)
    r,cc,v=[],[],[]
    for dy,dx in((1,0),(0,1),(1,1),(1,-1)):
        a=idx[:h-dy,max(0,-dx):w-max(0,dx)]; b=idx[dy:,max(0,dx):w-max(0,-dx)]
        k=(c.flat[a.ravel()]+c.flat[b.ravel()])/2*np.hypot(dx,dy)
        r.append(a.ravel());cc.append(b.ravel());v.append(k)
    n=h*w; src=n
    r.append(np.full(w,src));cc.append(idx[0]);v.append(c[0]+1e-6)
    M=coo_matrix((np.concatenate(v),(np.concatenate(r),np.concatenate(cc))),shape=(n+1,n+1)).tocsr()
    d,pr=dijkstra(M,directed=False,indices=src,return_predecessors=True)
    j=idx[-1][np.argmin(d[idx[-1]])]; cost=d[j]; path=[]
    while j!=src and j>=0: path.append(divmod(j,w)); j=pr[j]
    return cost,path[::-1],w
P=3810; ov=1300
cost,path,w=seam(P,ov); H=A.shape[0]; h=Y1-Y0; W=w*S
m=np.zeros((H,w),np.uint8); pts=np.array([(x,y) for y,x in path],np.int32)
poly=np.vstack([[[-5,-5]],[[pts[0][0],-5]],pts,[[pts[-1][0],H+5]],[[-5,H+5]]]).astype(np.int32)
cv2.fillPoly(m,[poly],255); M=((cv2.resize(m,(W,h))>127)*255).astype(np.uint8)
S1=(-513,0); S2=(-192,1435)
def ed(p,o,v): cv2.fillPoly(M,[np.array([(x+o[0],y+o[1]) for x,y in p],np.int32)],v)
ed([(700,1120),(790,1160),(800,1215),(740,1290),(700,1290)],S1,255)      # right copy: finish the block's corner
ed([(785,465),(885,372),(905,372),(905,440),(830,480)],S2,0)
ed([(672,548),(700,532),(720,532),(720,590),(672,590)],S2,0)
MF=cv2.GaussianBlur(M,(0,0),2.5).astype(np.float32)[...,None]/255
src=im[Y0:Y1]; t=src[:,X0:X0+P].astype(np.float32).copy()
t[:,:W]=src[:,X0+P:X0+P+W]*MF+t[:,:W]*(1-MF); t=np.clip(t,0,255).astype(np.uint8)
hole=np.zeros((h,P),np.uint8)
def rm(p,o):
    for d in (0,P): cv2.fillPoly(hole,[np.array([(x+o[0]+d,y+o[1]) for x,y in p],np.int32)],255)
rm([(393,800),(480,800),(533,850),(533,895),(393,888)],S1)
rm([(585,985),(640,975),(745,1040),(748,1075),(700,1105),(685,1100),(650,1040),(585,1025)],S1)
rm([(774,1262),(872,1290),(874,1320),(790,1312),(774,1290)],S1)
r=np.roll(t,900,1); hr=np.roll(hole,900,1); k=4
sm=cv2.resize(r,None,fx=1/k,fy=1/k,interpolation=cv2.INTER_AREA); hs=cv2.resize(cv2.dilate(hr,np.ones((7,7))),(sm.shape[1],sm.shape[0]),interpolation=cv2.INTER_NEAREST)
fill=cv2.inpaint(sm,hs,4,cv2.INPAINT_NS); g2=cv2.GaussianBlur(fill,(0,0),5)
ker=cv2.GaussianBlur(hr,(0,0),4).astype(np.float32)[...,None]/255
up=cv2.resize(g2,(P,h),interpolation=cv2.INTER_CUBIC)
r=(r*(1-ker)+up*ker).astype(np.uint8); t=np.roll(r,-900,1)
inv=255-t
for w_ in (3810, 1905, 1000):
    o = inv if w_ == P else cv2.resize(inv, (w_, round(h * w_ / P)), interpolation=cv2.INTER_AREA)
    cv2.imwrite(f'src/assets/city/city-tile-{w_}.webp', o, [cv2.IMWRITE_WEBP_QUALITY, 80])
