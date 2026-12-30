import * as T from 'three'
import {model} from './streetmodels.js'

// 도착 거리의 차, 사람, 전봇대와 전선, 1층 가게, 간판을 배치한다.
// 도로선은 routes.js(지도), 벽은 화면에 실제로 그려지는 건물 메시의 단면에서 가져온다.
// 물건의 종류와 자리는 추정이다. 상호는 쓰지 않고 업종 이름만 적는다.
const CELL=4,REACH=84
const PAVED=/명동|레드로드|경동시장|수산시장|광장시장|익선동|장외시장|요코초|브로드웨이|센소지|도톤보리|구로몬|신사이바시|상점가|호젠지|코리아타운|쓰텐카쿠|니시키|폰토초|산넨자카|하나미코지|연합시장|지하상가|야시장|압리우|스탠리 마켓/
const LIVELY=/명동|성수동|레드로드|시장|익선동|동대문|더현대|시부야|신주쿠|도쿄역|아키하바라|긴자|롯폰기|브로드웨이|요코초|선샤인|우메다|난바$|쓰텐카쿠|도톤보리|신사이바시|상점가|호젠지|코리아타운|교토 타워|센트럴|몽콕|타이쿤|익청|블루 하우스|압리우|템플 스트리트|스탠리 마켓|캐널시티|하카타역|나카스|하루카스|나카메구로/
const QUIET=/궁$|궁전|한옥|신사|사원|사찰|암사|봉은사|길상사|호압사|센소지|다이시|대사|데라|금각사|은각사|난젠지|비샤몬도|도지$|료안지|덴류지|시텐노지|다이넨부쓰지|도초지|쇼후쿠지|진다이지|고토쿠지|후도손|다이샤쿠텐|만불사|청쑹|수도원|대불|공원|정원|숲$|꿈의숲|식물원|동물원|이궁|별궁|고쇼|산$|타카오|미타케|호수|해변|해바라기|폭포|댐|유적|박물관|미술관|기념관|건축정원|저택|철학의 길|대나무숲|산넨자카|하나미코지|호숫가|습지|타워$|피크|현충|형무소|어촌|유산길|성터|성$|강$|강변|항$|전망대|부두|고전장터|에도|주택박물관|주조|양조장|산장|디즈니|스튜디오|유원지|랜드/
const NOWIRE=/명동|긴자|도쿄역|시부야|롯폰기|더현대|동대문|우메다|하카타역|캐널시티|하나미코지|산넨자카|선샤인|신사이바시|쇼와|황거|메이지|덴진|상점가|브로드웨이|시장/
const LABELS={
 kr:['커피','약국','분식','꽃집','책방','미용실','세탁소','국수','치킨','문구','안경','빵집','사진관','수선','호프','구두공방'],
 jp:['珈琲','くすり','居酒屋','書店','生花','美容室','寿司','そば','食堂','パン','写真','文具','めがね','酒場','喫茶','焼鳥'],
 hk:['茶餐廳','藥房','冰室','麵家','餅店','海味','鐘錶','書局','士多','涼茶','電器','洗衣','五金','眼鏡','燒臘','布行'],
 tw:['珈琲館','藥局','牛肉麵','茶行','書店','花店','豆花','滷味','餅舖','眼鏡','文具','美髮','水果','小吃','布莊','鐘錶'],
 cn:['咖啡','药店','面馆','茶庄','书店','花店','小吃','点心','眼镜','文具','理发','水果','饺子','酒馆','布鞋','照相'],
 en:['CAFE','PHARMACY','BAKERY','BOOKS','FLOWERS','BARBER','DELI','GROCERY','TAILOR','SHOES','BAR','DINER','GALLERY','OPTICIAN','TEA ROOM','GIFTS'],
 fr:['CAFÉ','PHARMACIE','BOULANGERIE','LIBRAIRIE','FLEURS','COIFFEUR','TRAITEUR','ÉPICERIE','TAILLEUR','BRASSERIE','TABAC','PÂTISSERIE','GALERIE','OPTIQUE','SALON DE THÉ','FROMAGERIE'],
 it:['CAFFÈ','FARMACIA','PANETTERIA','LIBRERIA','FIORI','BARBIERE','TRATTORIA','ALIMENTARI','SARTORIA','GELATERIA','TABACCHI','OSTERIA','GALLERIA','OTTICA','VINERIA','CALZATURE'],
 es:['CAFÉ','FARMACIA','PANADERÍA','LIBRERÍA','FLORES','PELUQUERÍA','TAPAS','MERCADO','SASTRERÍA','HELADERÍA','ESTANCO','BODEGA','GALERÍA','ÓPTICA','CHURRERÍA','ZAPATERÍA'],
 de:['CAFÉ','APOTHEKE','BÄCKEREI','BÜCHER','BLUMEN','FRISEUR','IMBISS','FEINKOST','SCHNEIDEREI','EIS','KIOSK','WEINSTUBE','GALERIE','OPTIK','KONDITOREI','SCHUHE'],
 th:['กาแฟ','ร้านยา','ก๋วยเตี๋ยว','หนังสือ','ดอกไม้','ตัดผม','ข้าวแกง','ชา','ผ้าไหม','นวดไทย','ขนม','แว่นตา','ผลไม้','รองเท้า','อาหาร','ถ่ายรูป'],
 vi:['CÀ PHÊ','NHÀ THUỐC','PHỞ','SÁCH','HOA TƯƠI','CẮT TÓC','BÁNH MÌ','TRÀ','VẢI LỤA','BÚN CHẢ','KEM','KÍNH MẮT','TRÁI CÂY','GIÀY','ĂN VẶT','ẢNH'],
 ar:['مقهى','صيدلية','مخبز','كتب','زهور','حلاق','عطور','بهارات','خياط','حلويات','ذهب','مطعم','سجاد','نظارات','شاي','أحذية'],
 ru:['КОФЕ','АПТЕКА','БУЛОЧНАЯ','КНИГИ','ЦВЕТЫ','САЛОН','СТОЛОВАЯ','ПРОДУКТЫ','АТЕЛЬЕ','БЛИНЫ','ЧАЙ','КАФЕ','ГАЛЕРЕЯ','ОПТИКА','ПЕКАРНЯ','ОБУВЬ'],
 tr:['KAHVE','ECZANE','FIRIN','KİTAP','ÇİÇEK','BERBER','LOKANTA','BAKLAVA','TERZİ','LOKUM','ÇAY','KEBAP','GALERİ','GÖZLÜK','HALI','AYAKKABI']
}
const INK_KR=[['#22302a','#f0e8d6'],['#f1ece0','#262422'],['#7d3a22','#f7ead2'],['#1d2026','#f2c14b'],['#e9e4d6','#8d2f22'],['#2d4a63','#f5f2ea'],['#3a2a20','#f3dfb8'],['#d9a12c','#28211a']]
const INK_JP=[['#f4efe2','#1f2430'],['#23304c','#f3efe4'],['#7a231d','#fbeed6'],['#2a211b','#efd9a6'],['#ece5d2','#8c2a1e'],['#2f4a38','#f4eedc'],['#141518','#f4f1ea'],['#d8b25a','#2a1c14']]
const INK_HK=[['#b01f1c','#ffe27a'],['#f3e9cf','#b3211c'],['#0f5a3c','#fdf3cf'],['#1b3f86','#ffffff'],['#f2c22e','#a5161a'],['#16171a','#ffce4a'],['#ffffff','#14643f'],['#7c1a2a','#ffe9b8']]
const INK_EU=[['#1f3a30','#e9d9a8'],['#23262b','#f1ebdc'],['#6b2420','#f2e3c0'],['#f0e9d8','#2a2a2a'],['#24364f','#efe6cf'],['#7b5a2c','#f8efd8'],['#384238','#efe8d4'],['#9a3b2a','#fbf1dc']]
const tongue=(d,name)=>{const c=d.cult,x=d.lng,y=d.lat
 if(LABELS[c])return c
 if(c==='sea')return y>20||y>8&&x>104.5&&x<110?'vi':y>12.9&&y<15&&x<102?'th':'en'
 if(c==='me')return x<30&&y>40?'tr':'ar'
 if(c==='la')return 'es'
 if(c==='eu'){if(x>29&&y>55)return 'ru';if(x>-1&&x<6&&y>43.5&&y<50)return 'fr';if(x>-1.2&&x<.5&&y>50.5)return 'en';if(x>6.6&&x<14&&y<46.2)return 'it';if(x<3.5&&y<44)return 'es';if(x>5.5&&x<18&&y>46.2)return 'de';return 'en'}
 return 'en'}
