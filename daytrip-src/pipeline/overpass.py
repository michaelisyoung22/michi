# list.txt 의 지점마다 OSM 건물·도로·물·나무를 받아 geo/<k>.json 로 저장 (이미 있으면 건너뜀)
import json,math,os,sys,time,urllib.request,urllib.parse,threading,queue
P=[];city=None
for l in open('list.txt'):
    l=l.strip()
    if not l:continue
    if l[0] in '@+':city=l;continue
    a=l.split(';');P.append((city,a[0],a[1],float(a[2]),float(a[3])))
R=json.load(open('regions0.json'));n=0
for ci,c in enumerate(R[:6]):
    for p in c[:[40,71,29,34,25,21][ci]]:P.append((f'={ci}',p['name'],p['district'],p['lat'],p['lng']));n+=1
assert n==220
Q=queue.PriorityQueue();N0=len(P)-220;FIRST={N0+24,N0+48,N0+125,N0,N0+43}
for k in range(len(P)):
    if not os.path.exists(f'geo/{k}.json'):Q.put((0 if k in FIRST else 1+(k*7%50)/50,k,0))
H=['https://overpass.kumi.systems/api/interpreter','https://overpass.private.coffee/api/interpreter','https://maps.mail.ru/osm/tools/overpass/api/interpreter']
def box(la,lo,x,z):
    a=z/111320;b=x/(111320*math.cos(math.radians(la)));return f'{la-a:.6f},{lo-b:.6f},{la+a:.6f},{lo+b:.6f}'
def run(h):
    miss=0
    while miss<40:
        try:pr,k,t=Q.get(timeout=3)
        except queue.Empty:return
        c,n,d,la,lo=P[k];b=box(la,lo,310,210);f=box(la,lo,1300,1300)
        q=f'''[out:json][timeout:60];(way["building"]({b});relation["building"]({b});way["building:part"]({b});relation["building:part"]({b}););out body geom;
way["highway"]({box(la,lo,320,220)});out body geom;
(way["natural"~"water|coastline|beach"]({b});relation["natural"="water"]({b});way["waterway"]({b});way["leisure"~"park|garden|pitch"]({b});way["landuse"~"grass|forest|recreation_ground"]({b});way["natural"~"wood|grassland|scrub"]({b});way["barrier"="city_wall"]({b});way["railway"~"rail|light_rail|subway|tram"]({b});way["man_made"~"bridge|pier|tower"]({b}););out body geom;
node["natural"="tree"]({b});out skel;node["man_made"~"tower|obelisk"]({b});out body;
way["building"]({f})["height"];out tags bb 1500;way["building"]({f})["building:levels"];out tags bb 2500;way["building"]({f});out ids bb 3500;'''
        try:
            r=urllib.request.Request(h,data=urllib.parse.urlencode({'data':q}).encode(),headers={'User-Agent':'osm-extract/1.0'})
            j=json.load(urllib.request.urlopen(r,timeout=75))
            if j.get('remark') and 'error' in j['remark']:raise Exception(j['remark'][:80])
            j.update(name=n,city=c,district=d,lat=la,lng=lo);json.dump(j,open(f'geo/{k}.tmp','w'));os.rename(f'geo/{k}.tmp',f'geo/{k}.json');miss=0
            print(k,n,len(j['elements']),h[8:20],flush=True)
        except Exception as e:
            miss+=1;print('fail',k,h[8:20],str(e)[:90],flush=True)
            if t<6:Q.put((pr+1,k,t+1))
            time.sleep(min(60,8*miss))
        time.sleep(1.2)
T=[threading.Thread(target=run,args=(h,)) for h in [H[0],H[1],H[2],H[2],H[2]]]
[t.start() for t in T];[t.join() for t in T];print('left',sum(not os.path.exists(f'geo/{k}.json') for k in range(len(P))))
