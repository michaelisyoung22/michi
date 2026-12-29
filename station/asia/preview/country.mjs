// Use local transit names alongside the interface language.
const labels={
 KR:['South Korea','한국','韓国','韩国','韓國'],
 JP:['Japan','일본','日本','日本','日本'],
 HK:['Hong Kong','홍콩','香港','香港','香港'],
 all:['Search all countries','모든 나라에서 검색','すべての国・地域で検索','搜索所有国家和地区','搜尋所有國家和地區']
}
const names={KR:'한국',JP:'日本',HK:'香港'}
const en={KR:'South Korea',JP:'Japan',HK:'Hong Kong'}
const flags={KR:'🇰🇷',JP:'🇯🇵',HK:'🇭🇰'}
export const regionName=(code,l)=>labels[code][l]
export const changeName=l=>['Change country','나라 변경','国・地域を変更','切换国家或地区','切換國家或地區'][l]
export function preferredLanguage(value){
 if(/^[0-4]$/.test(value))return Number(value)
 const code=navigator.language
 return /^ko/i.test(code)?1:/^ja/i.test(code)?2:/^zh/i.test(code)?(/Hant|TW|HK|MO/i.test(code)?4:3):0
}
export function picker(l){
 const prompt=['Where are you traveling?','어느 나라에서 이용하세요?','どこで利用しますか？','你要去哪里？','你要去哪裡？'][l]
 const cards=Object.keys(names).map(code=>{
  const name=regionName(code,l)
  return `<button data-act="go-${code}" class="place" aria-label="${name}">
   <span aria-hidden="true" class="flag">${flags[code]}</span>
   <span><b>${name}</b><small>${name===names[code]?en[code]:names[code]}</small></span>
   <span aria-hidden="true" class="arr">›</span></button>`
 }).join('')
 return `<section class="country"><div class="countryTitle"><img src="../shiba0.webp" width="62" height="76" alt=""><h1>${prompt}</h1></div>
 <div class="places">${cards}</div>
 <button class="allRegions" data-act="go-all">${regionName('all',l)} <span aria-hidden="true">↗</span></button>
 <div class="michi-welcome"></div></section>`
}
