const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm')
const code=fs.readFileSync('voice.js','utf8')
assert.equal(code,fs.readFileSync('asia/voice.js','utf8'))
const context={window:{}}
vm.runInNewContext(code.split(' const controls=new Map()')[0]+'this.parse=parse})()',context)
const rows=[
 ['dinput','사 다시 이','4-2'],['door','four dash two','4-2'],['dinput','4호차 2번 문','4-2'],
 ['dinput','십이 다시 삼','12-3'],['dinput','4-6',''],['dinput','4-2 또는 4-1',''],
 ['adjacent12','四の二','4-2'],['door','四槓二','4-2'],['door','四杠二','4-2'],
 ['sec','삼십 초','30'],['sec','3601',''],['sec','-2',''],
 ['ocrResult12','이 분 삼십 초','2:30','02:30'],['ocrResult12','02:78','','02:30'],
 ['ocrResult12','5 다시 2','5-2','5-2'],['idFind','공일공이 다시 칠공구','0102709'],
 ['idFind','34',''],['sign','엠 공 팔','M08'],['searchInput','M zero eight','M08'],
 ['searchInput','서울역','서울역'],['query14','Hong Kong','Hong Kong']
]
for(const [id,s,result,placeholder] of rows)
 assert.equal(context.parse({id,placeholder,type:['query14','searchInput'].includes(id)?'search':'text'},s),result,s)
console.log(rows.length,'voice value checks')
