const jp={M:'#e60012',Z:'#8f76d6',G:'#e88400',F:'#986047',Y:'#ab8c31',H:'#87979e',C:'#009944'}
const sg={CG:'#009645',EW:'#009645',NS:'#d42e12',NE:'#9900aa',DT:'#005ec4',CC:'#c56900',TE:'#9d5b25'}
export function rings(r){
 if(r.country==='KR'&&/^[1-9]$/.test(r.line)){
  const color=['','#0052a4','#00a84d','#ef7c1c','#00a5de','#996cac','#cd7c2f','#747f00','#e6186c','#bdb092'][r.line]
  return '<span class="ring" style="border-color:'+color+'">'+r.line+'</span>'
 }
 if(!r.code)return ''
 return r.code.split(/\s*[·/]\s*/).map(code=>{
  const prefix=code.match(/^[A-Z]+/)?.[0]
  const color=r.country==='HK'?({'Tsuen Wan':'#e2231a','Tuen Ma':'#9a3b26','East Rail':'#5eb6e4','Island':'#0075c2','Airport Express':'#00888a','Disneyland Resort':'#e777cb','Tung Chung':'#f39800','South Island':'#b5bd00'})[r.line]:r.country==='SG'?sg[prefix]:r.country==='JP'?r.city==='Tokyo'?jp[prefix]:({M:'#e5171f',T:'#522886',Y:'#0078aa'})[prefix]:null
  return '<span class="ring" style="border-color:'+(color||'#62728b')+'">'+code+'</span>'
 }).join(' ')
}
export function speak(text,lang,failed){
 if(!window.speechSynthesis||!window.SpeechSynthesisUtterance){failed();return}
 window.speechSynthesis.cancel()
 const u=new SpeechSynthesisUtterance(text)
 u.lang=['en-US','ko-KR','ja-JP','zh-CN','zh-HK'][lang]
 u.rate=.91
 u.onerror=e=>{if(!['canceled','interrupted'].includes(e.error))failed()}
 window.speechSynthesis.speak(u)
}
export function purpose(plan){
 if(plan.purpose==='transfer'||plan.purpose==='out')return plan.purpose
 const end=plan.steps.at(-1)
 if(/^[東西]改札|^西口$|ロビー|チェックイン|ヒルズ|専用口|三番街|地下街|ディズニー|出入口|出口|地上|Ground level|Jewel|Tower|Shopping|Hotel|Shoppes|Gardens|Convention|Museum|Boardwalk|SkyPark|Lobby|バスタ|バスのりば|京都タワー/.test(end))return 'out'
 if(/ホーム|番線|改札口|Station|Line |Express|コンコース|地下鉄|阪急|JR |新幹線|捷運| Line|High Speed Rail|Cable Car/.test(end))return 'transfer'
 return ''
}

