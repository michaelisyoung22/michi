# 항공 사진이 붙은 실측 메시(PLATEAU, CSDI)에서 건물 벽과 지붕의 실제 색만 뽑아 삼각형마다 적는다.
# 사용: bake.py raw public/d i/n
import sys,json,gzip,base64,io,numpy as np
from PIL import Image
raw,out,part=sys.argv[1:];I,N=map(int,part.split('/'))
gz=lambda b:base64.b64encode(gzip.compress(b,9)).decode()
def lin(c):return (c/255.)**2.2
def bake(rows):
    P=[];C=[]
    for ln,data,img,file in rows:
        b=gzip.decompress(base64.b64decode(data));st=5 if img else 3
        v=np.frombuffer(b[:ln*st*2],'<i2').reshape(ln,st);ix=np.frombuffer(b[ln*st*2:],'<u2').astype(int);ix=ix[:len(ix)//3*3].reshape(-1,3)
        xyz=v[:,:3].astype(np.int32)
        # 연결된 덩어리(건물)
        _,w=np.unique(xyz,axis=0,return_inverse=True);w=w.ravel();par=np.arange(w.max()+1)
        for _ in range(60):
            m=par[w[ix]].min(1);old=par.copy()
            for k in range(3):np.minimum.at(par,w[ix[:,k]],m)
            par=par[par]
            if (par==old).all():break
        comp=par[w[ix[:,0]]]
        p=xyz[ix]/32.;n=np.cross(p[:,1]-p[:,0],p[:,2]-p[:,0]);L=np.linalg.norm(n,axis=1);ok=L>1e-6;n=n/np.maximum(L,1e-9)[:,None]
        wall=np.abs(n[:,1])<.5
        if img:
            im=lin(np.asarray(Image.open(io.BytesIO(base64.b64decode(img))).convert('RGB')).astype(float));H,Wd=im.shape[:2]
            uv=v[:,3:5]/30000.;t=uv[ix];S=[]
            for a,b2 in [(.33,.33),(.6,.2),(.2,.6),(.2,.2),(.45,.45),(.45,.1),(.1,.45)]:
                q=t[:,0]*(1-a-b2)+t[:,1]*a+t[:,2]*b2;S.append(im[np.clip((q[:,1]%1.0001)*H,0,H-1).astype(int),np.clip((q[:,0]%1.0001)*Wd,0,Wd-1).astype(int)])
            S=np.stack(S,1)
        else:S=np.full((len(ix),1,3),.36)
        col=np.zeros((len(ix),3))
        for c in np.unique(comp):
            for f in (True,False):
                m=(comp==c)&(wall==f)
                if not m.any():continue
                s=S[m].reshape(-1,3);area=np.repeat(L[m],S.shape[1]);y=s.mean(1)
                # 그늘에 묻힌 표본은 빼고 밝은 절반의 색을 쓴다
                k=y>=np.quantile(y,.45);g=np.average(s[k],axis=0,weights=area[k]+1e-6)
                lum=g.mean();target=np.clip(lum*1.5+.09,.2,.62) if f else np.clip(lum*1.25+.05,.12,.5)
                g=g/max(lum,1e-3);g=1+(g-1)*1.45;col[m]=np.clip(g,.25,2.2)*target
        P.append(xyz[ix][ok].astype('<i2').reshape(-1,9));C.append(np.clip(col[ok]**(1/2.2)*255,0,255).astype('u1'))
    P=np.concatenate(P);C=np.concatenate(C)
    return [len(P),gz(P.tobytes()+C.tobytes())]
def shrink(b64,q=74,m=1024):
    im=Image.open(io.BytesIO(base64.b64decode(b64.split(',')[-1])));im.thumbnail((m,m));o=io.BytesIO();im.convert('RGB').save(o,'WEBP',quality=q,method=5);return base64.b64encode(o.getvalue()).decode()
for n in range(I,220,N):
    d=json.load(open(f'{raw}/{n}.json'))
    for k in ('h','g','w'):
        if k in d:
            skip,m,count=d.pop(k);
            if 'b' not in d:d['b']=[skip,*bake(m),count,'CSDI' if k=='h' else 'PLATEAU']
    if 'q' in d:
        for s in d['q']:
            for p in s:p[3]=shrink(p[3])
    for k in ('f','p'):
        if k in d and len(d[k]['src'])>600000:d[k]['src']='data:image/webp;base64,'+shrink(d[k]['src'],82,1600)
    json.dump(d,open(f'{out}/{n}.json','w'),separators=(',',':'),ensure_ascii=False)
