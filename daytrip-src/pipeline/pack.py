# OSM 원자료(geo) + 표고(dem) + 12.0 자료(raw, public/d의 실측 메시) → 앱이 읽는 장소 파일 out/<n>.json
# 사용: pack.py <build폴더> <12.0 구운 폴더> <out> i/N [n,n,...]
import sys,json,math,os,re,gzip,base64,numpy as np
from scipy import ndimage as nd
from shapely.geometry import Polygon,Point,LineString,box as Box,MultiPolygon
from shapely.ops import unary_union,split,linemerge,polygonize
from shapely.strtree import STRtree
from shapely import make_valid
B,OLD,OUT,part=sys.argv[1:5];I,N=map(int,part.split('/'));only=[int(x) for x in sys.argv[5].split(',')] if len(sys.argv)>5 else None
OUT=os.path.abspath(OUT);OLD=os.path.abspath(OLD);os.chdir(B);exec(open('overpass.py').read().split('Q=queue')[0])
R0=json.load(open('regions0.json'));RT=json.load(open('routes0.json'))
gz=lambda o:base64.b64encode(gzip.compress(o if isinstance(o,bytes) else json.dumps(o,separators=(',',':'),default=lambda o:o.item()).encode(),9)).decode()
ungz=lambda s:json.loads(gzip.decompress(base64.b64decode(s)))
CSS=dict(white='#f2f0ea',black='#26282a',grey='#8f9192',gray='#8f9192',red='#a8432f',brown='#7a4f38',beige='#d8c8a8',yellow='#dcb964',green='#5d8a6c',blue='#5b7fa0',orange='#cf7a3c',silver='#b9bdc0',gold='#c9a13c',tan='#c9ac84',cream='#eee3c8',pink='#dba7a0',lightgrey='#c5c6c4',darkgrey='#5d5f61',lightgray='#c5c6c4',darkgray='#5d5f61',maroon='#6d2c26',ivory='#ece4cf',sandstone='#d2b98d',lightbrown='#b08d68',darkred='#7d2a22',lightyellow='#ece0b4',darkgreen='#33553f',lightblue='#a9c4d4',salmon='#dc9a80',terracotta='#b5603f')
def colour(s):
    if not s:return -1
    s=s.lower().strip().split(';')[0].replace(' ','').replace('_','');s=CSS.get(s,s)
    m=re.fullmatch(r'#?([0-9a-f]{6})',s)
    if m:c=int(m[1],16)
    elif re.fullmatch(r'#[0-9a-f]{3}',s):c=int(''.join(a*2 for a in s[1:]),16)
    else:return -1
    r,g,b=c>>16,c>>8&255,c&255;hi=max(r,g,b)
    if hi>238:k=238/hi;r,g,b=int(r*k),int(g*k),int(b*k)
    if hi<34:r,g,b=38,40,42
    return r<<16|g<<8|b
MAT=dict(copper='#5f9a86',gold='#c9a13c',slate='#565d64',stone='#a89c88',metal='#9aa0a2',tin='#9aa0a2',zinc='#8f979b',roof_tiles='#a5563a',tile='#a5563a',tiles='#a5563a',glass='#5b7f92',brick='#9b4a35',sandstone='#d2b98d',limestone='#ddd0b2',marble='#ebe6da',concrete='#b7b1a6',wood='#7a5236',steel='#8d9498',granite='#a59d93',plaster='#e4dac6')
def calm(c):
    if c<0:return c
    r,g,b=c>>16,c>>8&255,c&255;m=(r+g+b)/3;hi,lo=max(r,g,b),min(r,g,b);sat=(hi-lo)/max(hi,1);k=.62 if sat>.45 else .85
    if b>r and sat>.3 or (r>g*1.3 and b>g*1.15):k=.45
    q=lambda v:int(max(28,min(240,m+(v-m)*k)));return q(r)<<16|q(g)<<8|q(b)
def num(s):
    if s is None:return None
    m=re.match(r"\s*(-?\d+(?:[.,]\d+)?)",str(s))
    if not m:return None
    v=float(m[1].replace(',','.'));return v*.3048 if re.search(r"ft|'|feet",str(s)) else v
CULT={'kr':'kr','jp':'jp','hk':'hk','tw':'tw','cn':'cn','sea':'sea','eu':'eu','me':'me','us':'us','in':'in','la':'la'}
LEV=dict(kr=(1,3,5),jp=(2,3,6),hk=(3,7,14),tw=(3,4,8),cn=(1,2,5),sea=(2,3,5),eu=(2,4,5),us=(2,4,6),me=(2,3,5),**{'in':(2,3,4)},la=(1,2,4))
PALACE=re.compile('궁$|궁 |전$|종묘|왕궁|불국사|범어사|통도사|해인사|신궁|신사|도다이지|고후쿠지|기요미즈|긴카쿠|킨카쿠|금각|은각|료안지|닌나지|도지|센소지|메이지|자금성|톈안먼|톈탄|천단|이화원|옹화궁|예원|룽산|바오안|행묘|행천궁|공묘|문무묘|수원화성|화성행궁|경기전|슈리성|다이토쿠|난젠|에이칸도|헤이안|도후쿠지|텐류지|고다이지|주손지|하세데라|겐초지|엔가쿠')
STREET=re.compile('거리|시장|골목|길$|로드|상점가|타운$|마을|스트리트|구시가|레인|지구|시먼딩|제$|긴자$|나가마치|나라마치|라오제|스차하이|난뤄|왕푸징|난징둥루|신톈디|톈쯔팡|빈탕|클라크|리틀 인디아|마레|생제르맹|피커딜리|소호|노팅힐|마켓|람블라|그란 비아|알파마|바츨라프|취리히|인터라켄|그린델|체르마트|할슈타트|크룸로프|플라카|모나스|산토리니|타임스 스퀘어|덤보|월스트|롬바드|프리몬트|이태원|가로수길|강남역|압구정|가구라|가부키|골든가이|시모키타|진보초|코즈웨이|란콰이|호리에|아메리카무라|다이묘|이마이즈미|기온|산조|지우펀|카미니토|수크|바자르|트라스테베레|브레라|부라노|리베이라|블루멘|체크포인트|네이선|사카에마치|스스키노|하치만자카|고마치|융캉|할리우드|로데오|센트럴 마켓|야오와랏|단수이')
BEACH=re.compile('해변|해수욕장|비치|태종대|만좌모|에노시마$|용두암|성산일출봉|노코시마|비치$')
FACT=dict(motorway=15,trunk=15,primary=13,secondary=10.5,tertiary=8.6,unclassified=6,residential=5.6,living_street=5,busway=7,road=6,motorway_link=6,trunk_link=6,primary_link=6,secondary_link=6,tertiary_link=5.5,service=3.6,pedestrian=5.5,footway=2,path=1.8,cycleway=2.2,steps=2.4,track=3,bridleway=2,corridor=0)
def rings_of(e,xy):
    if e['type']=='way':
        g=[xy(p) for p in e.get('geometry',[]) if p]
        return ([g],[]) if len(g)>3 else ([],[])
    o=[];i=[]
    for role,out in (('outer',o),('inner',i)):
        ls=[]
        for m in e.get('members',[]):
            if m.get('type')=='way' and (m.get('role') or 'outer')==role and m.get('geometry'):
                g=[xy(p) for p in m['geometry'] if p]
                if len(g)>3 and g[0]==g[-1]:out.append(g)   # 스스로 닫힌 고리는 그대로 쓴다. 맞닿은 고리들이 에워싼 땅을 면으로 잡지 않기 위해서다
                elif len(g)>1:ls.append(LineString(g))
        if ls:
            # 고리 모양(해자 등)은 안쪽 고리를 구멍으로 돌리고, 그 구멍을 메우는 면은 버린다
            face=list(polygonize(unary_union(ls)));holes=[Polygon(h) for p in face for h in p.interiors] if role=='outer' else []
            for p in face:
                if sum(h.buffer(.01).contains(p) for h in holes)%2:continue
                out.append(list(p.exterior.coords))
            i+=[list(h.exterior.coords) for h in holes]
    return o,i
def poly(e,xy):
    o,i=rings_of(e,xy);P=[]
    for r in o:
        try:
            p=Polygon(r);p=p if p.is_valid else make_valid(p)
            for q in ([p] if p.geom_type=='Polygon' else [g for g in getattr(p,'geoms',[]) if g.geom_type=='Polygon']):
                if q.area>1:P.append(q)
        except Exception:pass
    if i and P:
        h=[Polygon(r) for r in i if len(r)>3];h=[a if a.is_valid else a.buffer(0) for a in h];Q=[]
        for p in P:
            for a in h:p=p.difference(a) if p.is_valid else p
            Q+= [p] if p.geom_type=='Polygon' else [g for g in p.geoms if g.geom_type=='Polygon']
        P=[p for p in Q if p.area>1]
    return P