// Match the actual sign before using any station-level code. A turn is never
// inferred from a line destination, the side of a platform, or the station name.
const labels={
 partial:['Selected signs only','일부 표지만 안내','主な目印のみ','仅部分路标','只列部分路標'],
 preview:['Sign sequence preview','표지 순서 예시','目印の順序の例','路标顺序示意','路標次序示意'],
 left:['Turn left','좌회전','左折','左转','左轉'],
 right:['Turn right','우회전','右折','右转','右轉'],
 straight:['Go straight','직진','直進','直行','直行'],
 cross:['Crossing','횡단 지점','横断地点','过街处','過路處'],
 platform:['Platform','승강장','ホーム','站台','月台'],
 end:['Platform section','승강장 내 위치','ホームの位置','站台位置','月台位置'],
 toward:['Train direction','열차 방면','列車の方面','列车方向','列車方向'],
 exit:['Exit','출구','出口','出口','出口'],
 outward:['Exit signs','출구 방면 표지','出口方面の表示','出口方向标志','出口方向指示'],
 gate:['Gate','개찰구','改札','检票口','閘口'],
 ticket:['Check your ticket','승차권 확인','乗車券を確認','核对车票','核對車票'],
 unpaid:['Outside the gates','개찰구 밖','改札外','闸外','閘外'],
 lift:['Elevator','엘리베이터','エレベーター','电梯','升降機'],
 stairs:['Escalator','에스컬레이터','エスカレーター','自动扶梯','扶手電梯'],
 pass:['Pass this entrance · No lift','이 입구 지나치기 · 승강기 없음','この入口は通過 · EVなし','经过此入口 · 无电梯','經過此入口 · 無升降機'],
 bridge:['Link bridge','연결교','連絡橋','连桥','連接橋'],
 ramp:['Ramp','경사로','スロープ','坡道','斜道'],
 signs:['Follow signs','방면 표지','案内表示','方向标志','方向指示'],
 check:['Check the sign','표지 확인','表示を確認','核对标志','核對指示'],
 target:['Last checkpoint','마지막 확인 지점','最後の目印','最后一处路标','最後一處路標']
}
const lineMap=[
 ['丸ノ内線','Marunouchi',jp.M],['半蔵門線','Hanzomon',jp.Z],['銀座線','Ginza',jp.G],
 ['副都心線','Fukutoshin',jp.F],['日比谷線','Hibiya',jp.H],['有楽町線','Yurakucho',jp.Y],
 ['千代田線','Chiyoda',jp.C],['京浜東北線','Keihin-Tohoku','#00b2e5'],['山手線','Yamanote','#80c241'],
 ['御堂筋線','Midosuji','#e5171f'],['谷町線','Tanimachi','#522886'],['四つ橋線','Yotsubashi','#0078aa'],
 ['Tuen Ma Line','Tuen Ma','#9a3b26'],['Island Line','Island','#0075c2'],
 ['Tsuen Wan Line','Tsuen Wan','#e2231a'],['Tung Chung Line','Tung Chung','#f39800'],
 ['Disneyland Resort Line','Disneyland Resort','#e777cb'],['Airport Express','Airport Express','#00888a']
]
function lineHints(r,raw){
 const explicit=lineMap.filter(([s])=>raw.includes(s))
 if(explicit.length)return explicit.map(([,name,color])=>({name,color}))
 if(/ホーム|番線/.test(raw)&&['Osaka Metro','Tokyo Metro'].includes(r.operator)){
  const single=lineMap.find(([,name])=>name===r.line)
  if(single)return [{name:single[1],color:single[2]}]
 }
 if(r.city==='Singapore'&&raw.endsWith(' MRT')){
  return r.code.split(' · ').map(name=>({name,color:sg[name.slice(0,2)]})).filter(x=>x.color)
 }
 return []
}
function cueKind(s,last){
 if(/EVなし/.test(s))return 'pass'
 if(/左へ|左折/.test(s))return 'left'
 if(/右へ|右折/.test(s))return 'right'
 if(/直進/.test(s))return 'straight'
 if(/渡る/.test(s))return 'cross'
 if(/エレベーター|リフト/.test(s))return 'lift'
 if(/エスカレーター/.test(s))return 'stairs'
 if(/Unpaid area|改札外/.test(s))return 'unpaid'
 if(/乗車券/.test(s))return 'ticket'
 if(/改札|のりかえ口/.test(s))return 'gate'
 if(/出口方面/.test(s))return 'outward'
 if(/出入口|出口|^Exit /.test(s))return 'exit'
 if(/ホーム（.*寄り）/.test(s))return 'end'
 if(/番線 .*方面|方面 .*番のりば|Line [0-9]+ · |Airport Express [0-9]+ · /.test(s))return 'toward'
 if(/ホーム|番線|番のりば/.test(s))return 'platform'
 if(/方面|^To |案内表示/.test(s))return 'signs'
 if(/連絡橋|link bridge/i.test(s))return 'bridge'
 if(/スロープ/.test(s))return 'ramp'
 return last?'target':'check'
}
export function cue(station,plan,i,lang){
 const raw=plan.steps[i],kind=cueKind(raw,i===plan.steps.length-1)
 const lines=lineHints(station,raw)
 const arrow=({left:'↰',right:'↱',straight:'↑'})[kind]||''
 // Do not confuse B12a exits, platform numbers or an airport terminal with floors.
 let floor=plan.floors?.[i]||raw.match(/(?:^|\s|·)(B?\d+F|L\d+|Level \d+)(?=$|\s|·)/)?.[1]||''
 if(kind==='lift'||kind==='stairs'){
  const from=plan.floors?.[i-1],to=floor||plan.floors?.[i+1]
  if(from&&to&&from!==to)floor=from+' → '+to
 }
 return {raw,kind,lines,arrow,floor,title:labels[kind][lang],partial:labels.partial[lang],preview:labels.preview[lang]}
}
export function cueBadge(c){
 const line=c.lines.map(({name,color})=>'<span class="cue-line" style="--route-color:'+color+'">'+name+'</span>').join('')
 return '<span class="cue" data-kind="'+c.kind+'">'+line+'<span class="cue-role">'+(c.arrow?'<span aria-hidden="true">'+c.arrow+'</span> ':'')+c.title+'</span></span>'
}

export function hasScene(r,destination){
 if(r.operator==='Kintetsu')return (r.routes?.[destination]||r).steps?.join('|')==='近鉄ホーム前方の改札口を出る|正面へ約10 m|JR新幹線中央口'
 if(['TST','ETS'].includes(r.code)&&(r.routes?.[destination]||r).steps?.length)return true
 return destination<0?!!r.steps?.length:r.country==='JP'&&
 ['Hakata','Shinjuku','Shibuya','Umeda','Osaka','Kyoto'].includes(r.en)&&
 !(r.routes?.[destination]||r).steps.some(x=>x.includes('徒歩'))
}
