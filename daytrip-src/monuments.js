import {detail} from './details.js'
import {landmark} from './landmarks.js'
import {statue} from './figures.js'
// 지도에 덩어리만 있는 상징물은 치수에 맞춘 코드 모형으로 바꾼다.
export function monument(d,ground,out,group){
 const m=build(d,ground,out)
 for(const c of out.casts||[]){const o=statue(c.k);if(!o)continue;o.position.set(...c.p);o.rotation.y=c.yaw;o.scale.setScalar(c.s);if(c.tint)o.material.color.set(c.tint);o.name='statue/'+c.k;group.add(o)}
 return m
}
function build(d,ground,out){
 return detail(d.n,ground,{tri:(a,b,c,col)=>out.tri(a,b,c,col.getHex())},null)||landmark(d,ground,out)
}