def enc(p,s=10,tol=.12):
    p=p.simplify(tol);f=lambda r:[int(round(v*s)) for c in list(r.coords)[:-1] for v in c]
    return [f(p.exterior)]+[f(r) for r in p.interiors if Polygon(r).area>2]
def raster(polys,vals=None,w=640,h=440):
    from PIL import Image,ImageDraw
    im=Image.new('F',(w,h),0);d=ImageDraw.Draw(im)
    for p,v in zip(polys,vals if vals is not None else [1]*len(polys)):
        d.polygon([(x+w/2,z+h/2) for x,z in p.exterior.coords],fill=float(v))
        for r in p.interiors:d.polygon([(x+w/2,z+h/2) for x,z in r.coords],fill=0)
    return np.asarray(im)
def mesh(b):
    raw=gzip.decompress(base64.b64decode(b[2]));n=b[1];P=np.frombuffer(raw[:n*18],'<i2').reshape(n,3,3)/32.;C=np.frombuffer(raw[n*18:],'u1').reshape(n,3);return P,C
def topgrid(P,w=640,h=440):
    G=np.full((h,w),-1e3)
    a=P[:,0];u=P[:,1]-a;v=P[:,2]-a;det=u[:,0]*v[:,2]-u[:,2]*v[:,0];big=np.abs(det)>.02
    for A,U,V,D in zip(a[big],u[big],v[big],det[big]):
        xs=[A[0],A[0]+U[0],A[0]+V[0]];zs=[A[2],A[2]+U[2],A[2]+V[2]]
        x0,x1=max(0,math.ceil(min(xs)+w/2)),min(w-1,int(max(xs)+w/2));z0,z1=max(0,math.ceil(min(zs)+h/2)),min(h-1,int(max(zs)+h/2))
        if x1<x0 or z1<z0:continue
        X,Z=np.meshgrid(np.arange(x0,x1+1)-w/2-A[0],np.arange(z0,z1+1)-h/2-A[2]);s=(X*V[2]-Z*V[0])/D;t=(Z*U[0]-X*U[2])/D;m=(s>=-.01)&(t>=-.01)&(s+t<=1.01)
        y=A[1]+s*U[1]+t*V[1];g=G[z0:z1+1,x0:x1+1];g[m]=np.maximum(g[m],y[m])
    return G
