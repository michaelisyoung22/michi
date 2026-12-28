import {sign} from './signs.mjs'
export const complex=r=>r.operator==='Osaka Metro'&&['M16','M20'].includes(r.code)
export function routeLabel(p,lang){
 const last=p.steps.at(-1)
 const gate=p.steps.find(x=>x.includes('改札口')&&!x.includes('エレベーター'))
 const via=p.steps.find(x=>x.includes('号出入')||x.includes('号出口')||x.includes('百貨店横')||x.includes('ヨドバシ'))
 return [...new Set([p.steps[0],gate,via,last].filter(Boolean))].map(x=>sign(x,lang)).join(' → ')
}
export function platformGroups(groups){
 return [...groups.entries()].map(([key,options])=>'<details class="platformGroup"><summary>'+key+' · '+options.length+'</summary>'+options.join('')+'</details>').join('')
}
