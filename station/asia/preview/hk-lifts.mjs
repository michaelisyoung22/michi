// MTR layouts show relative positions, not a measured walk. Each pair is
// a same-level search area and a nearby identifying feature on that plan.
const locations={
 CEN:[['L2 · 3','AED'],['L3 · 1 / 2','1 / 2'],['L4 · 4','4']],
 HOK:[['L4 · 3 / 4','3 / 4'],['L3','列車圖示']],
 ADM:[['L2 · 3 / 4','3 / 4'],['L3 · 1 / 2','1 / 2'],['L5 · 7 / 8','洗手間'],['L6 · 5 / 6','5 / 6']],
 TST:[['大堂','列車圖示'],['月台','1 / 2']],
 ETS:[['大堂','列車圖示'],['月台','1 / 2']],
 JOR:[['大堂','列車圖示'],['月台','1 / 2']],
 MOK:[['大堂','列車圖示'],['月台','1 / 2'],['月台','3 / 4']],
 MKK:[['大堂','列車圖示'],['月台','3']],
 YMT:[['大堂','列車圖示'],['月台','1 / 2'],['月台','3 / 4']],
 PRE:[['大堂','列車圖示'],['月台','1 / 4'],['月台','2 / 3']],
 CAB:[['月台','1'],['月台','2']],
 WAC:[['大堂','列車圖示'],['月台','1'],['月台','2']],
 KOW:[['L4 · 3 / 4','3 / 4']],
 AUS:[['大堂','列車圖示'],['月台','1 / 2']],
 AIR:[['L5 · 2','出口 D'],['L5 · 4','出口 J'],['L6 · 1','出口 C'],['L6 · 3','出口 G']],
 SUN:[['月台','2 · 列車圖示'],['月台','3 · 洗手間']],
 TUC:[['大堂','列車圖示'],['月台','1 / 2']],
 OCP:[['月台','1 · AED'],['大堂','洗手間']]
}
export const layout=code=>'https://www.mtr.com.hk/archive/en/services/layouts/'+code.toLowerCase()+'.pdf'
export function mtrStops(code){
 return (locations[code]||[]).map(([area,near],i)=>{
  const floor=area.match(/^L\d+/)?.[0]||null
  const start=area==='月台'?'月台 '+near.split(' · ')[0]:area.replace(' · ',' · 月台 ')
  const feature=/^[\d /]+$/.test(near)?'':near.split(' · ').at(-1)+' · '
  return {d:-2-i,plan:{steps:[start,feature+'升降機'],floors:[floor,floor],stopAtLift:true,
   source_url:layout(code),source_type:'station layout',source_provider:'MTR',license:'Reference only · factual observations',
   retrieved_at:'2026-12-28',verified_at:'2026-12-28',effective_date:null,confidence_level:'partial',
   verification_status:'partial',limitations:'Landmark vicinity only. No surveyed path, side, service or accessibility.'}}
 })
}