const LEFT=/영국|호주/,lefty=d=>/jp|hk|in/.test(d.cult)||d.cult==='sea'&&!(d.lng>102.5&&d.lng<109.5&&d.lat>8)||d.cult==='eu'&&d.lat>50.5&&d.lng<.5||d.cult==='us'&&d.lat<0
export function character(d,name){
 const lively=LIVELY.test(name)||/거리|시장|골목|로드|스퀘어|광장|상점가|타운|스트리트|소호|강남역|이태원|가로수길|시암|시먼딩|난징둥루|왕푸징|구시가|람블라|이스티클랄|비아$/.test(name)&&!QUIET.test(name),quiet=!lively&&(QUIET.test(name)||/신궁|대사|묘$|유적|해변|비치|곶|폭포|공원|산토리니|설악|성$|성당|사탑|신전|피라미드|스핑크스/.test(name))
 const poles=/kr|jp|tw|sea|in|la/.test(d.cult)
 return {n:d.n,cult:d.cult,tongue:tongue(d,name),market:/시장|압리우|마켓|야시장|바자르|수크|자갈치|요코초|레이디스|칼릴리|주말|구로몬/.test(name)&&!/센트럴 마켓|첼시/.test(name),left:lefty(d),lively,quiet,paved:PAVED.test(name),wires:poles&&!NOWIRE.test(name)&&!quiet&&!/마리나|오차드|래플스|첨성대|월정교|오도리|나고야역|사카에/.test(name)}
}
export function random(seed){
 let s=Math.imul(seed+77,2654435761)>>>0
 return ()=>{s=s+0x6d2b79f5>>>0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296}
}

