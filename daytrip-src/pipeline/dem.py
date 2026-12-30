# terrarium 표고 타일로 지점별 중심 표고(600×400 m, 10 m)와 주변(2.6 km, 50 m)을 만든다 → dem/<k>.npz
import json,math,os,io,urllib.request,threading,queue,numpy as np
from PIL import Image,ImageFilter
exec(open('overpass.py').read().split('Q=queue')[0])
os.makedirs('dem',exist_ok=True);os.makedirs('tiles',exist_ok=True);L={}
def tile(z,x,y):
    f=f'tiles/{z}_{x}_{y}.png'
    if not os.path.exists(f):
        for i in range(5):
            try:d=urllib.request.urlopen(f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png',timeout=30).read();break
            except Exception as e:err=e
        else:raise err
        open(f+f'.{threading.get_ident()}','wb').write(d);os.replace(f+f'.{threading.get_ident()}',f)
    a=np.asarray(Image.open(f).convert('RGB')).astype(float);return a[...,0]*256+a[...,1]+a[...,2]/256-32768
def sample(la,lo,X,Z,z):
    lat=la-Z/111320;lon=lo+X/(111320*math.cos(math.radians(la)));n=2**z*256
    px=(lon+180)/360*n;py=(1-np.arcsinh(np.tan(np.radians(lat)))/math.pi)/2*n
    x0,y0=int(px.min()//256),int(py.min()//256);x1,y1=int((px.max()+1)//256),int((py.max()+1)//256)
    M=np.block([[tile(z,x,y) for x in range(x0,x1+1)] for y in range(y0,y1+1)]);u=px-x0*256-.5;v=py-y0*256-.5
    u=np.clip(u,0,M.shape[1]-1.001);v=np.clip(v,0,M.shape[0]-1.001);i=v.astype(int);j=u.astype(int);a=u-j;b=v-i
    return M[i,j]*(1-a)*(1-b)+M[i,j+1]*a*(1-b)+M[i+1,j]*(1-a)*b+M[i+1,j+1]*a*b
Q=queue.Queue()
for k in range(len(P)-220):
    if not os.path.exists(f'dem/{k}.npz'):Q.put(k)
def run():
    while 1:
        try:k=Q.get_nowait()
        except queue.Empty:return
        try:
            _,_,_,la,lo=P[k];g=lambda r,s:np.meshgrid(np.arange(-r[0],r[0]+1,s),np.arange(-r[1],r[1]+1,s))
            X,Z=g((420,320),10);a=sample(la,lo,X,Z,14);X,Z=g((1300,1300),50);b=sample(la,lo,X,Z,13);np.savez_compressed(f'dem/{k}.npz',a=a.astype('f4'),b=b.astype('f4'))
        except Exception as e:print('fail',k,e,flush=True)
T=[threading.Thread(target=run) for _ in range(12)];[t.start() for t in T];[t.join() for t in T];print('dem',len(os.listdir('dem')))