# 처음 받은 좌표가 어긋나 있어 옮긴 지점: 옛 자료를 쓰지 않는다
MOVED={34,54,216}
def work(k):
    src=json.load(open(f'geo/{k}.json'));old=k>=len(P)-220;n=k-(len(P)-220) if old else 220+k;old=old and n not in MOVED
    la,lo=src['lat'],src['lng'];mx=111320*math.cos(math.radians(la));xy=lambda p:((p['lon']-lo)*mx,-(p['lat']-la)*111320)
    ci=src['city'];cult={'0':'kr','2':'hk'}.get(ci[1:],'jp') if ci[0]=='=' else ({'서울':'kr','홍콩':'hk'}.get(ci[1:].strip(),'jp') if ci[0]=='+' else ci.split('|')[-1])
    if '시드니' in ci or '캐나다' in ci:cult='us'
    name=src['name'];rnd=np.random.default_rng(n)
    keep=json.load(open(f'{OLD}/{n}.json')) if old else {}
    prev=[];dem=None
    if old:
        dem,bl,_=ungz(keep['a'][0])
        for h,low,*r in bl:
            r=[q for q in r if isinstance(q,list)]
            try:
                p=Polygon(np.array(r[0]).reshape(-1,2)/4.)
                if p.is_valid and p.area>1 and not (h==5 and low==0):prev.append((p,h,low))
            except Exception:pass
        far=keep['d'];cell=5 if len(dem)==121*81 else 10
    else:
        z=np.load(f'dem/{k}.npz');a=z['a'].astype(float);wide=z['b'].astype(float);lo_=-7 if np.median(wide)>-50 else -1e4;a=np.maximum(a,lo_);wide=np.maximum(wide,lo_)
        steep=a.max()-a.min();q=nd.grey_opening(a,size=9 if steep<45 else 5);q=nd.gaussian_filter(q,3.2 if steep<45 else 1.6);a=np.minimum(q,a+2);a=nd.gaussian_filter(a,1);cell=10
        cen=a[12:12+41,12:12+61]
        if name=='구세주 그리스도상':
            q_=np.hypot(np.arange(-300,301,10)[None,:],np.arange(-200,201,10)[:,None]);top_=cen[q_<25].max();cen=cen+(top_-cen)*np.clip((75-q_)/25,0,1)
    tree=STRtree([p[0] for p in prev]) if prev else None
    fp=[];water=[];area=[];roads=[];trees=[];rails=[];coast=[];farb=[];brid=[]
    for e in src['elements']:
        t=e.get('tags',{});geo='geometry' in e or 'members' in e
        if e['type']=='node':
            x,z=xy(e)
            if t.get('man_made') in('tower','obelisk') and num(t.get('height')):fp.append((Point(x,z).buffer(max(1.2,num(t['height'])*.03)),{**t,'building':'tower'},1))
            elif not t or t.get('natural')=='tree':trees.append((x,z))
            continue
        if not geo:
            b=e.get('bounds')
            if b:
                x0,z1=xy(dict(lon=b['minlon'],lat=b['minlat']));x1,z0=xy(dict(lon=b['maxlon'],lat=b['maxlat']));cx,cz=(x0+x1)/2,(z0+z1)/2
                if not(abs(cx)<300 and abs(cz)<200):farb.append((e['id'],cx,cz,x1-x0,z1-z0,num(t.get('height')) or (num(t.get('building:levels')) or 0)*3.3))
            continue
        if 'highway' in t:
            g=[xy(p) for p in e.get('geometry',[]) if p];w=FACT.get(t['highway'],0)
            if len(g)<2 or not w:continue
            if t.get('area')=='yes' and len(g)>3 or t['highway']=='pedestrian' and len(g)>4 and g[0]==g[-1] and Polygon(g).is_valid and Polygon(g).area>250:
                p=Polygon(g).buffer(0)
                if p.geom_type=='Polygon':area.append((6,p))
                continue
            if t.get('tunnel') in('yes','building_passage') or (num(t.get('layer')) or 0)<0 or t.get('indoor')=='yes':continue
            if t.get('lanes') and t['highway'] not in('footway','path','steps','service'):w=max(w*.7,min(20,(num(t['lanes']) or 2)*3.2))
            if t.get('width'):w=min(24,max(1.2,num(t['width']) or w))
            cls=3 if t['highway']=='steps' else 2 if t['highway'] in('footway','path','cycleway','track','bridleway') else 1 if t['highway']=='pedestrian' else 0
            if t.get('bridge') and t['bridge']!='no':cls+=8*max(1,int(num(t.get('layer')) or 1))
            roads.append((w,cls,g,t));continue
        if t.get('natural')=='coastline':coast.append(LineString([xy(p) for p in e['geometry'] if p]));continue
        if 'railway' in t:
            if e.get('geometry') and t.get('tunnel')!='yes' and (num(t.get('layer')) or 0)>=0 and t['railway']!='subway':rails.append((1 if t.get('bridge') else 0,[xy(p) for p in e['geometry'] if p]))
            continue
        if 'waterway' in t and e['type']=='way' and t['waterway'] in('river','canal','stream'):
            g=[xy(p) for p in e['geometry'] if p]
            if len(g)>1 and t['waterway']!='river' and t.get('tunnel')is None:water.append(LineString(g).buffer((num(t.get('width')) or (22 if '小樽' in t.get('name','') else 9 if t['waterway']=='canal' else 3))/2,cap_style=2))
            continue
        if 'building' in t or 'building:part' in t:
            if t.get('building')=='no' or t.get('building:part')=='no' or t.get('location')=='underground' or (num(t.get('layer')) or 0)<-0.5:continue
            for p in poly(e,xy):
                c=p.representative_point()
                if abs(c.x)<330 and abs(c.y)<230:fp.append((p,t,2 if 'building:part' in t else 0))
            continue
        if 'waterway' in t:
            # 물길은 선이다. 땅속 수로와 열린 선을 면으로 채우지 않는다
            g=[xy(p) for p in (e.get('geometry') or []) if p]
            if t.get('tunnel') not in(None,'no') or t.get('location')=='underground' or (num(t.get('layer')) or 0)<0 or t['waterway'] not in('riverbank','dock','drain','ditch','fairway','boatyard'):continue
            if len(g)>1 and g[0]!=g[-1]:water.append(LineString(g).buffer(.8,cap_style=2));continue
        kind=2 if t.get('natural')=='water' or 'waterway' in t else 3 if t.get('natural')=='beach' else 5 if t.get('natural')in('wood','scrub') or t.get('landuse')=='forest' else 4 if t.get('leisure')=='pitch' else 1 if t.get('leisure')in('park','garden') or t.get('landuse')in('grass','recreation_ground') or t.get('natural')=='grassland' else 0
        if t.get('man_made') in ('bridge','pier'):kind=7 if t['man_made']=='bridge' else 8
        if t.get('barrier')=='city_wall' and e['type']=='way':
            g=[xy(p) for p in e['geometry'] if p]
            if len(g)>1:
                q=LineString(g).buffer(2.2,cap_style=2,join_style=2)
                if q.geom_type=='Polygon':fp.append((q,{'height':t.get('height','6.5'),'building':'wall'},0))
            continue
        if t.get('man_made')=='tower':
            for p in poly(e,xy):fp.append((p,{**t,'building':'tower'},0))
            continue
        if kind:
            for p in poly(e,xy):(water if kind==2 else area).append(p if kind==2 else (kind,p))
    full=Box(-300,-200,300,200)
    if coast:
        L=[l for l in coast if l.intersects(Box(-330,-230,330,230))]
        if L:
            m=unary_union([full.exterior]+[l.intersection(full) for l in L]);sea=[]
            for f in polygonize(m):
                c=f.representative_point();best=(1e9,0)
                for l in L:
                    d=l.distance(c)
                    if d<best[0]-1e-6:
                        s=l.project(c);a1,b1=l.interpolate(max(0,s-.5)),l.interpolate(min(l.length,s+.5));side=(b1.x-a1.x)*(c.y-a1.y)-(b1.y-a1.y)*(c.x-a1.x);best=(d,side)
                if best[1]>0:sea.append(f)   # z축이 남쪽이라 진행 방향 오른쪽(바다)이 양수
            water+=sea
    wat=unary_union([w for w in water if not w.is_empty]).intersection(full) if water else None
    piers=[p for k2,p in area if k2 in(7,8)]
    if wat is not None and not wat.is_empty and [p for k2,p in area if k2==8]:wat=wat.difference(unary_union([p for k2,p in area if k2==8]))
    wp=[] if wat is None or wat.is_empty else [g for g in getattr(wat,'geoms',[wat]) if g.geom_type=='Polygon' and g.area>12]
    # 물가: 표고를 물 높이로 눌러 준다
    LEVEL=None;WL=[]
    if not old:
        X,Zc=np.meshgrid(np.arange(-300,301,10),np.arange(-200,201,10))
        if wp:
            bodies=sorted(range(len(wp)),key=lambda i:-wp[i].area);lv=[None]*len(wp);gx=np.clip(X+320,0,639);gz2=np.clip(Zc+220,0,439);raw0=cen.copy()
            for q_,i in enumerate(bodies):
                g=wp[i];fine=raster([g])>0
                if not fine.any():continue
                big=g.area>900 and g.area/max(g.length,1)>4 and q_<14;ins=fine[gz2,gx]
                if ins.sum()<3:c0=g.representative_point();v=[raw0[int(np.clip(round((c0.y+200)/10),0,40)),int(np.clip(round((c0.x+300)/10),0,60))]]
                else:v=raw0[ins]
                lev=float(np.percentile(v,12 if big else 20));lv[i]=lev
                if big:
                    sd=(nd.distance_transform_edt(~fine)-nd.distance_transform_edt(fine))[gz2,gx]
                    cen=np.where(sd<0,np.minimum(np.minimum(cen,lev),lev+np.maximum(sd*.16,-1.6)),np.where(sd<26,np.maximum(cen,lev+np.minimum(sd*.075,.7)),cen))
                    if LEVEL is None:LEVEL=lev
                elif q_<60:
                    sd=nd.distance_transform_edt(~fine)[gz2,gx];cen=np.where(sd<7.5,np.minimum(cen,lev-.22),cen)
        ref=float(cen.min());LEVEL=None if LEVEL is None else round(1+LEVEL-ref,2);WL=[None if v is None else round(1+v-ref,2) for v in lv] if wp else [];dem=np.round((cen-ref)*5).astype(int).ravel().tolist()
        H=np.round(wide-ref+1,1);H[np.abs(H)>2000]=0
        blocks=[]
        seen=set();F=[]
        for i,x,zz,w,d,h in farb:
            if i in seen or w*d<60:continue
            seen.add(i);F.append((x,zz,w,d,h))
        if F:
            known=[f[4] for f in F if f[4]];med=np.median(known) if len(known)>25 else LEV[cult][1]*3.2
            F=[(x,z2,w,d,h or med*(.7+.6*rnd.random())*(1.25 if w*d>900 else 1)) for x,z2,w,d,h in F];F.sort(key=lambda f:-(f[2]*f[3])*(1+f[4]/20)/(1+math.hypot(f[0],f[1])/900))
            blocks=[[round(x),round(z2),round(w*.86),round(d*.86),round(h)] for x,z2,w,d,h in F[:900]]
        far=gz([H.ravel().tolist(),blocks])
    D=np.array(dem,float).reshape(-1,int(600/cell)+1)*.2+1
    def ground(x,z):
        u=np.clip((x+300)/cell,0,D.shape[1]-1.001);v=np.clip((z+200)/cell,0,D.shape[0]-1.001);i=int(v);j=int(u);a=u-j;b=v-i
        return D[i,j]*(1-a)*(1-b)+D[i,j+1]*a*(1-b)+D[i+1,j]*(1-a)*b+D[i+1,j+1]*a*b
    if old and wp:
        # 산을 통째로 덮는 물 면은 해안선이 잘못 닫힌 것
        zz=np.array([[ground(x,z) for x in range(-295,296,10)] for z in range(-195,196,10)]);ii=np.ix_(range(25,416,10),range(25,616,10))
        wp=[g for g in wp if not((m:=(raster([g])>0)[ii]).sum()>40 and np.percentile(zz[m],90)-np.percentile(zz[m],10)>14)]
    # 실측 메시
    M=None
    if 'b' in keep:
        MP,MC=mesh(keep['b']);M=topgrid(MP)
    FL=[(p,(num(t.get('min_height')) or (num(t.get('building:min_level')) or 0)*3.3),(num(t.get('height')) or (num(t.get('building:levels')) or 0)*3.3+(num(t.get('roof:height')) or 0) or 999)) for p,t,typ in fp if typ!=1];FT=STRtree([p[0] for p in FL]) if FL else None
    # 부분(building:part)이 있으면 윤곽은 뺀다
    parts=[f for f in fp if f[2]==2];pt=STRtree([p[0] for p in parts]) if parts else None
    lev=[num(t.get('height')) or (num(t.get('building:levels')) or 0)*3.3 for p,t,_ in fp];lev=[v for v in lev if v and v>3];med=np.median(lev) if len(lev)>=12 else None
    out=[];meta=[];kept=[];HER=re.compile('temple|shrine|pagoda|torii|gate|hanok|monastery');HANOKN=re.compile('은평한옥|익선동');BRICKN=re.compile('옛 도청사|맥주 박물관|가네모리|서대문형무소|스미스소니언 캐슬');TRAD=re.compile('오죽헌|삼퉁욱|호압사|길상사|웡타이신|만불사|용궁사|아마 사원|니조성|문묘$|우붓 왕궁|칭산 수도원|만모사원|황거|가쓰라 별궁|오쿠니타마|간다묘진|유센테이|가나자와성|나고야성|봉은사|신흥사|조계사|화엄사|송광사|창덕궁|동궁과 월지|월정교|제주목|경기전|니시아라이|도쿄 대불|시바마타|고토쿠지|진다이지|쇼후쿠지|다카하타|다카오산|난리안|후쿠시마 덴만|시텐노지|난바 야사카|히메코소|스미요시|다이넨부쓰지|기요미즈|교토 고쇼|기타노 덴만|은각사|난젠지|기후네|덴류지|료안지|비샤몬도|사이호지|도초지|아타고|가스가|호류지|야쿠시지|고후쿠지|고료카쿠|슈리성|구시다|하코자키|메이지 신궁|미타케산 신사|이나리|쓰루가오카|아쓰타|겐로쿠엔|도쿠가와엔|룽산사|자금성|톈안먼|이화원|조조지|산주산겐도|도후쿠지|니시혼간지|헤이안 신궁|뵤도인|다자이후|왓 프라|왓 아룬|왓 포|왓 사켓|에도 도쿄|하나하타');MON=re.compile('church|cathedral|chapel|basilica|palace|castle|mosque|museum|monument|temple|triumphal_arch|government|civic|public|train_station|theatre|fort|ruins|tower|synagogue|wall')
    trad0=bool(TRAD.search(name) or PALACE.search(name)) and cult in('kr','jp','cn','tw','hk','sea') and not re.search('통일궁|통천|경복궁',name);HOLY=[];OLDH=set();AIM=None
    if name in GRAND:g_x,g_z,g_b,g_d,g_t,g_c=GRAND[name][:6];CAM[name]=V(la-g_z/111320,lo+g_x/mx,g_b+GRAND[name][7],g_d,g_t);CLR[name]=g_c  # 전용 모형의 기본 카메라 (scripts/grand-cams.mjs)
    if name in CAM:AIM=((CAM[name][3]-lo)*mx,-(CAM[name][2]-la)*111320)
    if trad0:
        for e in src['elements']:
            t=e.get('tags') or {}
            if (t.get('amenity')=='place_of_worship' or t.get('landuse')=='religious' or t.get('historic') in('castle','palace','monastery','temple')) and t.get('building') in(None,'no'):HOLY+=[p for p in poly(e,xy) if p.area>300]
    SACRED=[p.buffer(1) for p,t,typ in fp if typ==0 and p.area>150 and re.search('church|cathedral|chapel|basilica|mosque',' '.join([t.get('building',''),t.get('historic','')]) if t.get('building')!='yes' else ('church' if t.get('religion') in('christian','muslim') else ''))]
    for p,t,typ in fp:
        A=p.area
        if A<3 and typ!=1:continue
        if typ==0 and pt is not None:
            idx=pt.query(p);cov=sum(parts[i][0].intersection(p).area for i in idx if parts[i][0].is_valid) if len(idx) else 0
            if cov>.3*A:
                if t.get('name'):meta.append((p,t,max([num(parts[i][1].get('height')) or 0 for i in idx if parts[i][0].representative_point().within(p)]+[num(t.get('height')) or 0])))
                continue
        b=t.get('building') or t.get('building:part');lv=num(t.get('building:levels'));rl=num(t.get('roof:levels')) or 0
        h=num(t.get('height'));low=num(t.get('min_height'))
        if low is None:low=(num(t.get('building:min_level')) or 0)*3.3
        if h is None and lv:h=lv*3.3+rl*2.6+(.6 if lv<4 else 1)
        c=p.representative_point();flag=0
        if h is None and tree is not None:
            for i in tree.query(p):
                q,qh,ql=prev[i]
                if q.contains(c) or q.intersection(p).area>.4*A:h=qh;low=low or ql;break
        if trad0 and typ==2 and t.get('roof:shape')=='pyramidal' and A<450:
            # 처마마다 나뉜 탑은 한 채로 합친다
            me=[(num(u.get('height')) or 0,q.area) for q,u,y in fp if y==2 and q.distance(c)<3 and u.get('roof:shape')=='pyramidal']
            if (num(t.get('height')) or 0)<max(v for v,_ in me):continue
            p=max((q for q,u,y in fp if y==2 and q.distance(c)<3 and u.get('roof:shape')=='pyramidal'),key=lambda q:q.area);t={**t,'building':'pagoda','min_height':'0'};A=p.area;typ=0;b='pagoda';low=0
        elif trad0 and typ==2 and any(y==2 and u.get('roof:shape')=='pyramidal' and q.distance(c)<3 for q,u,y in fp) and A<450:continue
        far_=min(c.distance(Point(0,0)),c.distance(Point(*AIM)) if AIM else 1e9)
        trad=trad0 and b=='pagoda' or name=='진다이지' and typ!=1 and A<900 and far_<190 and b not in('apartments',) or trad0 and (typ!=2 or name=='진다이지' or bool(re.search('[堂殿門塔院]$',t.get('name',''))) and lv in(None,1)) and A<(9000 if re.search('殿|전$|궁',t.get('name','')) else 2600) and (t.get('historic') in('manor','heritage','castle','building') and '정원' in name or far_<55 or far_<190 and any(q.contains(c) for q in HOLY) or far_<130 and bool(re.search('오죽헌|진다이지|니조성|황거|가쓰라|창덕궁|자금성|왓 |문묘|경기전|고료카쿠|호류지|야쿠시지|교토 고쇼|신흥사|용궁사|가나자와성|나고야성|메이지 신궁|톈안먼|이화원',name))) and not(lv and lv>3) and b in('yes','temple','shrine','gatehouse','pagoda','monastery','religious','hall','pavilion','castle','house','public','museum','roof') and t.get('amenity') not in('toilets','food_court') and not(b=='museum' and not t.get('historic') and '삼퉁욱' not in name) and not(b=='roof' and not t.get('name'))
        if trad:typ=0;OLDH.add(p.wkb)
        surv=0
        if M is not None and typ!=1:
            r=raster([p])>0;g=M[r];ok=g>-500
            if ok.mean()>.55 if len(g) else False:
                gy=ground(c.x,c.y);g=g[ok]-gy;hm=float(np.percentile(g,85));surv=1
                if hm>2.5:
                    rough=g.std()/max(hm,1);hero=math.hypot(c.x,c.y)<70 and A>700
                    if (A>500 and rough>.2) or hero or A>2600:surv=2
                    else:h=hm;low=0
        if surv==2 and(trad or b in('temple','shrine') and cult in('jp','kr')):surv=1;h=float(np.median(g));low=0
        if surv==2:kept.append(p);meta.append((p,t,h or float(np.percentile(g,95))));continue
        kindt=' '.join(filter(None,[b,t.get('historic'),t.get('amenity'),t.get('tourism'),t.get('religion')]))
        her=bool(HER.search(kindt)) or (t.get('religion') in('buddhist','shinto') and b!='apartments')
        if trad:her=True
        if h is None:
            a,b2,c2=LEV[cult];f=a if A<70 else b2 if A<420 else c2
            h=f*3.3+.6 if med is None else float(np.clip(med*(.55 if A<60 else .8+.35*rnd.random() if A<500 else 1),3.2,46))
            if b in('garage','garages','shed','kiosk','hut','toilets','service','guardhouse','ruins','roof'):h=3.4
            if trad or her and cult in('kr','jp','cn','tw'):h=min(12,4.6+math.sqrt(A)*.2)
        if not trad and b in('roof','carport','canopy') or t.get('wall')=='no':flag|=8;low=max(low,h-.6)
        if low>2.5 and typ==2 and FT is not None:
            sup=[FL[i][0] for i in FT.query(p) if FL[i][1]<low-1 and FL[i][2]>low-2 and FL[i][0].is_valid]
            if p.is_valid and (not sup or sum(q.intersection(p).area for q in sup)<.12*A) and A<900:low=0
        dc_=c.distance(Point(0,0))
        if HANOKN.search(name) and typ==0 and A<330 and not(lv and lv>2) and dc_<(330 if '마을' in name else 95):h=min(h,5.2);low=0
        if trad and b!='pagoda' and not re.search('塔|탑|閣|楼',t.get('name','')) and A<190 and cult in('jp','kr'):h=min(h,9.)
        if '서대문형무소' in name and typ==0 and dc_<150 and A<4500:h=min(h,9.5)
        if name in('진다이지','삼퉁욱 박물관') and typ==0 and dc_<190:h=min(h,8.5 if A<330 else 11)
        if h<=low:h=low+.4
        if (h<90 or b in('tower','bell_tower','campanile')and h<130 and cult!='me') and MON.search(kindt) or t.get('historic') or (t.get('wikidata') and typ!=2 and A>400 and cult in('eu','us','la','me','in') and h<70):flag|=1
        if typ==2 or typ==1:flag|=32
        if b in('tower','wall','statue','chimney','ruins','column','obelisk','pillar','steps','base') or t.get('man_made') or low>.5 and h-low<2.4:flag|=2
        if b in('industrial','warehouse','hangar','manufacture','shed'):flag|=4
        if her and cult in('kr','jp','cn','tw') and ('roof:shape' not in t or b in('temple','shrine','gatehouse')) and typ==0 and h<60:flag|=16
        if re.search('church|cathedral|chapel|basilica|mosque|synagogue',kindt) or t.get('religion') in('christian','muslim','jewish') and typ!=2 and not lv:flag|=129
        if typ==2 and any(q.contains(c) for q in SACRED):flag|=129
        if trad:flag=(flag&~129&~32)|16
        if BRICKN.search(name) and typ==0 and c.distance(Point(0,0))<130 and A>120 and h<32:flag|=1;t={**t,'building:colour':'#9b5140'}
        if PALACE.search(name) and cult in('kr','jp','cn','tw') and typ==0 and h<17 and A<2600 and c.distance(Point(0,0))<150 and not(lv and lv>2) and b not in('apartments','commercial','retail','office','house','residential','hotel','school','train_station','roof','toilets'):flag|=16
        rs=t.get('roof:shape','');rh=num(t.get('roof:height')) or 0
        col=colour(t.get('building:colour') or t.get('building:color'));col=col if col>=0 else colour(MAT.get(t.get('building:material') or t.get('building:facade:material') or '',''))
        rc=colour(t.get('roof:colour') or t.get('roof:color'));rc=rc if rc>=0 else colour(MAT.get(t.get('roof:material') or '',''))
        if (t.get('building:material') or '')=='glass' :flag|=64
        if typ==2 and low>2 and rs and rs!='flat' and rh>1 and h-low<rh*.6:h=low+rh
        for r in ([p] if p.geom_type=='Polygon' else p.geoms):out.append([round(h*10),round(low*10),rs if rs and rs!='flat' else 0,round(rh*10),calm(col),calm(rc),flag,*enc(r,10,.12 if A<3000 else .25)])
        meta.append((p,t,h))
        if surv:kept.append(('drop',p))
    if len(out)>2600:out.sort(key=lambda b:Polygon(np.array(b[7]).reshape(-1,2)).centroid.distance(Point(0,0)) if len(b[7])>5 else 1e9);out=out[:2600]
    occ=raster([q for q,t,h in meta if (num(t.get('min_height')) or 0)<3 and t.get('building')!='roof'],[max(h or 4,3) for q,t,h in meta if (num(t.get('min_height')) or 0)<3 and t.get('building')!='roof'])
    if M is not None:
        cx=MP.mean(1);drop=raster([a[1].buffer(1.2) for a in kept if isinstance(a,tuple)])>0;hold=raster([a.buffer(2) for a in kept if not isinstance(a,tuple)])>0
        ii=np.clip((cx[:,2]+220).astype(int),0,439);jj=np.clip((cx[:,0]+320).astype(int),0,639);k3=hold[ii,jj]|~drop[ii,jj]
        MP,MC=MP[k3],MC[k3];keep['b']=[len(MP),gz((MP*32).round().astype('<i2').tobytes()+MC.astype('u1').tobytes()),keep['b'][3],keep['b'][4]]
        G=topgrid(MP) if len(MP) else np.full((440,640),-1e3);gy=np.array([[ground(x-320,z-220) for x in range(0,640,8)] for z in range(0,440,8)]).repeat(8,0).repeat(8,1);occ=np.maximum(occ,np.where(G-gy>2,G-gy,0))
    # 나무
    T=[(x,z,2.1+rnd.random()*1.3) for x,z in trees if abs(x)<298 and abs(z)<198][:900]
    rr=raster([LineString(g).buffer(max(w/2,1)+.6) for w,c2,g,t in roads if c2<8 and LineString(g).length>.5 and LineString(g).buffer(1).geom_type=='Polygon']) if roads else np.zeros((440,640))
    wr=raster(wp) if wp else np.zeros((440,640))
    free=lambda x,z,r=0:occ[min(439,max(0,int(z+220))),min(639,max(0,int(x+320)))]==0
    if len(T)<500:
        for kd,p in area:
            if kd not in(1,5):continue
            q=p.intersection(full)
            if q.is_empty:continue
            m=int(min(420 if kd==5 else 160,q.area/(75 if kd==5 else 170)));x0,z0,x1,z1=q.bounds
            for _ in range(m*2):
                if len(T)>=900 or m<=0:break
                x,z=x0+rnd.random()*(x1-x0),z0+rnd.random()*(z1-z0);i,j=min(439,int(z+220)),min(639,int(x+320))
                if q.contains(Point(x,z)) and not occ[i,j] and not rr[i,j] and not wr[i,j]:T.append((x,z,(2.6 if kd==5 else 2.1)+rnd.random()*1.7));m-=1
        # 가로수(추정): 넓은 길 양쪽
        for w,c2,g,t in roads:
            if c2>0 or w<8 or len(T)>900 or cult in('hk',):continue
            l=LineString(g)
            for s in np.arange(5,l.length,11.5):
                a1=l.interpolate(s);b1=l.interpolate(min(l.length,s+1));dx,dz=b1.x-a1.x,b1.y-a1.y;L=math.hypot(dx,dz) or 1
                for sd in(-1,1):
                    x,z=a1.x-dz/L*sd*(w/2+1.1),a1.y+dx/L*sd*(w/2+1.1);i,j=int(z+220),int(x+320)
                    if abs(x)<298 and abs(z)<198 and not occ[max(0,i-2):i+3,max(0,j-2):j+3].any() and not wr[i,j] and sum(1 for r2 in roads if r2[1]<2 and r2[2] is not g and LineString(r2[2]).distance(Point(x,z))<r2[0]/2+.5)==0:T.append((x,z,1.7+rnd.random()*.8))
    # 받침과 떨어져 떠 있는 조각은 아래 조각의 꼭대기나 땅까지 늘린다
    PG=[]
    for q_ in out:
        r_=np.array(q_[7]).reshape(-1,2)/10
        g_=Polygon(r_) if len(r_)>2 else Point(0,0);PG.append(g_ if g_.is_valid else g_.buffer(0))
    TR=STRtree(PG)
    for i_,q_ in enumerate(out):
        if q_[1]<25 or q_[6]&8 and not(q_[2] and q_[1]>120) or PG[i_].is_empty or PG[i_].area>2200:continue
        t_=[0];need=.12*PG[i_].area;hold=False
        for j_ in TR.query(PG[i_]):
            e_=out[j_]
            if j_!=i_ and e_[1]<q_[1]-5 and PG[j_].intersection(PG[i_]).area>need:
                if e_[0]>=q_[1]-12:hold=True;break
                t_.append(e_[0])
        if not hold and not(PG[i_].area>500 and max(t_)==0 and q_[0]-q_[1]<60):q_[1]=max(t_)-2 if max(t_) else 0;q_[6]&=~10
    # 주인공 건물
    heroes=[]
    for p,t,h in meta:
        d=p.distance(Point(0,0));b=t.get('building') or t.get('building:part') or ''
        old_=p.wkb in OLDH
        if d>(110 if old_ else 75):continue
        s=math.log(max(p.area,4))+1.2*math.log(max(h or 3,3))-d*.075+(2.5 if any(q in t for q in('wikidata','tourism','historic')) else 0)+(1.2 if t.get('name') else 0)+(1.5 if d==0 else 0)+(4 if old_ else -4 if OLDH and not re.search('성$',name) else 0);heroes.append((s,p,t,h or 5))
    heroes.sort(key=lambda a:-a[0]);hero=None
    if heroes:
        _,p,t,h=heroes[0];x0,z0,x1,z1=p.bounds;tops=[hh or 0 for q,_,hh in meta if q.distance(p)<.5];hero=[round((x0+x1)/2,1),round((z0+z1)/2,1),round(x1-x0,1),round(z1-z0,1),round(max([h]+tops),1),t.get('name','')]
    route=None;tilt=0
    if not old or n not in(0,38,66,174,191,193):
        street_=bool(STREET.search(name));cover=raster([p.buffer(4 if cult in('cn','jp','kr','tw') and not street_ else 2.5) for p,_,_ in fp if p.is_valid]+[LineString(g).buffer(max(w/2,1)+7) for w,c2,g,t in roads if c2>=8 and LineString(g).length>.5]+[LineString(g).buffer(9) for a_,g in rails if a_ and len(g)>1])>0;blk=np.maximum(occ,np.where(cover,3,0))
        if name in CAM:
            q=CAM[name];K=111320;mx2=K*math.cos(math.radians(la));x1,z1=(q[1]-lo)*mx2,-(q[0]-la)*K;x2,z2=(q[3]-lo)*mx2,-(q[2]-la)*K;best=None
            tt=math.tan(math.radians(q[4]));gt_=ground(x2,z2)
            for ox in range(-120,121,6):
                for oz in range(-120,121,6):
                    x3,z3=x1+ox,z1+oz
                    if abs(x3)>285 or abs(z3)>185:continue
                    i3,j3=int(z3+220),int(x3+320)
                    if (blk[i3-2:i3+3,j3-2:j3+3]>2.4).any():continue
                    L=math.hypot(x2-x3,z2-z3)
                    if L<8:continue
                    eye=ground(x3,z3)+1.7;hit=0;nx_,nz_=-(z2-z3)/L,(x2-x3)/L;aim=gt_+max(3,L*tt*.9)
                    for d in range(3,int(L*.86),3):
                        for sw_ in(-.1,0,.1):
                            xx,zz=x3+(x2-x3)/L*d+nx_*sw_*L*d/L,z3+(z2-z3)/L*d+nz_*sw_*L*d/L;ii,jj=int(np.clip(zz+220,0,439)),int(np.clip(xx+320,0,639))
                            if ground(xx,zz)+max(0,occ[ii,jj])+(.4 if occ[ii,jj]>0 else 0)>eye+(aim-eye)*d/L*.75+(1.2 if not occ[ii,jj] else 0) and math.hypot(xx-x2,zz-z2)>CLR.get(name,12):hit+=1
                    sl=max(abs(ground(x3+5,z3)-ground(x3-5,z3)),abs(ground(x3,z3+5)-ground(x3,z3-5)))/10
                    sc=160*max(0,sl-.12)+math.hypot(ox,oz)+(25+hit*5 if hit else 0)+(55 if len(wp) and wr[i3,j3]>0 and not wr[int(np.clip(z1+220,0,439)),int(np.clip(x1+320,0,639))]>0 else 0)+.8*abs(L-(L0:=math.hypot(x2-x1,z2-z1)))+(70 if L<.62*L0 else 0)
                    if best is None or sc<best[0]:best=(sc,x3,z3)
            if best and name not in FORCE:x1,z1=best[1:]
            if name in GRAND and not GRAND[name][8]:
                # 전용 모형: 정면 부채꼴에서, 건물에 가리지 않는 가장 먼 자리
                g=GRAND[name];fb,d0,side,fw=g[2],g[3],g[7],g[9];pick=None
                for da in dict.fromkeys([side,-side,side/2,-side/2,0,side*1.6,-side*1.6,55,-55,75,-75]):
                    br=math.radians(fb+da);sx,sz=math.sin(br),-math.cos(br);pxx,pzz=-sz,sx
                    for L in range(int(d0),int(max(18,min(d0*.22,fw*.3))),-3):
                        x3,z3=x2+sx*L,z2+sz*L
                        if abs(x3)>285 or abs(z3)>185:continue
                        i3,j3=int(z3+220),int(x3+320)
                        if (blk[i3-2:i3+3,j3-2:j3+3]>2.4).any():continue
                        ok=0;eye=ground(x3,z3)+1.7
                        for off in(0,-.3,.3):
                            tx,tz=x2+pxx*fw*off,z2+pzz*fw*off;LL=math.hypot(tx-x3,tz-z3);free=True
                            for d in range(3,int(LL-g[5]),2):
                                xx,zz=x3+(tx-x3)*d/LL,z3+(tz-z3)*d/LL;ii,jj=int(np.clip(zz+220,0,439)),int(np.clip(xx+320,0,639))
                                if occ[ii,jj]>2.4 or ground(xx,zz)>eye+1+(gt_+g[6]*.15-eye)*d/LL:free=False;break
                            if free:ok+=1 if off else 3
                            elif not off:break
                        if os.environ.get('DBG') and L>=int(d0)-2:print('DBG',name,da,L,'ok',ok,'blocked at',d if ok<3 else '-',round(float(occ[ii,jj]),1) if ok<3 else '',round(xx),round(zz),flush=True)
                        if ok<3:continue
                        sc=100*L/d0+12*(ok-3)-.45*abs(da-side)-(18 if len(wp) and wr[i3,j3]>0 else 0)
                        if pick is None or sc>pick[0]:pick=(sc,x3,z3)
                        break
                if pick:x1,z1=pick[1:]
            L=math.hypot(x2-x1,z2-z1);ux,uz=(x2-x1)/L,(z2-z1)/L
            back=1.
            while back<18 and blk[min(439,max(0,int(z1-uz*back+220))),min(639,max(0,int(x1-ux*back+320)))]<2.4:back+=1
            route,tilt,mode=(x1,z1,ux,uz,back,8),q[4],'hero'
            if name in GRAND:tilt=round(max(q[4],min(40,math.degrees(math.atan(GRAND[name][6]*.5/L)))),1)
        else:route,tilt,mode=plan(name,hero,heroes,roads,occ,wr,wp,area,blk)
    RD=[]
    for w,c2,g,t in roads:
        l=LineString(g).simplify(.15)
        if l.intersects(Box(-320,-220,320,220)):RD.append([round(w*10),c2,*[int(round(v*10)) for q in l.coords for v in q]])
    AR=[]
    for kd,p in area:
        q=p.intersection(Box(-310,-210,310,210))
        for r in getattr(q,'geoms',[q]):
            if r.geom_type=='Polygon' and r.area>8:AR.append([kd,*enc(r,10,.3)])
    for r in wp:AR.append([2,*enc(r,10,.3)])
    o=dict(v=2,n=n,name=name,cult=cult,lat=la,lng=lo,dem=gz(dem),far=far,b=gz(out),r=gz(RD),a=gz(AR),t=gz([int(round(v*10)) for q in T for v in q]),l=gz([[a,*[int(round(v*10)) for q in g for v in q]] for a,g in rails if len(g)>1]),hero=hero)
    if route:o['route']=[round(v,3) for v in route];o['tilt']=round(tilt,1);o['mode']=mode
    if old and n in(0,38,66,174,191,193):o['route']=RT['p'][n];o['sw']=[RT['s'][0].get(str(n),40),RT['s'][1].get(str(n),40)]
    if 'b' in keep:o['m']=keep['b']
    for a in ('q','x','s','dome'):
        if a in keep:o[a]=keep[a]
    if LEVEL is not None:o['lev']=LEVEL
    if not old and WL:o['wl']=WL
    if 'x' in o:
        im=o['x']['image'];open(f'{OUT}/x{n}.jpg','wb').write(base64.b64decode(im.split(',')[1]));o['x']={**o['x'],'image':f'd/x{n}.jpg'}
    json.dump(o,open(f'{OUT}/{n}.json','w'),separators=(',',':'),ensure_ascii=False,default=lambda o:o.item())
    return n,name,len(out),len(RD),len(T),hero,o.get('route'),o.get('mode'),os.path.getsize(f'{OUT}/{n}.json')
