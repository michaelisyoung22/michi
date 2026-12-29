import {mtrStops} from './hk-lifts.mjs'
// The first approach ends on the boarding side. Never inherit the ride's
// destination floor, transfer operator or an instruction to enter the cabin.
export const stopName=['Lift entrance','승강기 앞','エレベーター前','电梯前','升降機前']
export const stopNote=['Stop at the lift. Check service and floors there. Step-free access is unverified.',
 '승강기 앞에서 멈추세요. 운행 여부와 정차 층은 현장에서 확인하세요. 무장애 경로는 확인되지 않았습니다.',
 'エレベーター前までです。運転状況と停止階は現地で確認してください。段差のない経路は未確認です。',
 '到电梯前请停下。请现场确认运行情况及停靠楼层。无障碍路线未核实。',
 '到升降機前請停下。請於現場確認運作情況及停靠樓層。無障礙路線未核實。']
export function approach(p){
 const i=p.steps?.findIndex(s=>/エレベーター/.test(s)&&!/なし|ありません|専用口/.test(s))
 if(!(i>0))return
 const steps=p.steps.slice(0,i)
 steps.push(p.steps[i].replace(/エレベーターで.*$/,'エレベーター'))
 // A gate on the far side distinguishes otherwise identical lift signs.
 // It is a destination hint, never an extra walking instruction.
 const next=p.steps[i+1]||''
 const via=steps[i]==='エレベーター'&&next!=='改札'&&/改札/.test(next)&&!/出る|付近|入る| B[0-9]/.test(next)?next:''
 const floors=steps.map((_,j)=>p.floors?.[Math.min(j,i-1)]||null)
 return {steps,via,floors,photo_pages:p.photo_pages?.slice(0,i),source_url:p.station_source||p.source_url,stopAtLift:true}
}
export function approaches(r){
 if(r.country==='HK')return mtrStops(r.code)
 const options=new Map()
 for(const d of [-1,...(r.routes||[]).keys()]){
  const plan=approach(r.routes?.[d]||r)
  if(!plan)continue
  const id=JSON.stringify([plan.steps,plan.via])
  if(!options.has(id)||!options.get(id).plan.floors.at(-1)&&plan.floors.at(-1))options.set(id,{d,plan})
 }
 return [...options.values()]
}
export function stopPlan(r,d){
 return d< -1?mtrStops(r.code).find(x=>x.d===d)?.plan:approach(r.routes?.[d]||r)
}
