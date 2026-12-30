# 거리장으로 조각하고 삼각망으로 굽는 도구. 점은 (N,3) float32, 거리는 바깥이 양수
import numpy as np,gzip,struct,sys
F=np.float32
V=lambda *a:np.array(a,F)
def ln(q):return np.sqrt((q*q).sum(-1))
def sph(p,c,r):return ln(p-V(*c))-r
def ell(p,c,r):
    q=(p-V(*c));r=V(*r);k0=ln(q/r);k1=ln(q/(r*r));return np.where(k0<1e-4,-r.min(),k0*(k0-1)/np.maximum(k1,1e-6))
def cap(p,a,b,r,R=None):
    a=V(*a);b=V(*b);d=b-a;t=np.clip(((p-a)@d)/max(float(d@d),1e-9),0,1);return ln(p-a-t[:,None]*d)-(r if R is None else r+(R-r)*t)
def path(p,pts,r):
    # 굵기가 변하는 꺾은 선
    r=r if hasattr(r,'__len__') else [r]*len(pts);o=None
    for i in range(len(pts)-1):
        e=cap(p,pts[i],pts[i+1],r[i],r[i+1]);o=e if o is None else su(o,e,.35*min(r[i],r[i+1]))
    return o
def box(p,c,h,r=0):
    q=np.abs(p-V(*c))-V(*h)+r;return ln(np.maximum(q,0))+np.minimum(q.max(-1),0)-r
def su(a,b,k):
    h=np.maximum(k-np.abs(a-b),0)/k;return np.minimum(a,b)-h*h*k*.25
def ss(a,b,k):
    h=np.maximum(k-np.abs(a+b),0)/k;return np.maximum(a,-b)+h*h*k*.25
def si(a,b,k):
    h=np.maximum(k-np.abs(a-b),0)/k;return np.maximum(a,b)+h*h*k*.25
def st(x,a,b):
    t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
def rot(p,c,ax,deg):
    a=np.radians(deg);q=p-V(*c);i,j={'x':(1,2),'y':(2,0),'z':(0,1)}[ax];o=q.copy();o[:,i]=np.cos(a)*q[:,i]+np.sin(a)*q[:,j];o[:,j]=-np.sin(a)*q[:,i]+np.cos(a)*q[:,j];return o+V(*c)
def noise(p,s,seed=0):
    # 부드러운 값 잡음
    q=p*s+seed*17.13;i=np.floor(q);f=q-i;f=f*f*(3-2*f);o=0
    for dx in(0,1):
        for dy in(0,1):
            for dz in(0,1):
                h=np.sin((i[:,0]+dx)*127.1+(i[:,1]+dy)*311.7+(i[:,2]+dz)*74.7)*43758.547;h=h-np.floor(h)
                o=o+h*(f[:,0] if dx else 1-f[:,0])*(f[:,1] if dy else 1-f[:,1])*(f[:,2] if dz else 1-f[:,2])
    return (o*2-1).astype(F)
def pleat(x,sharp=.75):
    # 둥근 이랑과 날카로운 골 (주름 단면) -1..1
    return (np.abs(np.sin(x))**sharp*2-1).astype(F)
def saw(x,b=.8):
    # 겹쳐 흘러내리는 천: 완만히 부풀다 급히 꺼진다. 0..1
    t=x/(2*np.pi);t=t-np.floor(t);a=np.where(t<b,t/b,(1-t)/(1-b));return (a*a*(3-2*a)).astype(F)
def run(f,p,n=160000):
    return np.concatenate([f(p[i:i+n]).astype(F) for i in range(0,len(p),n)]) if len(p) else np.zeros(0,F)