# 이름난 구조물은 잘 보이는 자리를 직접 정한다: 서는 곳(위도,경도), 바라보는 곳, 고개 각도
def V(la,lo,b,d,t):return(la+math.cos(math.radians(b))*d/111320,lo+math.sin(math.radians(b))*d/111320/math.cos(math.radians(la)),la,lo,t)
GRAND=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'grand.json'),encoding='utf-8'))
CAM={'금문교':(37.80905,-122.4736,37.818,-122.4784,3),'브루클린 브리지':(40.70735,-73.99985,40.70560,-73.9963,7),'세체니 다리':(47.49845,19.0408,47.499,19.044,5),'타워 브리지':(51.5044,-.0765,51.5055,-.07536,8),
 '시드니 하버 브리지':(-33.8557,151.2105,-33.852,151.2112,12),'시드니 오페라하우스':(-33.8579,151.2146,-33.8568,151.2153,10),'이쓰쿠시마 신사':(34.29665,132.3189,34.29733,132.31823,5),'머라이언 파크':(1.28665,103.85468,1.2868,103.8545,10),
 '가든스 바이 더 베이':(1.2814,103.86455,1.28197,103.86393,17),'런던 아이':(51.502,-.1213,51.50332,-.11953,15),'코스모월드':(35.4552,139.6384,35.45545,139.63675,19),'동방명주':(31.2383,121.4981,31.23969,121.49976,31),'용다리':(16.0604,108.2249,16.06112,108.2272,6),
 '부르즈 알 아랍':(25.14,55.1877,25.14122,55.18525,23),'에펠탑':(48.8568,2.2967,48.85837,2.29448,27),'자유의 여신상':(40.6881,-74.0434,40.68925,-74.0445,18),'구세주 그리스도상':(-22.95205,-43.21025,-22.95194,-43.21056,30),'콜로세움':(41.8911,12.4905,41.8902,12.4923,7),
 '클라우드 게이트':(41.88256,-87.62385,41.88266,-87.6233,4),'링컨 기념관':(38.8893,-77.0485,38.88927,-77.05018,5),'CN 타워':(43.6438,-79.3893,43.64257,-79.38706,32),'KL 타워':(3.1514,103.7,3.15283,103.7,30),'기자 대피라미드':(29.9774,31.1329,29.97917,31.13427,11),
 '스핑크스':(29.97515,31.1382,29.97527,31.13765,10),'치첸이트사':(20.6838,-88.5682,20.68299,-88.56865,8),'개선문':(48.873,2.2972,48.87379,2.29503,8),'브란덴부르크 문':(52.5163,13.3789,52.51628,13.37771,7),'파르테논 신전':(37.9721,23.7257,37.97153,23.72667,6),
 '천단공원 기년전':(39.8815,116.4066,39.8822,116.4066,13),'성 바울 성당 유적':V(22.19751,113.54093,158,62,13),'타지마할':(27.1737,78.0421,27.17501,78.04216,13),'가마쿠라 대불':(35.3165,139.5356,35.31677,139.53572,10),'첨성대':(35.8344,129.2189,35.83467,129.21903,6),
 '잔세스칸스':(52.4744,4.8183,52.4752,4.8161,4),'빅 벤':(51.5009,-.1223,51.5007,-.1246,14),'와이탄':(31.24,121.4915,31.239,121.4894,6),'나고야성':(35.18475,136.89915,35.18559,136.89908,20),'히로시마성':(34.4020,132.4588,34.40271,132.45918,13),'워싱턴 기념탑':(38.8884,-77.0345,38.88948,-77.03524,22)}
