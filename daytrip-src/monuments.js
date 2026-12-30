import {detail} from './details.js'
import {landmark} from './landmarks.js'
// 지도에 덩어리만 있는 상징물은 치수에 맞춘 코드 모형으로 바꾼다.
export function monument(d,ground,out,group){
 return detail(d.n,ground,{tri:(a,b,c,col)=>out.tri(a,b,c,col.getHex())},null)||landmark(d,ground,out)
}