def mesh(f,lo,hi,h):
    lo=np.array(lo,float);n=np.ceil((np.array(hi)-lo)/h).astype(int)+1;B=8;nb=(n+B-1)//B
    C=np.stack(np.meshgrid(*[np.arange(k) for k in nb],indexing='ij'),-1).reshape(-1,3);c=lo+(C+.5)*B*h
    d=run(f,c.astype(F));act=np.abs(d)<B*h*1.35
    D=np.repeat(np.repeat(np.repeat(d.reshape(nb),B,0),B,1),B,2)[:n[0],:n[1],:n[2]].copy()
    D=np.where(D<0,-9,9).astype(F);M=np.zeros(tuple(nb),bool);M[tuple(C[act].T)]=True
    m=np.repeat(np.repeat(np.repeat(M,B,0),B,1),B,2)[:n[0],:n[1],:n[2]];ix=np.argwhere(m);D[tuple(ix.T)]=run(f,(lo+ix*h).astype(F))
    S=D<0;cn=np.zeros(np.array(D.shape)-1,int);sm=np.zeros(cn.shape+(3,),F)
    O=[(i,j,k) for i in(0,1) for j in(0,1) for k in(0,1)];sl=lambda o:tuple(slice(o[a],D.shape[a]-1+o[a]) for a in range(3))
    for a in range(3):
        for o in O:
            if o[a]:continue
            e=list(o);e[a]=1;A=D[sl(o)];Bv=D[sl(e)];x=(A<0)!=(Bv<0);cn+=x;t=np.where(x,A/np.where(x,A-Bv,1),0)
            for b in range(3):sm[...,b]+=np.where(x,(t if b==a else o[b]),0)
    on=cn>0;id_=-np.ones(cn.shape,int);id_[on]=np.arange(on.sum());P=lo+(np.argwhere(on)+sm[on]/cn[on][:,None])*h;Q=[]
    for a in range(3):
        b,c_=(a+1)%3,(a+2)%3;s=[slice(1,D.shape[q]-1) for q in range(3)];s[a]=slice(0,D.shape[a]-1);s2=list(s);s2[a]=slice(1,D.shape[a]);x=S[tuple(s)]!=S[tuple(s2)];g=np.argwhere(x)+np.array([0 if q==a else 1 for q in range(3)])
        inn=S[tuple(g.T)];v=[]
        for db,dc in((0,0),(1,0),(1,1),(0,1)):
            q=g.copy();q[:,b]-=db;q[:,c_]-=dc;v.append(id_[tuple(q.T)])
        v=np.stack(v,1);v[~inn]=v[~inn][:,::-1];Q.append(v)
    Q=np.concatenate(Q);Q=Q[(Q>=0).all(1)];T=np.concatenate([Q[:,[0,1,2]],Q[:,[0,2,3]]]);P=P.astype(F)
    for _ in range(2):
        G=grad(f,P,h*.5);P=P-np.clip(run(f,P),-h,h)[:,None]*G
    return P,T
def grad(f,P,e):
    G=np.stack([run(f,P+V(*(e*(np.arange(3)==a))))-run(f,P-V(*(e*(np.arange(3)==a)))) for a in range(3)],1);return G/np.maximum(ln(G),1e-9)[:,None]
def thin(P,T,k):
    import fast_simplification as fs
    if len(T)<=k:return P,T
    P,T=fs.simplify(P.astype(F),T.astype(np.int32),1-k/len(T),agg=3);return P,T
def shade(f,P,N,s):
    # 접힌 곳의 그늘과 모서리 강조
    o=np.ones(len(P),F)
    for h,w in((.02,.5),(.06,.55),(.16,.5),(.4,.4)):o*=1-w*np.clip(1-run(f,P+N*h*s)/(h*s),0,1)
    e=np.clip(run(f,P-N*.03*s)/(-.03*s),0,1);return np.clip(o,0,1),np.clip(1-e,0,1)
def save(name,parts,out='public/m'):
    # 부분마다 (P,N,T,C[0..255 rgb]) → 위치 16비트, 법선 8비트, 색 8비트
    P=np.concatenate([a[0] for a in parts]);N=np.concatenate([a[1] for a in parts]);C=np.concatenate([a[3] for a in parts]);o=0;Ts=[]
    for a in parts:Ts.append(a[2]+o);o+=len(a[0])
    T=np.concatenate(Ts);lo=P.min(0);sc=float((P.max(0)-lo).max())/65535
    # 캐시·압축에 좋게 삼각형을 정렬
    key=np.round((P[T].mean(1)-lo)/((P.max(0)-lo).max()/48)).astype(int);T=T[np.lexsort((key[:,0],key[:,2],key[:,1]))]
    _,first=np.unique(T.ravel(),return_index=True);order=T.ravel()[np.sort(first)];new=np.zeros(len(P),int)-1;new[order]=np.arange(len(order));T=new[T];P=P[order];N=N[order];C=C[order]
    q=np.round((P-lo)/sc).astype('<u2');D=np.diff(T.ravel(),prepend=0).astype('<i4')
    b=struct.pack('<II4f',len(P),len(T),*lo,sc)+q.T.tobytes()+np.round(np.clip(N,-1,1)*127).astype('i1').T.tobytes()+np.clip(C,0,255).astype('u1').T.tobytes()+D.view('u1').reshape(-1,4).T.tobytes()
    z=gzip.compress(b,9,mtime=0);open(f'{out}/{name}.bin','wb').write(z);print(name,len(P),'점',len(T),'면',len(z)//1024,'KB',flush=True)