// 지면 위 2.2 m에서 건물 메시를 잘라 선분으로 모은다. 지도 윤곽보다 실제 화면의 벽에 정확히 붙는다.
export function slice(walls,cx,cz,ground){
 const cells=new Map()
 let count=0
 for(const o of walls){
  const {index,attributes:{position:p}}=o.geometry,a=p.array,len=index?index.count:p.count
  for(let i=0;i<len;i+=3){
   const A=3*(index?index.array[i]:i),B=3*(index?index.array[i+1]:i+1),C=3*(index?index.array[i+2]:i+2)
   const mx=(a[A]+a[B]+a[C])/3,mz=(a[A+2]+a[B+2]+a[C+2])/3
   const span=Math.max(Math.abs(a[A]-mx),Math.abs(a[B]-mx),Math.abs(a[C]-mx),Math.abs(a[A+2]-mz),Math.abs(a[B+2]-mz),Math.abs(a[C+2]-mz))
   if(Math.max(Math.abs(mx-cx),Math.abs(mz-cz))>REACH+span)continue
   const lo=Math.min(a[A+1],a[B+1],a[C+1]),hi=Math.max(a[A+1],a[B+1],a[C+1])
   const y=ground(mx,mz)+2.2
   if(lo>=y||hi<=y)continue
   const q=[]
   for(const [s,t] of [[A,B],[B,C],[C,A]]){
    if((a[s+1]>y)===(a[t+1]>y))continue
    const f=(y-a[s+1])/(a[t+1]-a[s+1]);q.push(a[s]+(a[t]-a[s])*f,a[s+2]+(a[t+2]-a[s+2])*f)
   }
   if(q.length<4||Math.hypot(q[2]-q[0],q[3]-q[1])<.02)continue
   const seg=[q[0],q[1],q[2],q[3],0]
   count++
   const steps=Math.ceil(Math.hypot(q[2]-q[0],q[3]-q[1])/(CELL*.5)),seen=new Set()
   for(let k=0;k<=steps;k++){
    const key=Math.floor((q[0]+(q[2]-q[0])*k/steps)/CELL)*10000+Math.floor((q[1]+(q[3]-q[1])*k/steps)/CELL)
    if(!seen.has(key)){seen.add(key);(cells.get(key)??cells.set(key,[]).get(key)).push(seg)}
   }
  }
 }
 // 2D 광선이 처음 만나는 벽
 function cast(x,z,dx,dz,far){
  let best=far,hit=null
  const done=new Set()
  for(let d=0;d<=far+CELL;d+=CELL*.45)for(const [ox,oz] of [[0,0],[1,0],[-1,0],[0,1],[0,-1]]){
   const key=(Math.floor((x+dx*d)/CELL)+ox)*10000+Math.floor((z+dz*d)/CELL)+oz
   if(done.has(key))continue
   done.add(key)
   for(const s of cells.get(key)??[]){
    const ex=s[2]-s[0],ez=s[3]-s[1],det=dx*ez-dz*ex
    if(Math.abs(det)<1e-6)continue
    const t=((s[0]-x)*ez-(s[1]-z)*ex)/det,u=((s[0]-x)*dz-(s[1]-z)*dx)/det
    if(t>0&&t<best&&u>=-.002&&u<=1.002){best=t;hit=s}
   }
  }
  if(!hit)return null
  let nx=-(hit[3]-hit[1]),nz=hit[2]-hit[0]
  const l=Math.hypot(nx,nz)*(nx*dx+nz*dz>0?-1:1)
  return {d:best,x:x+dx*best,z:z+dz*best,nx:nx/l,nz:nz/l,kind:hit[4]}
 }
 return {cast,count}
}

