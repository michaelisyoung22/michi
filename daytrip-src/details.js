import * as T from 'three'

// Local coordinates in metres. Only replace the mapped parts of the focal structure.
export function detail(n,ground,mesh,photo){
 const specs={
  140:[-3,-5,58],3:[2,0,237],41:[1,6,634],43:[4,1,333],203:[-2,-1,234]
 }[n]
 if(!specs)return
 const [X,Z,height]=specs,Y=ground(X,Z)
 const point=([x,y,z])=>[x+X,y+Y,z+Z]
 function quad(a,b,c,d,col){
  const color=new T.Color(col)
  mesh.tri(point(a),point(b),point(c),color)
  mesh.tri(point(a),point(c),point(d),color)
 }
 function shaft(x,z,lo,hi,r,R,col,N=24){
  const p=(i,y,w)=>[x+Math.sin(i*Math.PI*2/N)*w,y,z+Math.cos(i*Math.PI*2/N)*w]
  for(let i=0;i<N;i++){
   quad(p(i,lo,r),p(i+1,lo,r),p(i+1,hi,R),p(i,hi,R),col)
   if(R)mesh.tri(point(p(i,hi,R)),point(p(i+1,hi,R)),point([x,hi,z]),new T.Color(col))
  }
 }
 function box(x,y,z,w,h,d,col){
  const v=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>[x+a*w/2,y,z+b*d/2])
  const t=v.map(([a,b,c])=>[a,b+h,c])
  for(let i=0;i<4;i++){const j=(i+1)%4;quad(v[i],v[j],t[j],t[i],col)}
  quad(...t,col)
 }
 const white=0xeee9dc,red=0xb43921,dark=0x233843,gold=0xd69f39
 if(n===3){
  shaft(0,0,0,110,6,4.1,white)
  for(const [a,b,r,R,col] of [[44,49,6,5,red],[83,88,5,12,white],[88,92,12,12,0xa4abb0],[92,99,12,13,dark],[99,102,13,13,white],[102,106,12,10,dark],[106,111,11,7,white],[111,115,7,4,red],[115,136,3.6,2.7,white]])shaft(0,0,a,b,r,R,col)
  for(let j=0;j<12;j++)shaft(0,0,136+j*8.4,144.4+j*8.4,2.6-j*.2,2.4-j*.2,j%2?white:red,10)
  for(let i=0;i<36;i++)shaft(12*Math.sin(i*.174533),12*Math.cos(i*.174533),92,100,.15,.15,white,4)
 }else if(n===41||n===43){
  const tokyo=n===43,L=tokyo?4:3
  const levels=tokyo?[[0,63],[57,34],[120,16],[150,12],[205,8],[250,5]]:[[0,39],[85,32],[190,22],[300,17],[350,14],[450,11],[500,8]]
  function beam(a,b,r,col){
   const A=new T.Vector3(...a),B=new T.Vector3(...b),v=B.clone().sub(A).normalize()
   const u=new T.Vector3(-v.z,0,v.x).normalize().multiplyScalar(r)
   if(!u.length())u.set(r,0,0)
   const w=u.clone().cross(v)
   for(const vec of [u,w])quad(A.clone().add(vec).toArray(),A.clone().sub(vec).toArray(),B.clone().sub(vec).toArray(),B.clone().add(vec).toArray(),col)
  }
  const p=(j,y,r)=>[Math.sin(j*2*Math.PI/L+.785)*r,y,Math.cos(j*2*Math.PI/L+.785)*r]
  for(let i=1;i<levels.length;i++){
   const [lo,r]=levels[i-1],[hi,R]=levels[i]
   for(let j=0;j<L;j++){
    beam(p(j,lo,r),p(j,hi,R),2.1,tokyo?red:white)
    for(let k=0;k<6;k++){
     const q=(j,f)=>p(j,lo+(hi-lo)*f/6,r+(R-r)*f/6)
     const color=tokyo&&i!==2?red:white
     beam(q(j,k),q(j+1,k+1),.65,color);beam(q(j+1,k),q(j,k+1),.62,color)
     beam(q(j,k),q(j+1,k),.7,color)
    }
   }
  }
  const start=levels.at(-1)[0]
  shaft(0,0,0,start,6,3,white)
  for(const [a,w] of tokyo?[[145,20],[246,8]]:[[340,23],[445,17]]){
   shaft(0,0,a-15,a,w*.56,w,white);shaft(0,0,a,a+9,w,w,dark);shaft(0,0,a+9,a+11,w,w,white)
  }
  for(let i=0;i<10;i++)shaft(0,0,start+(height-start)*i/10,start+(height-start)*(i+1)/10,4-i*.38,3.62-i*.38,tokyo&&i%2?red:white)
 }else if(n===203){
  shaft(0,0,0,123,21,21,0x497182,3)
  for(let i=0;i<40;i++)shaft(0,0,i*3.1,i*3.1+.32,21.3,21.3,white,3)
  shaft(0,0,123,132,22,22,0x284758,3);shaft(0,0,132,234,2,.2,white)
 }else{
  const castle=n===140,hall=n===40
  const roof=castle?0x34695d:0x343c47
  if(castle){
   // Tapered coursed masonry under the keep.
   const stones=[0x878278,0x736e65,0x8e8d88,0x776f68,0x6b675f]
   for(let row=0;row<17;row++){
    const q=(17-row)/17,w=22+4*q*q,d=17+4*q*q,y=row-4
    for(const side of [-1,1]){
     for(let j=0;j<22;j++)box(w*((j+.5)/11-1),y,side*d,2*w/22-.035,.968,.48,stones[(j*7+row*3+j*row)%5])
     for(let j=0;j<17;j++)box(w*side,y,d*((j+.5)/8.5-1),.48,.968,2*d/17-.035,stones[(j*3+row*2)%5])
    }
   }
   box(0,-4,0,43.7,17,33.7,0x37342e)
   box(0,12.81,0,44.4,.22,34.4,0x897c6b)
  }else box(0,-2,0,hall?55:42,5,hall?54:33,0x968975)
  if(n===0){
   // Geunjeongjeon: double stone terrace, stair flights and balustrades.
   for(let level=0;level<2;level++){
    const y=level*1.5,w=49-level*6,d=39-level*5
    box(0,y-1,0,w,2.45,d,0xb1a69a)
    box(0,y+1.34,0,w+.6,.24,d+.6,0xe1d8c9)
    for(const side of [-1,1]){
     for(let j=-11;j<=11;j++){
      if(Math.abs(j)<3)continue
      const x=j*w/22,z=d/2*side
      box(x,y+1.48,z,.35,1.42,.35,0xeee6d7)
      shaft(x,z,y+2.87,y+3.22,.29,.06,0xdcd2c0,6)
     }
     for(const x of [-1,1]){
      box(x*(w/4+2),y+2.58,d/2*side,w/2-4,.24,.35,0xddd3c5)
      box(x*w/2,y+2.58,0,.32,.24,d,0xddd3c5)
     }
     for(let j=-8;j<9;j++)box(w/2*side,y+1.46,j*d/18,.36,1.35,.36,0xebe0d2)
     for(let j=0;j<9;j++)box(0,y-1,side*(d/2+j*.36),8.3,2.6-j*.18,.4,0xdacfc0)
    }
   }
   for(let j=0;j<12;j++)for(const x of [-1,1]){
    const z=26+j*3.6
    box(x*6.6,-.4,z,.8,1.56,.36,0xc8bdac)
    box(x*6.6,0,z,1.08,.26,.64,0xe2d8c9)
   }
  }
  const layers=castle?5:hall?1:2
  for(let i=0;i<layers;i++){
   const w=castle?37-i*5:hall?44:30-i*6,d=castle?w*.82:hall?40:22-i*5
   const y=castle?13+i*8:3+i*9,h=hall?14:castle?5:6
   box(0,y,0,w,h,d,castle?white:0x75281c)
   for(const side of [-1,1]){
    if(photo){
     const z=side*(d/2+.26),x=w*side/2
     photo.paint(point([-x,y,z]),point([x,y,z]),point([x,y+h,z]),point([-x,y+h,z]),castle?Number(i===4):i)
    }
    const bays=castle?8:7
    for(let j=0;j<bays;j++){
     const x=w*((j+.5)/bays-.5)
     box(x,y+.6,side*d/2,w/bays*.78,h*.72,.25,castle?dark:0x315043)
     if(!castle)for(let k=-2;k<=2;k++)box(x+k*w/bays*.14,y+.6,side*(d/2+.16),.075,h*.72,.14,0xa49168)
    }
    for(let j=0;j<6;j++){
     const z=d*((j+.5)/6-.5)
     box(side*w/2,y+.62,z,.25,h*.64,d*.107,castle?dark:0x314539)
     for(let k=-2;k<=2;k++)box(side*(w/2+.16),y+.6,z+k*d*.019,.12,h*.68,.086,castle?white:0xab8058)
     if(!castle)shaft(side*(w/2+.83),z-d/12,y,y+h,.35,.32,red,9)
    }
    if(!castle)for(let j=0;j<=bays;j++)shaft(w*(j/bays-.5),side*(d/2+.9),y,y+h,.38,.32,red,8)
   }
   box(0,y+h-.86,0,w+3,.89,d+3,castle?gold:0x31776a)
   if(castle){
    for(const side of [-1,1]){
     box(0,y+.15,side*(d/2+.54),w,.26,.9,dark)
     for(let j=0;j<=16;j++)box(w*(j/16-.5),y+.27,side*(d/2+.9),.09,1,.09,gold)
     box(0,y+1.21,side*(d/2+.9),w+.19,.11,.11,gold)
    }
   }
   if(!castle){
    for(let j=-15;j<=15;j++){
     box(j*w/31,y+h-.7,d/2+1.1,.45,.68,1.9,0x276f68)
     box(j*w/31,y+h-.25,d/2+1.7,.39,.32,2.2,0xba5632)
    }
    box(0,y+h-1.75,d/2+1.3,4.5,1.7,.22,0x292120)
    for(let j=-1;j<=1;j++)box(j*1.19,y+h-1.45,d/2+1.43,.59,.93,.05,0xcb9a49)
   }
   const base=y+h,peak=hall?14:castle?4:6
   function eaves(side,t,f){
    const W=w/2+4,D=d/2+4
    return [t*(W-f*D*.74),base+peak*f*f+Math.pow(t,4)*(1-f)*1.65,side*D*(1-f)]
   }
   for(const side of [-1,1])for(let k=0;k<7;k++){
    const f=k/7,g=(k+1)/7
    for(let j=-32;j<32;j++){
     const a=j/32,b=(j+1)/32
     quad(eaves(side,a,f),eaves(side,b,f),eaves(side,b,g),eaves(side,a,g),j%2?roof:castle?0x407769:0x414c54)
    }
    quad(eaves(1,side,f),eaves(-1,side,f),eaves(-1,side,g),eaves(1,side,g),roof)
   }
   box(0,base+peak,0,w*.65,.5,.8,castle?gold:roof)
  }
 }
 return {X,Z,height,top:Y+height,skip:(x,z,h)=>Math.hypot(x-X,z-Z)<(n===3?5:10)&&(h>22||![3,41,43].includes(n))}
}
