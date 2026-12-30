import * as T from 'three'

// Local upper envelope of the actual triangles, sampled every 0.5 m.
// The same grid works for PLATEAU, map extrusions and hand-built landmarks.
export function heightField(walls,x,z){
 const N=512,grid=new Float32Array(N*N).fill(-500)
 for(const child of walls){
  const {index,attributes:{position:p}}=child.geometry
  const len=index?index.count:p.count
  for(let i=0;i<len;i+=3){
   const a=index?index.getX(i):i,b=index?index.getX(i+1):i+1,c=index?index.getX(i+2):i+2
   const X=(p.getX(a)-x)*2+255.5,Z=(p.getZ(a)-z)*2+255.5
   const B=(p.getX(b)-p.getX(a))*2,D=(p.getZ(b)-p.getZ(a))*2
   const C=(p.getX(c)-p.getX(a))*2,E=(p.getZ(c)-p.getZ(a))*2
   const det=B*E-D*C
   if(Math.abs(det)<.001)continue
   const l=Math.max(0,Math.ceil(X+Math.min(0,B,C))),r=Math.min(N-1,Math.floor(X+Math.max(0,B,C)))
   const top=Math.max(0,Math.ceil(Z+Math.min(0,D,E))),bottom=Math.min(N-1,Math.floor(Z+Math.max(0,D,E)))
   if(l>r||top>bottom)continue
   const A=p.getY(a),U=p.getY(b)-A,V=p.getY(c)-A
   for(let k=top;k<=bottom;k++)for(let j=l;j<=r;j++){
    const u=((j-X)*E-(k-Z)*C)/det,v=((k-Z)*B-(j-X)*D)/det
    if(u<0||v<0||u+v>1)continue
    const q=k*N+j
    grid[q]=Math.max(grid[q],A+u*U+v*V)
   }
  }
 }
 const data=new Uint16Array(N*N)
 for(let i=0;i<grid.length;i++)data[i]=T.DataUtils.toHalfFloat(grid[i])
 const t=new T.DataTexture(data,N,N,T.RedFormat,T.HalfFloatType)
 t.needsUpdate=true;t.userData={grid}
 return t
}