export function layout(e,info,roads,field,walls){
 const {n,x:cx,z:cz,fx,fz,back}=e,floor=e.ground,ground=(x,z)=>floor(x,z)+info.lift(x,z),kind=character(info.data,info.name),rnd=random(n)
 const {cult,lively,quiet,paved}=kind,country=cult==='kr'?0:cult==='jp'?1:cult==='hk'?2:3
 const items=[],shops=[],wires=[],taken=[],pick=a=>a[Math.floor(rnd()*a.length)]
 const above=(x,z)=>{
  const i=Math.round((x-cx)*2+255.5),k=Math.round((z-cz)*2+255.5)
  return i<0||k<0||i>511||k>511?99:field[k*512+i]-floor(x,z)
 }
 const clear=(x,z,r)=>{for(const [a,b] of [[0,0],[r,0],[-r,0],[0,r],[0,-r]])if(above(x+a,z+b)>.75)return false;return true}
 const open=(x,z,r)=>taken.every(t=>Math.hypot(t[0]-x,t[1]-z)>t[2]+r)
 // 카메라가 지나는 길과 도착 화면 바로 앞은 비운다.
 const lane=(x,z)=>{const u=(x-cx)*fx+(z-cz)*fz,v=Math.abs((x-cx)*fz-(z-cz)*fx);return [u,v]}
 const passable=(x,z,r,ahead)=>{const [u,v]=lane(x,z);return u<-back-3||u>ahead||v>r+1.1}
 const add=(type,x,z,yaw,color,r,extra={})=>{items.push({type,x,z,yaw,color,y:ground(x,z),...extra});if(r)taken.push([x,z,r])}
 const near=(x,z,r=REACH)=>Math.hypot(x-cx,z-cz)<r
 const lines=roads.filter(r=>r[1]<8&&r[1]!==3).map(r=>{const p=[];for(let i=2;i<r.length;i+=2)p.push([r[i]/10,r[i+1]/10]);return {w:r[0]/10,ped:r[1]>0,p}})
 function walk(line,step,fn,phase=rnd()*(typeof step==='function'?step():step)){
  let left=phase
  for(let i=1;i<line.p.length;i++){
   const [a,b]=line.p[i-1],[c,d]=line.p[i],L=Math.hypot(c-a,d-b)
   if(L<.05)continue
   const ux=(c-a)/L,uz=(d-b)/L
   while(left<L){const x=a+ux*left,z=b+uz*left;if(near(x,z,REACH+20))fn(x,z,ux,uz);left+=typeof step==='function'?step():step}
   left-=L
  }
 }
 // 1. 차. 한국은 우측, 일본과 홍콩은 좌측통행.
 const PAINT=[0xe9e9e6,0x17191c,0x8d9194,0xcfd1d0,0x2a3140,0x5b6064,0xf2f1ec,0x3b3f42,0x6d1d1c,0x23425e]
 const FLEET=[
  [['sedan',5],['suv',4],['hatch',2],['taxi',2,[0xd9792b,0xd8d9d6]],['truck',2,[0xeceae4,0x2d5a94]],['van',1],['bus',.7,[0x2f6db3,0x4b8f3a]],['scooter',1]],
  [['kei',4],['hatch',3],['jpntaxi',2.4,[0x16203c]],['van',2],['sedan',2],['truck',1.6,[0xf0efe9]],['bus',.5,[0xe8e3cf,0x3f7f63]],['scooter',1]],
  [['taxi',5,[0xb3191d]],['sedan',2],['van',2.6],['minibus',1.4,[0xe9dfa9]],['decker',1.5,[0xa8201f,0xd8a61d]],['truck',1.7],['suv',1]],
  [['sedan',4],['hatch',/eu|la/.test(cult)?4:1.5],['suv',cult==='us'?5:2],['taxi',cult==='us'?3:1.3,cult==='us'?[0xe0a91f]:cult==='eu'?[0x1a1b1d,0xe9e6dc]:[0xd8b13a,0x3b8f7a,0xc85a86]],['van',2],['truck',1.1],['scooter',/sea|in|eu|tw/.test(cult)?3.5:.4],['bus',.6,[0xb5332a,0x3a6ea5,0xe7e2d3]]]
 ][country]
 const total=FLEET.reduce((s,f)=>s+f[1],0)
 const choose=big=>{let t=rnd()*total;for(const f of FLEET){t-=f[1];if(t<=0)return big||!/bus|decker/.test(f[0])?f:FLEET[0]}return FLEET[0]}
 let cars=0,stalls=0
 function vehicle(x,z,dx,dz,wide){
  const f=choose(wide),m=model(f[0]),h=m.length/2-.5,r=m.width/2+.1
  if(cars>=46||!near(x,z))return
  for(let q=-h;q<=h+.01;q+=Math.max(.5,h/2)){
   const X=x+dx*q,Z=z+dz*q
   if(!clear(X,Z,r)||!open(X,Z,r)||!passable(X,Z,r+.5,9))return
  }
  cars++
  for(let q=-h;q<=h+.01;q+=Math.max(.5,h/2))taken.push([x+dx*q,z+dz*q,r])
  const Y=(ground(x+dx*h,z+dz*h)+ground(x-dx*h,z-dz*h))/2
  items.push({type:f[0],x,z,y:Y,yaw:Math.atan2(-dz,dx),pitch:Math.atan2(ground(x+dx*h,z+dz*h)-ground(x-dx*h,z-dz*h),2*h),color:f[2]?pick(f[2]):pick(PAINT)})
 }
 const keep=kind.left?-1:1
 for(const line of lines){
  if(line.ped||line.w<5.4||paved)continue
  for(const s of [1,-1])walk(line,()=>(quiet?26:lively?11:15)+rnd()*19,(x,z,ux,uz)=>{
   if(quiet&&Math.hypot(x-cx,z-cz)<24)return
   const dx=ux*s,dz=uz*s,off=line.w*.25*keep
   vehicle(x-dz*off,z+dx*off,dx,dz,line.w>=7)
  })
 }
 if(!paved&&!quiet)for(const line of lines)if(!line.ped&&line.w>=3.4&&line.w<5.4)walk(line,()=>24+rnd()*26,(x,z,ux,uz)=>{
  const s=rnd()<.5?1:-1,off=line.w/2-.75;vehicle(x-uz*off*s,z+ux*off*s,ux*s,uz*s,false)
 })
 // 2. 1층 가게. 벽 세 점이 한 평면일 때만 붙인다. 실제 거리 사진이 있는 벽(kind 2)은 건드리지 않는다.
 const heights=(h,m=.9)=>above(h.x-h.nx*m,h.z-h.nz*m)
 if(!quiet)for(const line of lines){
  if(line.w<1.4)continue
  for(const s of [1,-1])walk(line,4.7,(x,z,ux,uz)=>{
   if(shops.length>=78||!near(x,z,66))return
   const dx=-uz*s,dz=ux*s,ray=q=>walls.cast(x+ux*q,z+uz*q,dx,dz,line.w/2+8)
   const h=ray(0),a=ray(-2),b=ray(2)
   if(!h||!a||!b||h.d<1.2)return
   const flat=t=>Math.abs((t.x-h.x)*h.nx+(t.z-h.z)*h.nz)<.12
   if(!flat(a)||!flat(b)||-(h.nx*dx+h.nz*dz)<.8)return
   const H=heights(h)
   if(H<3.6||!open(h.x,h.z,1.9)||rnd()>(lively?.94:.6))return
   const [u,v]=lane(h.x+h.nx*.7,h.z+h.nz*.7);if(u>-back-2&&u<2&&v<1.5)return
   const tight=u>-70&&u<5&&v<3.4
   shops.push({...h,H,y:Math.min(ground(a.x,a.z),ground(h.x,h.z),ground(b.x,b.z)),label:Math.floor(rnd()*16),ink:Math.floor(rnd()*8),tile:Math.floor(rnd()*12),
    awning:rnd()<(country===2?.6:.4)?Math.floor(rnd()*5):-1,blade:rnd()<(lively?.62:.35)&&!tight,tall:!tight&&H>8&&rnd()<(country===2?.6:lively?.5:.25),bay:rnd(),lobby:!lively&&rnd()<.4})
   taken.push([h.x,h.z,1.9])
  },2)
 }
 // 실외기: 가게 위층
 for(const s of shops)if(s.H>7&&s.bay<.55){
  const floors=Math.min(country===2?6:3,Math.floor((s.H-4)/3.3))
  for(let f=1;f<=floors;f++)if(rnd()<.6)items.push({type:'condenser',x:s.x-s.nz*(1.6-s.bay),z:s.z+s.nx*(1.6-s.bay),y:s.y+.9+f*3.35,yaw:Math.atan2(-s.nz,s.nx),color:0xd9d8d1})
 }
 // 3. 전봇대와 전선. 전선 지중화 구역과 홍콩은 뺀다.
 let poles=0
 if(kind.wires)for(const line of lines){
  if(line.w<3||line.w>13)continue
  let last=null
  const side=rnd()<.5?1:-1
  walk(line,25,(x,z,ux,uz)=>{
   if(poles>=22)return
   let p=null
   for(const o of [line.w/2+.35,line.w/2+.7,line.w/2+.05]){
    const X=x-uz*o*side,Z=z+ux*o*side
    if(near(X,Z)&&clear(X,Z,.3)&&open(X,Z,.35)&&passable(X,Z,.4,7)){p={x:X,z:Z,y:ground(X,Z),ux,uz};break}
   }
   if(!p){last=null;return}
   poles++;add('pole',p.x,p.z,Math.atan2(-uz,ux),0xffffff,.35)
   const [q,r]=[-uz,ux]
   if(last&&Math.hypot(last.x-p.x,last.z-p.z)<36){
    for(const [y,o,R,sag] of [[9.24,-.87,.012,.35],[9.24,0,.012,.38],[9.24,.87,.012,.35],[8.5,-.69,.012,.42],[8.5,.69,.012,.42],[6.05,.1,.034,.55],[5.86,-.08,.024,.7],[5.7,.05,.019,.6]])
     wires.push([last.x-last.uz*o,last.y+y,last.z+last.ux*o,p.x+q*o,p.y+y,p.z+r*o,R,sag])
   }
   for(const s of [1,-1]){
    const a=s*(.35+rnd()*.6),dx=(q*Math.cos(a)+ux*Math.sin(a))*s,dz=(r*Math.cos(a)+uz*Math.sin(a))*s,h=walls.cast(p.x,p.z,dx,dz,line.w+10)
    if(h&&heights(h)>5)for(let k=0;k<2;k++)wires.push([p.x,p.y+5.8+k*.25,p.z,h.x,ground(h.x,h.z)+Math.min(heights(h)-.6,5+k*.5+rnd()),h.z,.014,.35+rnd()*.3])
   }
   last=p
  },4+rnd()*12)
 }
 // 가로등
 for(const line of lines)if(line.w>=7&&!paved){
  let s=1
  walk(line,29,(x,z,ux,uz)=>{
   s=-s;const o=line.w/2+.45,X=x-uz*o*s,Z=z+ux*o*s
   if(near(X,Z)&&clear(X,Z,.25)&&open(X,Z,.4)&&passable(X,Z,.3,6))add('lamp',X,Z,Math.atan2(-ux*-s,uz*s),0xfff3d6,.3)
  },12)
 }
 // 시장 노점
 if(kind.market)for(const line of lines)if(line.ped||line.w<11||paved)for(const s of [1,-1])walk(line,()=>2.9+(rnd()<.2?2.5:0),(x,z,ux,uz)=>{
  const o=Math.max(1.9,Math.min(line.w*.3,3.4))*s,X=x-uz*o,Z=z+ux*o
  if(stalls>=64||!near(X,Z,70)||!clear(X,Z,1)||!open(X,Z,1.1)||!passable(X,Z,1.35,3))return
  stalls++;add('stall',X,Z,Math.atan2(ux*s,uz*s)+Math.PI/2+Math.PI/2,pick([0xb3261e,0x2f6b4a,0x24508a,0xd8a21b,0xc9c4b6,0xa8452f]),1.1)
 })
 // 4. 가게 앞 물건
 for(const s of shops){
  const put=(type,u,o,color,r)=>{
   const x=s.x+s.nx*o-s.nz*u,z=s.z+s.nz*o+s.nx*u
   if(clear(x,z,.12)&&passable(x,z,r,5)&&open(x,z,.05-.0))add(type,x,z,Math.atan2(-s.nz,s.nx),color,0)
  }
  taken.splice(taken.findIndex(t=>t[0]===s.x&&t[1]===s.z),1)
  if(rnd()<.55)put('planter',-1.8,.85,pick([0x5f7a3d,0x47693a,0x7d8a45]),.3)
  if(rnd()<.35)put('planter',1.9,.85,pick([0x5f7a3d,0x47693a]),.3)
  if(country===1&&rnd()<.3)put('vending',2.05,.78,pick([0xf1f1ee,0xb7201d,0x2354a0]),.4)
  if(rnd()<.3)put('board',.8,1.25,0x26302b,.3)
  if(country!==2&&rnd()<.3)put('bicycle',-.9,1.05,pick([0x2c4d6b,0x8a2a22,0xd8d8d2,0x222426]),.3)
  taken.push([s.x,s.z,.8])
 }
 // 광장과 공원: 시선 양옆에 화단, 벤치, 가로등을 놓아 앞마당이 비지 않게 한다.
 const pools=info.data.a.filter(a=>a[0]===2).map(([,r,...h])=>[r,...h]),flat=(r,x,z)=>{let c=false;for(let i=0,n=r.length,j=n-2;i<n;j=i,i+=2){const a=r[i]/10,b=r[i+1]/10,e=r[j]/10,f=r[j+1]/10;if(b>z!==f>z&&x<(e-a)*(z-b)/(f-b)+a)c=!c}return c},wading=(x,z)=>pools.some(([r,...h])=>flat(r,x,z)&&!h.some(q=>flat(q,x,z)))
 const drive=(x,z,m)=>lines.some(l=>!l.ped&&l.p.some(([a,b],i)=>{if(!i)return false;const [e,f]=l.p[i-1],dx=a-e,dz=b-f,t=Math.max(0,Math.min(1,((x-e)*dx+(z-f)*dz)/(dx*dx+dz*dz||1)));return Math.hypot(e+dx*t-x,f+dz*t-z)<l.w/2+m}))
 if(/hero|open/.test(info.data.mode)&&!kind.market){
  const BLOOM=[0xd8453a,0xe9b23a,0xe7e2d6,0xc75a8a,0x8a62b0],bloom=pick(BLOOM),yaw=Math.atan2(-fz,fx)
  const set=(type,u,v,a,color,r)=>{const X=cx+fx*u-fz*v,Z=cz+fz*u+fx*v;if(!clear(X,Z,r)||!open(X,Z,r)||wading(X,Z)||drive(X,Z,r+.3)||!near(X,Z,75))return false;add(type,X,Z,a,color,r);return true}
  for(const s of [1,-1])for(let i=0;i<8;i++){
   const u=6+i*8.2,v=s*(4.4+u*.13)
   set('bed',u,v,yaw,bloom,1.5);set('bench',u+4.1,v+s*.2,yaw+s*Math.PI/2,0xffffff,.8)
   if(i%2)set('lamp',u+2.4,v+s*1.1,yaw+(s>0?Math.PI/2:-Math.PI/2),0xfff3d6,.3)
  }
  for(let i=0;i<46;i++){const u=5+rnd()*62,v=(rnd()<.5?1:-1)*(8+u*.2+rnd()*22);set('bush',u,v,rnd()*6.28,pick(BLOOM),1.2)}
 }
 // 5. 사람. 가게가 많은 거리일수록 촘촘하게, 둘씩 걷기도 한다.
 const COAT=[0x2b2e35,0x6f665a,0xb9a98d,0x3e4b3c,0x8b8f94,0x1c1d20,0xd9d3c6,0x59382c,0x31465f,0x7b2e2b,0xa48f6b,0x4e4a55]
 let people=0
 const limit=lively?150:quiet?60:80
 function pedestrian(x,z,dx,dz,still){
  if(wading(x,z))return false
  if(people>=limit||!near(x,z,72)||!clear(x,z,.3)||!open(x,z,.36)||!passable(x,z,.55,8))return false
  people++;add(still?pick(['standA','standB','standC']):pick(['walkA','walkB','walkC','walkD']),x,z,Math.atan2(-dz,dx)+(rnd()-.5)*.3,pick(COAT),.3,{size:.94+rnd()*.12});return true
 }
 for(const line of lines){
  const foot=line.w<3.4||paved||line.ped
  walk(line,()=>(lively?1.5:quiet?5.5:4.6)+rnd()*(lively?3.4:9),(x,z,ux,uz)=>{
   const s=rnd()<.5?1:-1,o=foot?(rnd()-.5)*Math.max(1.6,line.w):(line.w/2+.25+rnd()*1.25)*s,d=rnd()<.5?1:-1
   const X=x-uz*o,Z=z+ux*o
   if(pedestrian(X,Z,ux*d,uz*d,rnd()<.16)&&rnd()<.38)pedestrian(X-uz*.62,Z+ux*.62,ux*d,uz*d,false)
  })
 }
 if([0,34,38].includes(n)||/hero|open/.test(info.data.mode))for(let i=0;i<70;i++){
  const u=7+rnd()*46,v=(rnd()-.5)*(14+u*.75),X=cx+fx*u-fz*v,Z=cz+fz*u+fx*v,a=rnd()*6.28
  if(pedestrian(X,Z,Math.cos(a),Math.sin(a),rnd()<.45)&&rnd()<.5)pedestrian(X+.62*Math.sin(a),Z-.62*Math.cos(a),Math.cos(a),Math.sin(a),false)
 }
 if(info.data.mode==='beach'){const sea=info.data.lev??-99
  const dry=(X,Z)=>floor(X,Z)>sea+.35&&floor(X,Z)<sea+7
  let shades=0
  for(let r=0;r<9;r++)for(let j=-9;j<=9;j++){const u=9+r*5.5,v=j*5+(r%2)*2.5,X=cx+fx*u-fz*v+(rnd()-.5)*1.4,Z=cz+fz*u+fx*v+(rnd()-.5)*1.4;if(shades>=70||rnd()<.3||Math.abs(v)<3||!dry(X,Z)||!clear(X,Z,1.5)||!open(X,Z,1.4))continue;shades++;add('parasol',X,Z,Math.atan2(-fz,fx)+(rnd()-.5)*.4,pick([0xc8392c,0x2f7fb8,0xe9b52f,0x2f8f6a,0xe07a35]),1.5)}
  for(let i=0;i<110;i++){const u=6+rnd()*60,v=(rnd()-.5)*(16+u*1.2),X=cx+fx*u-fz*v,Z=cz+fz*u+fx*v,a=rnd()*6.28;if(floor(X,Z)>sea+.08&&floor(X,Z)<sea+7)pedestrian(X,Z,Math.cos(a),Math.sin(a),rnd()<.4)}
 }
 return {kind,items,shops,wires,counts:{cars,people,poles,shops:shops.length,wires:wires.length}}
}

