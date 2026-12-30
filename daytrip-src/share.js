import {googleURL,coords,distance} from './imports.js'
import regions from './regions.json' with {type:'json'}

export function sharedPlace(text,expanded,active){
 const urls=String(text).match(/https:\/\/[^\s]+/g)||[]
 const link=urls.map(googleURL).find(Boolean)
 if(!link)return null
 const url=googleURL(expanded)||link, u=new URL(url)
 if(!/^(maps\.app\.goo\.gl|maps\.google\.|goo\.gl)/.test(u.hostname)&&!u.pathname.startsWith('/maps'))return null
 const query=u.searchParams.get('q')||u.searchParams.get('query')||''
 let path=u.pathname.match(/\/place\/([^/]+)/)?.[1]||''
 try{path=decodeURIComponent(path.replaceAll('+',' '))}catch{}
 const title=String(text).replace(/https:\/\/\S+/g,'').split(/[\n·]/).map(x=>x.trim()).find(x=>x&&!/Google (지도|Maps)|maps\.app|지도에서/.test(x))
 const clean=(title||path||query||'').trim().slice(0,130)
 const pos=coords(url)
 const known=regions.flat().find(p=>[p.name,p.local].some(n=>n===clean||n===path))
 const place={...known,...pos,name:known?.name||clean||'공유한 장소',local:known?.local||clean||query||'공유한 장소',url,source:link,district:known?.district||'저장한 장소'}
 let best=65,city=active
 regions.forEach((list,i)=>list.forEach(p=>{const d=distance(p,place);if(d<best){best=d;city=i}}))
 return {...place,city,unresolved:!clean&&!known}
}
