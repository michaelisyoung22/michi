// Generate the stop-only inventory separately from through routes.
import {readFileSync,writeFileSync} from 'node:fs'
import {approaches} from './lift.mjs'
import {sign} from './signs.mjs'
const lines=[['국가','역','운영사','코드','시작 단서','확인 순서','개찰구 방면 참고','근거','승강기 연결 층 및 운행','무장애 검증','출처']]
for(const country of ['JP','HK']){
 for(const r of JSON.parse(readFileSync(new URL('./'+country.toLowerCase()+'.json',import.meta.url)))){
  for(const {plan} of approaches({...r,country})){
   const [start,...cues]=plan.steps.map(s=>sign(s,1))
   lines.push([country,r.local,r.operator,r.code,start,cues.join(' → '),sign(plan.via||'',1),country==='JP'?'운영사 표지 순서':'도면 위치 단서','현장 확인 필요','미검증',plan.source_url])
  }
 }
}
const csv=lines.map(row=>row.map(s=>'"'+String(s||'').replaceAll('"','""')+'"').join(',')).join('\n')+'\n'
writeFileSync(new URL('../LIFT_COVERAGE.csv',import.meta.url),'\ufeff'+csv)