const lettering={}
function signs(lang,cult){
 const id=lang+cult;if(lettering[id])return lettering[id]
 const INK=cult==='kr'?INK_KR:cult==='jp'?INK_JP:/hk|tw|cn/.test(cult)?INK_HK:INK_EU,words=LABELS[lang],cjk=/kr|jp|hk|tw|cn/.test(lang)
 const c=document.createElement('canvas');c.width=1024;c.height=2048
 const g=c.getContext('2d'),font=s=>'700 '+s+'px '+({kr:'"Noto Sans KR","Apple SD Gothic Neo","Malgun Gothic",',jp:'"Noto Sans JP","Hiragino Sans","Yu Gothic",',hk:'"Noto Sans HK","PingFang HK","Microsoft JhengHei",',tw:'"Noto Sans TC","PingFang TC",',cn:'"Noto Sans SC","PingFang SC",'}[lang]||'Georgia,"Times New Roman",')+'"Noto Sans CJK KR",sans-serif'
 g.textAlign='center';g.textBaseline='middle'
 words.forEach((t,i)=>{
  const [bg,ink]=INK[(i*5+(i>>3))%8],x=i%2*512,y=(i>>1)*128
  g.fillStyle=bg;g.fillRect(x,y,512,128);g.fillStyle='rgba(0,0,0,.16)';g.fillRect(x,y+118,512,10)
  g.fillStyle=ink;g.font=font(cjk?82:64);g.fillText(cjk?[...t].join('\u200a'):t,x+256,y+66,460)
  const X=i%8*128,Y=1024+(i>>3)*512,[b2,i2]=INK[(i*3+2)%8]
  g.fillStyle=b2;g.fillRect(X,Y,128,512);g.strokeStyle='rgba(255,255,255,.35)';g.lineWidth=5;g.strokeRect(X+5,Y+5,118,502);g.fillStyle=i2
  if(cjk){const chars=[...t],step=Math.min(112,440/chars.length);g.font=font(Math.min(94,step*.86));chars.forEach((ch,j)=>g.fillText(ch,X+64,Y+256+(j-(chars.length-1)/2)*step,112))}
  else{g.save();g.translate(X+64,Y+256);g.rotate(Math.PI/2);g.font=font(74);g.fillText(t,0,4,460);g.restore()}
 })
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8
 return lettering[id]=t
}
function sheet(){
 const pos=[],uv=[],col=[],k=new T.Color()
 function quad(a,b,c,d,color=0xffffff,[u,v,U,V]=[0,0,1,1]){
  k.set(color)
  for(const [p,s,t] of [[a,u,v],[b,U,v],[c,U,V],[a,u,v],[c,U,V],[d,u,V]]){pos.push(...p);uv.push(s,t);col.push(k.r,k.g,k.b)}
 }
 function mesh(material){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('color',new T.Float32BufferAttribute(col,3))
  g.computeVertexNormals();return new T.Mesh(g,material)
 }
 return {quad,mesh,get size(){return pos.length}}
}
export function streetscape(plan,{night}){
 const group=new T.Group();group.name='Streetscape'
 const {kind,items,shops,wires}=plan,own=[]
 const make=m=>{own.push(m);return m}
 const gloss=make(new T.MeshPhongMaterial({vertexColors:true,specular:0x8a8a88,shininess:70,side:T.DoubleSide}))
 const matte=make(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}))
 const head=make(new T.MeshBasicMaterial({color:0xffffff}))
 const byType={}
 for(const i of items)(byType[i.type]??=[]).push(i)
 const o=new T.Object3D(),tint=new T.Color();o.rotation.order='YZX'
 for(const [type,list] of Object.entries(byType)){
  const m=model(type),auto=m.length>1.8
  for(const [geo,colored] of [[m.paint,true],[m.fixed,false]]){
   if(!geo)continue
   const mesh=new T.InstancedMesh(geo,type==='lamp'&&colored?head:auto?gloss:matte,list.length)
   list.forEach((it,j)=>{
    o.position.set(it.x,it.y,it.z);o.rotation.set(0,it.yaw,it.pitch||0);o.scale.setScalar(it.size||1);o.updateMatrix()
    mesh.setMatrixAt(j,o.matrix);if(colored)mesh.setColorAt(j,tint.set(it.color))
   })
   mesh.castShadow=type!=='condenser';mesh.receiveShadow=true;mesh.name='street/'+type;mesh.frustumCulled=false
   group.add(mesh)
  }
 }
 const solid=sheet(),print=sheet(),spill=sheet(),country=kind.cult==='hk'?2:0
 for(const s of shops){
  const p=(u,y,d)=>[s.x+s.nx*d+s.nz*u,s.y+y,s.z+s.nz*d-s.nx*u]
  // 벽 좌표계의 상자: u 가로, y 높이, d 벽에서 나온 거리
  const box=(u,U,y,Y,d,D,c,front=true)=>{
   if(front)solid.quad(p(u,y,D),p(U,y,D),p(U,Y,D),p(u,Y,D),c)
   solid.quad(p(u,Y,D),p(U,Y,D),p(U,Y,d),p(u,Y,d),c);solid.quad(p(u,y,d),p(U,y,d),p(U,y,D),p(u,y,D),c)
   solid.quad(p(u,y,d),p(u,y,D),p(u,Y,D),p(u,Y,d),c);solid.quad(p(U,y,D),p(U,y,d),p(U,Y,d),p(U,Y,D),c)
  }
  const W=2.1,i=s.label,U=i%2*.5,V=1-((i>>1)+1)/16
  if(!s.lobby){box(-W,W,3.04,3.56,.02,.2,0x24211f);print.quad(p(-W+.05,3.07,.21),p(W-.05,3.07,.21),p(W-.05,3.53,.21),p(-W+.05,3.53,.21),0xffffff,[U+.002,V+.001,U+.498,V+.0615])}
  const vertical=(k,y,Y,d,D,u)=>{
   const X=(k%8)/8,Yy=(k>>3?0:.25),t=[X+.002,Yy+.001,X+.123,Yy+.249]
   print.quad(p(u-.09,y,d),p(u-.09,y,D),p(u-.09,Y,D),p(u-.09,Y,d),0xffffff,t);print.quad(p(u+.09,y,D),p(u+.09,y,d),p(u+.09,Y,d),p(u+.09,Y,D),0xffffff,t)
   box(u-.085,u+.085,y,Y,d,D,0x2b2b2b);for(const h of [y+.15,Y-.2])box(u-.02,u+.02,h,h+.04,0,d,0x3a3a3a)
  }
  if(s.tall)vertical((i+5)%16,4.4,Math.min(s.H-.4,country===2?10.4:8),.22,country===2?1.5:1.02,1.7)
  else if(s.blade&&!s.lobby){const k=(i+3)%16;vertical(k,3.55,5.3,.2,.64,-1.8)}
  if(!s.lobby)spill.quad(p(-W,.06,.4),p(W,.06,.4),p(W+1,.06,4.2),p(-W-1,.06,4.2),0xffffff)
 }
 const cable=sheet()
 for(const [x,y,z,X,Y,Z,r,sag] of wires){
  const N=9,l=Math.hypot(X-x,Z-z)||1,nx=-(Z-z)/l*r,nz=(X-x)/l*r,at=t=>[x+(X-x)*t,y+(Y-y)*t-sag*4*t*(1-t),z+(Z-z)*t]
  for(let i=0;i<N;i++){
   const a=at(i/N),b=at((i+1)/N),q=(p,s,h)=>[p[0]+nx*s,p[1]+h*r,p[2]+nz*s]
   cable.quad(q(a,-1,-.6),q(b,-1,-.6),q(b,0,1),q(a,0,1));cable.quad(q(a,1,-.6),q(b,1,-.6),q(b,0,1),q(a,0,1));cable.quad(q(a,-1,-.6),q(b,-1,-.6),q(b,1,-.6),q(a,1,-.6))
  }
 }
 const shine=[]
 if(solid.size){
  const m=solid.mesh(matte);m.castShadow=m.receiveShadow=true;group.add(m)
  if(print.size){
   const face=make(new T.MeshLambertMaterial({map:signs(kind.tongue,kind.cult),emissiveMap:signs(kind.tongue,kind.cult),emissive:0xffffff,side:T.DoubleSide}))
   shine.push([face,.12,.95]);const f=print.mesh(face);f.receiveShadow=true;group.add(f)
  }
  if(spill.size){
   const pool=make(new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3,side:T.DoubleSide,uniforms:{level:night},
    vertexShader:'varying vec2 q;void main(){q=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'varying vec2 q;uniform float level;void main(){float a=pow(1.-q.y,2.2)*smoothstep(0.,.25,q.x)*smoothstep(1.,.75,q.x);gl_FragColor=vec4(vec3(1.,.62,.3)*a*(.03+.42*level),1.);}'}))
   group.add(spill.mesh(pool))
  }
 }
 if(cable.size){const m=cable.mesh(make(new T.MeshBasicMaterial({color:0x17181a,side:T.DoubleSide})));m.castShadow=false;group.add(m)}
 function light(v){for(const [m,day,dark] of shine)m.emissiveIntensity=T.MathUtils.lerp(day,dark,v);head.color.setRGB(...(v>.4?[2.2,1.75,1.15]:[.8,.8,.77]))}
 function dispose(){
  group.removeFromParent()
  // 부재 형상은 모듈 캐시가 갖고 있으므로 인스턴스 버퍼만 버린다.
  group.traverse(m=>{if(m.isInstancedMesh)m.dispose();else m.geometry?.dispose()})
  own.forEach(m=>m.dispose())
 }
 return {group,light,dispose,counts:plan.counts}
}
