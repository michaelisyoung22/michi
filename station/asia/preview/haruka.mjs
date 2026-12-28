// JR West timetable effective 2026-03-14. Only the airport–Kyoto section.
export const source='https://www.westjr.co.jp/travel-information/en/train-usage-guide/howto/pdf/haruka_timetable.pdf'
const names=[
 ['Kansai Airport','간사이공항','関西空港'],
 ['Hineno','히네노','日根野'],
 ['Izumi-Fuchu','이즈미후추','和泉府中'],
 ['Tennoji','덴노지','天王寺'],
 ['Osaka','오사카','大阪'],
 ['Shin-Osaka','신오사카','新大阪'],
 ['Takatsuki','다카쓰키','高槻'],
 ['Kyoto','교토','京都']
]
export function stops(n){
 if(!Number.isInteger(n)||n<1||n>60)return []
 const outbound=n%2===0
 const local=outbound?n<=12:n>=43
 const takatsuki=outbound?n>=38:n<=7
 const ids=[0,...local?[1,2]:[],3,4,5,...takatsuki?[6]:[],7]
 return outbound?ids:ids.reverse()
}
export function timetable(host,r,lang,speak){
 const id=names.findIndex(a=>a[2]===r.local)
 if(id<0||r.operator!=='JR West')return
 const tr=(...a)=>a[lang]
 const name=i=>names[i][lang>1?2:lang]
 const el=(tag,text)=>{const e=document.createElement(tag);e.textContent=text;return e}
 const box=el('details',''),label=tr('HARUKA · Train number','특급 하루카 · 열차 번호','特急はるか · 号数','特急 HARUKA · 车次','特急 HARUKA · 車次')
 box.className='railPicker'
 const select=el('select',''),out=el('p',''),read=el('button',tr('Listen','듣기','読み上げ','朗读','朗讀'))
 select.setAttribute('aria-label',label)
 select.style.cssText='width:100%;min-height:48px;font:inherit'
 out.setAttribute('role','status')
 select.add(new Option(label,''))
 for(let n=1;n<=60;n++){
  const ids=stops(n)
  if(ids.includes(id)&&ids.at(-1)!==id)select.add(new Option('HARUKA '+n+' → '+name(ids.at(-1)),n))
 }
 read.hidden=true
 read.type='button'
 read.onclick=()=>speak(out.textContent,lang,()=>{})
 select.onchange=()=>{
  const ids=stops(+select.value)
  read.hidden=!ids.length
  out.textContent=ids.length?'HARUKA '+select.value+' · '+ids.slice(ids.indexOf(id)).map(name).join(' → '):''
 }
 const link=el('a','JR West · 2026-03-14 ↗')
 link.href=source;link.target='_blank';link.rel='noopener noreferrer'
 box.append(el('summary',label),el('p',tr('Scheduled stops between Kyoto and Kansai Airport only. Limited express ticket required. Check the departure board.','교토~간사이공항 구간 예정 정차역입니다. 특급권이 필요합니다. 전광판에서 열차 번호를 확인하세요.','京都〜関西空港間の予定停車駅です。特急券が必要です。発車案内で号数をご確認ください。','仅显示京都至关西机场区间计划停站。需特急券，请核对车次。','僅顯示京都至關西機場區間預定停站。需特急券，請核對車次。')),select,out,read,link)
 host.append(box)
}
