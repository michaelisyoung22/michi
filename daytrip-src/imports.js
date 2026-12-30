import atlas from './atlas.json' with {type:'json'}
export const cities=atlas.map(a=>a.name),titles=atlas.map(a=>a.title),countries=[...new Set(atlas.map(a=>a.country))],nations=countries.map(c=>atlas.flatMap((a,i)=>a.country===c?[i]:[]))
export function distance(a,b){
 if(!a||!b||!Number.isFinite(a.lat)||!Number.isFinite(b.lat))return Infinity
 return Math.hypot((a.lat-b.lat)*111,(a.lng-b.lng)*111*Math.cos((a.lat+b.lat)*Math.PI/360))
}
export function googleURL(url){
 try{const u=new URL(url);if(u.protocol==='https:'&&/^(?:(?:www\.|maps\.)?google\.(?:com|co\.kr|co\.jp|com\.hk)|maps\.app\.goo\.gl|goo\.gl)$/.test(u.hostname))return u.href}catch{}
 return ''
}
export function coords(raw){
 let url=raw
 try{url=decodeURIComponent(raw)}catch{}
 const match=url.match(/!3d(-?[\d.]+)!4d(-?[\d.]+)/)||url.match(/(?:@|[?&](?:q|query|ll)=|^\s*)(-?\d+\.?\d*)\s*,\s*(-?\d+\.?\d*)/)
 if(!match)return {}
 const lat=Number(match[1]),lng=Number(match[2])
 return Math.abs(lat)<=90&&Math.abs(lng)<=180&&(lat||lng)?{lat,lng}:{}
}
