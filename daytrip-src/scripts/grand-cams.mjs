// grandlist.js의 모형마다 기본 카메라(정면에서 비켜 선 자리)를 계산해 pipeline/grand.json에 적는다.
// pack.py가 이 파일을 읽어 CAM·CLR에 넣는다. 모형을 추가하거나 옮기면 다시 실행한다.
import fs from 'node:fs'
import {L} from '../grandlist.js'
const {sin,cos,PI,max,min,atan,round}=Math,out={}
for(const [name,e] of Object.entries(L)){
 const [x,z]=e.xz,b=e[2],s=e[3],h=e[5]||20,c=e.cam||{},t=b*PI/180
 const [w,l,du,dv]=Array.isArray(s)?[s[0],s[1],s[2]||0,s[3]||0]:[2*(s||20),2*(s||20),0,0]
 const u=du+(c.du||0),v=dv+l/2*(c.back?-1:1)+(c.dv||0)
 const X=x+u*cos(t)+v*sin(t),Z=z+u*sin(t)-v*cos(t)
 const d=c.d??min(175,max(42,max(h*1.12,w*.6)+14)),tilt=c.tilt??round(min(30,max(7,atan(h*.46/d)*180/PI)))
 // [겨냥 x, z, 정면 방위, 바라는 거리, 기본 기울기, 겨냥점 둘레 반경, 높이, 비켜 설 각, 자리 고정 여부, 정면 폭]
 out[name]=[round(X*10)/10,round(Z*10)/10,(b+(c.back?180:0)+360)%360,round(d),tilt,round(c.clr??10),h,c.side??28,c.fix?1:0,round(w)]
}
fs.writeFileSync(new URL('../pipeline/grand.json',import.meta.url),JSON.stringify(out,null,0).replace(/\],/g,'],\n'))
console.log(Object.keys(out).length,'cameras')
