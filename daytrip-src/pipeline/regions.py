# list.txt + 12.0 목록 → regions.json(도시별 지점, n 포함), atlas.json(도시와 나라)
import json,os
R=json.load(open('/home/user/build/regions0.json'));n=0
for c in R:
    for p in c:p['n']=n;n+=1
A=[dict(name=a,title=b,country=c) for a,b,c in [('서울','SEOUL','대한민국'),('도쿄','TOKYO','일본'),('홍콩','HONG KONG','홍콩'),('오사카','OSAKA','일본'),('교토','KYOTO','일본'),('후쿠오카','FUKUOKA','일본')]]
def local(n,name):
    f=f'public/d/{n}.json'
    if os.path.exists(f):
        h=json.load(open(f)).get('hero')
        if h and h[5] and json.load(open(f)).get('mode')=='hero':return h[5]
    return name
cur=None
for l in open('pipeline/list.txt'):
    l=l.strip()
    if not l:continue
    if l[0]=='+':cur=[a['name'] for a in A].index(l[1:]);continue
    if l[0]=='@':
        a=l[1:].split('|');cur=len(A);A.append(dict(name=a[0],title=a[1],country=a[2]));R.append([]);continue
    a=l.split(';');R[cur].append(dict(district=a[1],name=a[0],local=local(n,a[0]),lat=float(a[2]),lng=float(a[3]),n=n));n+=1
json.dump(R,open('regions.json','w'),ensure_ascii=False,separators=(',',':'));json.dump(A,open('atlas.json','w'),ensure_ascii=False,indent=0)
C=[];[C.append(a['country']) for a in A if a['country'] not in C];print(n,len(R),len(C),C)
