// 12.0의 대형 모듈을 장소별 원자료(raw)와 공용 재질(public/t)로 나눈다. 한 번만 실행했다.
import fs from 'fs'
const out=process.argv[2],D=process.cwd()+'/'
const load=async f=>(await import(D+f+'.js')).default
const put=(p,u)=>{const b=Buffer.from(u.split(',')[1],'base64'),x=/image\/(\w+)/.exec(u)[1];fs.writeFileSync(p+'.'+x,b);return p.split('/').pop()+'.'+x}
const keys={a:'atlas',d:'distance',s:'stripes',w:'solid',g:'plateau',h:'hk',f:'fieldPhotos',p:'photoBank',x:'spheres',v:'streets9',k:'traffic'}
const all=Array.from({length:220},()=>({}))
for(const [k,f] of Object.entries(keys)){const m=await load(f);for(let n=0;n<220;n++)if(m[n]&&!(Array.isArray(m[n])&&!m[n].length))all[n][k]=m[n]}
all[0].q=await load('palaceData')
all.forEach((v,n)=>fs.writeFileSync(`${out}/${n}.json`,JSON.stringify(v)))
const s=await load('samples'),r=await load('relief'),names={}
for(const [k,u] of Object.entries(s))names[k]=put('public/t/'+k,u)
const rel=r.map((u,i)=>typeof u==='string'?put('public/t/relief'+i,u):u)
const sky=await load('skydome');console.log(typeof sky,JSON.stringify(sky).slice(0,80))
if(typeof sky==='string')console.log(put('public/t/skydome',sky))
const mat=await load('materials');console.log(Array.isArray(mat),Object.keys(mat),Object.values(mat).map(v=>String(v).slice(0,40)))
console.log(names,rel)