CAM.pop('KL 타워')
CAM.update({'바이욘 사원':(13.44135,103.85985,13.44122,103.85891,13),'중정기념당':(25.03535,121.52045,25.03464,121.52182,16),'베르사유 궁전':(48.80448,2.1224,48.80485,2.1205,6),'부다 왕궁':(47.4966,19.0436,47.4962,19.0396,10),'돌마바흐체 궁전':(41.03895,29.0007,41.03975,29.0014,7),'웡타이신 사원':(22.34205,114.1936,22.3426,114.1935,8),'만불사':(22.38735,114.18485,22.38765,114.1846,9)})
# 모형을 세우며 비우는 반경: 이 안의 건물은 시야를 막지 않는다
CAM.update({'오타루 운하':(43.198126,141.002763,43.198674,141.002332,5),'가마쿠라 대불':V(35.31677,139.53572,200,21,15),'도쿄 대불':V(35.7820546,139.644631,180,17,16),'설악산 신흥사':V(38.174361,128.486986,115,25,17),'톈탄 대불':V(22.25396,113.90502,350,47,25),'광화문광장':V(37.57288,126.9769,188,19,17),'자유의 여신상':V(40.68925,-74.0445,146,92,27),'머라이언 파크':V(1.2868,103.8545,108,15,12),'스핑크스':V(29.97527,31.13765,68,50,11),'난바 야사카 신사':V(34.66137,135.49656,70,18,16),'트라팔가 광장':V(51.507759,-.12793,160,30,17)})
FORCE={'오타루 운하','천지연폭포','엠파이어 스테이트 빌딩','가마쿠라 대불','도쿄 대불','설악산 신흥사','광화문광장','난바 야사카 신사','트라팔가 광장','머라이언 파크','스핑크스'}
CLR={'스핑크스':56,'도쿄 대불':12,'설악산 신흥사':14,'트라팔가 광장':10,'기요미즈데라':34,'난바 야사카 신사':9,'월정교':46,'통일궁':58,'나고야성':50,'호칸지 야사카의 탑':10,'엠파이어 스테이트 빌딩':60,'니시아라이 다이시':16,'창덕궁':12,'톈탄 대불': 26, '덴포잔 대관람차': 10, '홍콩 디즈니랜드': 32, '올림픽 공원 냐오차오': 175, '왓 사켓': 60, '호치민 묘소': 75, '판테온 (로마)': 46, '퐁피두 센터': 86, '구겐하임 미술관': 33, '팰리스 오브 파인 아츠': 44, '그리피스 천문대': 48, '월트 디즈니 콘서트홀': 62, '파리스 라스베이거스': 34, '백악관': 36, '카르나크 신전': 70, '인디아 게이트': 20, '붉은 요새': 78, '하와 마할': 30, '게이트웨이 오브 인디아': 26, '앙코르와트': 230, '예술궁전': 64, '퀘벡 샤토 프롱트낙': 88, '몬트리올 노트르담 대성당': 52, '사이공 노트르담 대성당': 48, '다낭 대성당': 27, '명동성당': 32, '성 바실리 대성당': 32, '피의 구원 사원': 34, '숭례문': 26, '흥인지문': 30, '풍남문': 24, '동대문디자인플라자': 135, '고척스카이돔': 112, '빅토리아 피크': 36, '바투 동굴': 9, '갈라타 탑': 13, '교토 타워': 30, '쓰텐카쿠': 16, '서울 암사동 유적': 0, '아라시야마 대나무숲': 0, '유니버설 스튜디오 재팬': 0, '성 베드로 대성당': 112, '자금성 태화전': 62, '왓 프라깨우': 40, '왓 아룬': 40, '왓 포': 40, '산마르코 광장': 40, '광화문광장': 40, '포로 로마노': 40}
# 정면 방위와 거리로 적은 자리
CAM.update({
 '니시아라이 다이시':V(35.7797,139.78003,180,70,8),
 '창덕궁':V(37.57882,126.99117,180,42,9),
 '아타고 신사':V(33.58555,130.33476,175,38,8),
 '기요미즈데라':V(34.99483,135.78498,186,74,12),
 '난바 야사카 신사':V(34.66137,135.49656,70,26,14),
 '월정교':V(35.829257,129.218138,262,80,5),
 '통일궁':V(10.777,106.6954,68,118,7),
 '나고야성':V(35.18554,136.89905,150,92,17),
 '엠파이어 스테이트 빌딩':(40.74684,-73.98557,40.74844,-73.98566,37),
 '톈탄 대불':V(22.25396,113.90502,350,58,21),
 '덴포잔 대관람차':V(34.65617,135.43095,225,150,17),
 '홍콩 디즈니랜드':V(22.31263,114.04107,185,88,15),
 '올림픽 공원 냐오차오':V(39.99294,116.3965,110,262,5),
 '왓 프라깨우':V(13.75158,100.4923,300,64,16),
 '왓 아룬':V(13.7437,100.48891,105,96,18),
 '왓 포':V(13.7464,100.4924,60,62,17),
 '왓 사켓':V(13.75385,100.5067,95,105,20),
 '호치민 묘소':V(21.03678,105.83469,101,78,5),
 '산마르코 광장':V(45.43425,12.33935,268,118,16),
 '판테온 (로마)':V(41.89861,12.47683,356,92,9),
 '성 베드로 대성당':V(41.90216,12.4543,89,215,12),
 '퐁피두 센터':V(48.86054,2.35243,275,88,9),
 '구겐하임 미술관':V(40.78299,-73.95889,290,58,10),
 '팰리스 오브 파인 아츠':V(37.80292,-122.44839,75,92,10),
 '그리피스 천문대':V(34.11825,-118.30036,5,82,5),
 '월트 디즈니 콘서트홀':V(34.05542,-118.24991,140,82,9),
 '파리스 라스베이거스':V(36.11247,-115.17215,285,150,26),
 '백악관':V(38.89766,-77.03655,5,88,3),
 '카르나크 신전':V(25.719,32.6569,297,100,6),
 '인디아 게이트':V(28.61293,77.22949,90,78,12),
 '붉은 요새':V(28.6559,77.23873,268,88,7),
 '하와 마할':V(26.92394,75.82674,112,42,13),
 '게이트웨이 오브 인디아':V(18.92196,72.83456,300,64,9),
 '앙코르와트':V(13.41247,103.86697,270,185,9),
 '예술궁전':V(19.4352,-99.14126,190,112,11),
 '퀘벡 샤토 프롱트낙':V(46.81184,-71.20544,120,125,16),
 '몬트리올 노트르담 대성당':V(45.50443,-73.556,298,95,17),
 '사이공 노트르담 대성당':V(10.77975,106.69903,140,92,14),
 '다낭 대성당':V(16.06668,108.22306,95,66,20),
 '명동성당':V(37.56327,126.98733,245,66,16),
 '성 바실리 대성당':V(55.75249,37.62309,325,92,15),
 '피의 구원 사원':V(59.94006,30.3288,205,100,19),
 '숭례문':V(37.55999,126.97536,185,56,8),
 '흥인지문':V(37.57114,127.00972,62,62,7),
 '풍남문':V(35.81372,127.14766,188,50,8),
 '광화문광장':V(37.57288,126.9769,185,30,9),
 '동대문디자인플라자':V(37.56684,127.00972,290,140,5),
 '고척스카이돔':V(37.4982,126.86705,350,155,11),
 '빅토리아 피크':V(22.27126,114.14999,170,72,13),
 '바투 동굴':V(3.23735,101.68395,222,72,17),
 '갈라타 탑':V(41.02563,28.97417,150,52,30),
 '교토 타워':V(34.98756,135.75933,30,150,24),
 '쓰텐카쿠':V(34.65254,135.50631,5,110,25),
 '서울 암사동 유적':V(37.56005,127.1304,200,34,2),
 '천지연폭포':V(33.24682,126.55468,155,60,10),
 '정방폭포':V(33.2448,126.57165,170,44,9),
 '포로 로마노':V(41.89275,12.4846,128,70,6),
 '유니버설 스튜디오 재팬':V(34.66545,135.4329,70,34,8),
 '호칸지 야사카의 탑':V(34.99856,135.77925,250,52,22),
 '서대문형무소역사관':V(37.57442,126.95627,150,70,6),
 '자금성 태화전':V(39.9159,116.3972,180,112,8),
 '피렌체 두오모':V(43.77313,11.25659,250,150,16),
 '베네시안 마카오':V(22.14819,113.56094,240,190,12),
})
CAM['빅 벤']=(51.5006,-.1264,51.5007,-.1246,18);CAM['런던 아이']=(51.50315,-.1176,51.50332,-.11953,24);CAM['자유의 여신상']=(40.6884,-74.0436,40.68925,-74.0445,27);CAM['도쿄 돔']=(35.70475,139.7535,35.7056,139.7519,9);CAM['톈안먼']=(39.9076,116.3975,39.9087,116.3975,5);CAM['금각사']=(35.03912,135.72908,35.03937,135.72922,9);CAM['구세주 그리스도상']=(-22.95202,-43.21022,-22.95194,-43.21056,30);CAM['기아 요새']=(22.1972,113.5493,22.1968,113.5497,8);CAM['도쿄역']=(35.68145,139.7649,35.6812,139.7664,5)
# 골목 전체에서 한옥이 이어지는 구간
STREETAT={'익선동 한옥거리':(30,-25,24)}
def plan(name,hero,heroes,roads,occ,wr,wp,area,blk):
    solid=occ>2.4;H,W=solid.shape;near=nd.distance_transform_edt(~((blk>2.4)|(wr>0)))
    S=lambda x,z:solid[min(H-1,max(0,int(z+H/2))),min(W-1,max(0,int(x+W/2)))]
    C=lambda x,z:near[min(H-1,max(0,int(z+H/2))),min(W-1,max(0,int(x+W/2)))]
    def clear(x,z,dx,dz,m,st=1.):
        d=1.
        while d<m:
            if S(x+dx*d,z+dz*d):return d
            d+=st
        return m
    pts=[]
    for w,c,g,t in roads:
        if c>=8 or c==3:continue
        l=LineString(g)
        if l.distance(Point(0,0))>170 or l.length<2:continue
        for s in np.arange(1,l.length,4):
            a=l.interpolate(s);b=l.interpolate(min(l.length,s+1));L=math.hypot(b.x-a.x,b.y-a.y)
            if L>.1 and abs(a.x)<270 and abs(a.y)<170:pts.append((a.x,a.y,(b.x-a.x)/L,(b.y-a.y)/L,w,c))
    for k,p in area:
        if k in(6,3,1,8) and p.distance(Point(0,0))<150:
            x0,z0,x1,z1=p.bounds
            for x in np.arange(max(x0,-150),min(x1,150),7):
                for z in np.arange(max(z0,-150),min(z1,150),7):
                    if p.contains(Point(x,z)):pts.append((x,z,0,0,6 if k!=1 else 3,1 if k!=1 else 2))
    if len(pts)<30:
        for x in np.arange(-130,131,9):
            for z in np.arange(-130,131,9):
                if C(x,z)>2:pts.append((x,z,0,0,2,2))
    def back_(x,z,dx,dz):
        d=1.
        while d<20:
            if blk[min(H-1,max(0,int(z-dz*d+H/2))),min(W-1,max(0,int(x-dx*d+W/2)))]>2.4:return d
            d+=1
        return 20
    best=None;beach=BEACH.search(name) and wp;street=bool(STREET.search(name)) and not(hero and hero[4]>60 and not re.search('거리|시장|로드',name))
    if beach:
        U=unary_union(wp)
        for x,z,ux,uz,w,c in pts:
            d=math.hypot(x,z);q=U.distance(Point(x,z))
            if d>250 or C(x,z)<2 or not 4<q<95:continue
            for a in np.arange(0,6.28,.35):
                dx,dz=math.cos(a),math.sin(a);see=clear(x,z,dx,dz,120,3);wet=sum(wr[min(439,max(0,int(z+dz*r+220))),min(639,max(0,int(x+dx*r+320)))]>0 for r in range(15,130,9))/13
                s=see/60-abs(wet-.55)*3-d/90-q/60+(1 if c==1 else 0)
                if best is None or s>best[0]:best=(s,x,z,dx,dz,w)
        mode='beach'
    if hero and not beach and not street and not hero[5] and hero[4]<45 and not re.search('공원|신사|사원|사찰|궁|성$|박물관|미술관|역$|타워|정원|섬|산$|호수',name):street='try'
    if best is None and street:
        mode='street'
        for x,z,ux,uz,w,c in pts:
            sx,sz,sr=STREETAT.get(name,(0,0,75));d=math.hypot(x-sx,z-sz)
            if d>sr or C(x,z)<1.3 or not(ux or uz):continue
            for q in(1,-1):
                dx,dz=ux*q,uz*q;see=clear(x,z,dx,dz,90);wall=0
                for r in range(4,50,5):
                    for sd in(1,-1):wall+=clear(x+dx*r,z+dz*r,-dz*sd,dx*sd,13)<12
                s=see/45+wall/8-d/40+(.5 if 3<w<11 else 0)-(1.2 if c==2 and w<2.5 else 0)+(1 if c==1 else 0)-(0 if back_(x,z,dx,dz)>9 else .9)
                if best is None or s>best[0]:best=(s,x,z,dx,dz,w)
        if street=='try' and (best is None or best[0]<2.1):best=None
    if best is None and hero:
        mode='hero';hx,hz,hw,hd,hh=hero[:5];P0=heroes[0][1];size=max(math.hypot(hw,hd)*.5,hh*1.05,16);ideal=min(135,size)
        T=[(hx,hz)]+[(P0.exterior.interpolate(f,normalized=True).x,P0.exterior.interpolate(f,normalized=True).y) for f in np.arange(0,1,.09)]
        for x,z,ux,uz,w,c in pts:
            e=P0.distance(Point(x,z))
            if e<6 or e>170 or C(x,z)<2.6:continue
            seen=0;d0_=math.hypot(hx-x,hz-z) or 1
            for tx,tz in T[1:]:
                L=math.hypot(tx-x,tz-z);d=clear(x,z,(tx-x)/L,(tz-z)/L,L+1,1.5);seen+=d>=L-3
            d=math.hypot(hx-x,hz-z);s=2.6*seen/6-1.5*abs(math.log(max(e,3)/ideal))-(1.2 if e<min(hh,60)*.45 else 0)-(0 if back_(x,z,(hx-x)/d0_,(hz-z)/d0_)>9 else .7)+min(C(x,z),8)*.09+(.35 if c==1 else -.15 if c==2 else 0)+min(18,back_(x,z,(hx-x)/d,(hz-z)/d))/18
            if best is None or s>best[0]:best=(s,x,z,(hx-x)/d,(hz-z)/d,w)
    if best is None:
        mode='open'
        for x,z,ux,uz,w,c in pts or [(0,0,1,0,3,2)]:
            for a in np.arange(0,6.28,.4):
                dx,dz=math.cos(a),math.sin(a);s=clear(x,z,dx,dz,90,2)/50-math.hypot(x,z)/40+min(C(x,z),4)*.2
                if best is None or s>best[0]:best=(s,x,z,dx,dz,w)
    _,x,z,dx,dz,w=best;back=max(2,min(18,min(clear(x,z,-dx,-dz,20),back_(x,z,dx,dz) if mode!='street' else 20)-1.5));tilt=4
    if mode=='hero':
        e=max(6,heroes[0][1].distance(Point(x,z))+min(hero[2],hero[3])*.25);tilt=min(33,max(4,math.degrees(math.atan2(hero[4]*.62-1.7,e))*.8))
    return (x,z,dx,dz,back,max(2,min(w,20))),tilt,mode
if __name__=='__main__':
    os.makedirs(OUT,exist_ok=True)
    for k in range(len(P)):
        old=k>=len(P)-220;n=k-(len(P)-220) if old else 220+k
        if (only and n not in only) or (not only and k%N!=I) or not os.path.exists(f'geo/{k}.json') or (not only and os.path.exists(f'{OUT}/{n}.json')):continue
        try:r_=work(k);print(r_[0],r_[1],r_[-2],r_[-1],flush=True)
        except Exception as e:
            import traceback;print('ERR',n,P[k][1],e,traceback.format_exc().splitlines()[-3:],flush=True)
