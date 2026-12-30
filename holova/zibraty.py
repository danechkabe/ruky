"""Голова ICT-FaceKit (MIT, USC ICT) → стислий файл для браузера. python3 zibraty.py <тека з .obj> holova.bin
Зріз шиї, купол і тон шкіри взято зі схеми «голова, що співає» (канал lebid_ai)."""
import sys,glob,os,json,math,numpy as np
from concurrent.futures import ThreadPoolExecutor
D,OUT=sys.argv[1:3]
verts=lambda f:np.array([l.split()[1:4] for l in open(f) if l.startswith('v ')],np.float32)
nf=D+'/generic_neutral_mesh.obj'; N=verts(nf); names=[]; E={}
for f in sorted(glob.glob(D+'/*.obj')):
    n=os.path.basename(f)[:-4]
    if n=='generic_neutral_mesh' or n[:5] in('Pupil','eyeLo'): continue
    E[n]=verts(f)-N
Q=[[int(q.split('/')[0])-1 for q in l.split()[1:]] for l in open(nf) if l.startswith('f ')][:24692]
x,y,z=N.T; ix=np.arange(len(N)); ax=abs(x); O=np.zeros(len(N))
sm=lambda v,a,b:(lambda t:t*t*(3-2*t))(np.clip((v-a)/(b-a),0,1)); G=lambda v,w:np.exp(-(v/w)**2)
low=E['jawOpen'][:,1]<-1; tongue=(ix>=16550)&(ix<=17038)
E['tongueLow']=np.column_stack([O,-.95*tongue*sm(z,5.5,9),-.55*tongue*sm(z,6,9.7)])
gub=G(ax,2.2)*G(y+3.36,.47)*sm(z,10.2,11)*(ix<11248); E['seal']=np.column_stack([O,np.where(low,.095,-.052)*gub,O])
cut=(y<-5.6-.386*z)&(ix<11248); polys=[f for f in Q if not cut[f].any()]
edges=set()
for f in polys:
    for a,b in zip(f,f[1:]+f[:1]):
        if (b,a) in edges: edges.remove((b,a))
        else: edges.add((a,b))
nxt={a:b for a,b in edges if a<11248 and y[a]<-1 and z[a]<9}; loop=[min(nxt)]
while nxt[loop[-1]]!=loop[0]: loop.append(nxt[loop[-1]])
R,K=8,len(loop); L=np.array(loop); n0=len(N)
def kupol(d,g):
    c=d[L].mean(0); o=[]
    for k in range(1,R+1): a=k/R*math.pi/2; o.append(c+(d[L]-c)*math.cos(a)*(k<R)+[0,-g*math.sin(a),.25*g*math.sin(a)])
    return np.vstack([d]+o)
for k in range(R):
    a=L if k==0 else n0+(k-1)*K+np.arange(K); b=n0+k*K+np.arange(K); polys+=[[int(a[j]),int(a[j-1]),int(b[j-1]),int(b[j])] for j in range(K)]
F=kupol(N,1.8); E={n:kupol(d,0) for n,d in E.items()}; adj={}
for f in polys:
    for a,b in zip(f,f[1:]+[f[0]]): adj.setdefault(a,set()).add(b); adj.setdefault(b,set()).add(a)
sel=set(loop)
for _ in range(5): sel|=set().union(*(adj[i] for i in sel))
ids=np.array(sorted(sel|set(range(n0,len(F))))); nb=[np.array(sorted(adj[i])) for i in ids]
for d in (F,E['jawOpen']):
    for _ in range(25): d[ids]+=.8*(np.array([d[j].mean(0) for j in nb])-d[ids])
pad=np.zeros(len(F)-n0,bool); v=np.r_[(ix>=14062)&(ix<21451)&(y<0),pad]; a=np.abs(F[:,0]); nz=np.r_[low,pad]
F[:,0]*=1-v*(.10+.13*sm(a,.9,2.4)+.05*nz); F[:,2]-=v*(.16+.30*nz+.35*sm(a,1.2,2.6)); F[:,1]-=v*np.where(nz,.16,.13)
lin=(ax/2.52)**2.46; verh=-2.56+.14*G(ax-.64,.54)-.91*lin; niz=-4.49+1.035*lin
brov=G(y-(4.95+.45*np.sin(np.clip((ax-1.4)/4,0,1)*2.9)),.24)*sm(ax,1.1,1.6)*(1-sm(ax,4.8,5.6))*sm(z,6,8)
ton=.353-.11*sm(verh-y,-.1,.09)*sm(y-niz,-.1,.1)*sm(z,9.95,10.25)-.26*brov
ton=np.where((ix>=11248)&(ix<14062)&(y<0),.02+.12*sm(z,10.1,10.9),ton)
gl=np.where(low,.05+.6*sm(z,9.6,10.7)*(1-sm(ax,.8,1.5)),.08+.92*sm(z,8.9,10.75)*(1-.8*sm(ax,1.25,2.3)))
ton=np.r_[np.where((ix>=14062)&(ix<21451),gl*np.where(tongue,.2,.5),ton),np.full(len(pad),.353)]
vyd=np.r_[np.where(ix>=21451,2,np.where((ix>=14034),1,0)),np.zeros(len(pad),int)]
T=np.array([t for f in polys for t in [[f[0],f[k],f[k+1]] for k in range(1,len(f)-1)]]); use=np.unique(T); m=np.full(len(F),-1); m[use]=np.arange(len(use)); T=m[T]
H=dict(v=len(use),t=len(T),formy=[]); blob=[]; off=0
def dod(a):
    global off
    b=a.tobytes(); b+=b'\0'*(-len(b)%4); blob.append(b); o=off; off+=len(b); return o
H['p']=dod((F[use]*1000).round().astype('<i2')); H['i']=dod(T.astype('<u2')); H['ton']=dod((np.sqrt(ton[use].clip(0,1))*255).round().astype('u1')); H['vyd']=dod(vyd[use].astype('u1'))
for n,d in E.items():
    d=d[use]; w=np.flatnonzero(np.abs(d).max(1)>.006)
    if not len(w): continue
    s=float(np.abs(d).max()); H['formy'].append([n,len(w),s,dod(w.astype('<u2')),dod((d[w]/s*127).round().astype('i1'))])
j=json.dumps(H,separators=(',',':')).encode(); j+=b' '*(-len(j)%4); open(OUT,'wb').write(np.array([len(j)],'<u4').tobytes()+j+b''.join(blob))
print(len(use),'точок',len(T),'трикутників',len(H['formy']),'рухів',os.path.getsize(OUT)//1024,'КБ')
d=E['mouthSmile_L']; print('ліва сторона x:',(d[:,0]*0+F[:,0])[np.abs(d).max(1)>.3].mean().round(2)); fr=F[:n0][:11248]; i=fr[:,2].argmax(); print('ніс',fr[i],'верх',fr[:,1].max(),'низ',F[:,1].min(),'ширина',fr[:,0].max())
