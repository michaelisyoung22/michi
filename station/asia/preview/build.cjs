const fs=require('node:fs'),vm=require('node:vm')
process.chdir(__dirname+'/..')
const stations=vm.runInNewContext(fs.readFileSync('data.js','utf8')+';DB.stations')
const rows=Object.values(stations).map(s=>({
 city:'Seoul Metro Area',id:s.id,en:s.en,ko:s.n,local:s.n,line:s.l.join(' · '),
 aliases:[...s.alias,...s.pois.flatMap(p=>p.slice(1,5)),...Object.keys(s.ex).map(n=>'Exit '+n)],
 maps:s.imgs,p:s.p,source_url:'../SOURCES.md',source_type:'snapshot',source_provider:'Michi 16a',
 license:'../README.md',retrieved_at:null,verified_at:null,effective_date:null,
 confidence_level:'partial',verification_status:'partial',limitations:'../coverage.csv'
}))
fs.writeFileSync('preview/kr.json',JSON.stringify(rows))
