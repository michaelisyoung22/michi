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
