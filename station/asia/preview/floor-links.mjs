// Diagram coordinates indicate topology only, never actual heights, distance,
// passenger heading, or clearance. Paths are matched against specific signs.
export function floorLinks(r){
 const s=r.steps
 if(r.operator==='Osaka Metro'){
  const runs=osaka(r.code,s)
  if(runs?.length===s.length)return runs
 }
 if(r.operator==='MTR'&&r.code==='SUN'&&s.length===2&&s[0].includes('Tung Chung Line 1')&&s[1].includes('Disneyland Resort Line 3')){
  // MTR SUN: shared island. Do not connect to the separate line 2 platform.
  return [[[-3,0,0],[0,0,0]],[[3,0,0]]]
 }
 if(r.operator==='JR East'&&r.local==='渋谷'&&s.length===3){
  const link={
   B:['ハチ公改札 1F',-4,[[0,4],[12,4]]],
   C:['ハチ公改札 1F',-4,[[0,-3],[12,-3]]],
   F:['中央改札 3F',4,[[0,10],[3,10],[3,14],[12,14]]],
   A:['中央改札 3F',4,[[0,4],[9,4]]],
   E:['新南改札 3F',4,[[0,6],[3,6],[3,10],[10,10]]],
   D:['新南改札 3F',4,[[0,3],[7,3]]]
  }[s[1][0]]
  if(!link||s[2]!==link[0])return
  // View starts at the identified lift, facing the gate-side circulation.
  const [,z,turns]=link
  return [[[0,-4,0],[0,0,0]],[[0,0,z]],turns.map(([x,y])=>[x,y,z])]
 }
 if(r.operator==='Fukuoka City Subway'&&r.local==='博多'){
  if(s.length===5&&s[3]==='エレベーターで 1F JR総合案内所付近へ')
   return [[[0,-5,0],[0,0,0]],[[0,0,4]],[[0,5,4],[9,5,4]],[[15,5,4],[15,5,12]],[[15,9,12]]]
  if(s.length===7&&s[3]==='動く歩道 B4F'){
   if(s[0]==='空港線 ホーム B3F')return [[[0,-5,0],[0,0,0]],[[0,0,-4]],[[0,5,-4]],[[0,17,-4]],[[-10,17,-4]],[[-13,17,-4],[-13,17,-8]],[[-18,17,-8]]]
   if(s[0]==='七隈線 ホーム B5F')return [[[-18,17,-8],[-13,17,-8]],[[-13,17,-4]],[[-10,17,-4]],[[0,17,-4],[0,5,-4]],[[0,0,-4]],[[0,0,0]],[[0,-5,0]]]
  }
 }
 if(r.local==='金鐘'&&r.operator==='MTR'&&s.length===2&&
    (s[0].includes('Island Line 3')&&s[1].includes('Tsuen Wan Line 4')||
     s[0].includes('Tsuen Wan Line 1')&&s[1].includes('Island Line 2'))){
  // Same-level transfer. No track crossing or change of floor.
  return [[[0,-3,0],[0,0,0]],[[0,6,0]]]
 }
 if(r.local==='大阪難波'&&r.operator==='Kintetsu'&&s.length===4&&s[3]==='右手の大阪メトロなんば駅改札口'){
  return [[[0,-5,0],[0,0,0]],[[0,0,4]],[[0,4,4],[0,14,4]],[[3,14,4]]]
 }
 if(r.local==='京都'&&r.operator==='Kintetsu'){
  if(s.join('|')==='近鉄ホーム前方の改札口を出る|正面へ約10 m|JR新幹線中央口')
   return [[[0,-3,0],[0,0,0]],[[0,9,0]],[[0,10,0]]]
  if(s.length===5&&s[4]==='右手のJR在来線西改札口')
   return [[[0,-3,0],[0,0,0]],[[-30,0,0]],[[-30,0,4]],[[-80,0,4]],[[-80,3,4]]]
 }
}

// Local axes follow the platform on the Osaka Metro M16 and M20 diagrams.
// Distinct sides share only their documented gate. Stop at interchange signs.
function osaka(code,s){
 if(!/^[12]番線ホーム$/.test(s[0]))return
 const first=s[0][0]==='1'
 const side=first?1:-1
 if(code==='M16'){
  if(s.includes('南改札口へのエレベーター')){
   const via=s[1]==='E階段手前で2番線ホーム側へ'
   if(first!==via)return
   const runs=via?[[[3,6,0],[3,1,0]],[[3,0,0],[-2,0,0]]]:[[[-2,6,0],[-2,0,0]]]
   runs.push([[-2,-2,0],[-2,-2,4]],[[-2,-5,4]])
   const branch=s[runs.length]
   if(branch==='阪神大阪梅田駅方面')runs.push([[-2,-9,4]])
   else if(branch==='13号出口方面')runs.push([[3,-5,4]],[[6,-5,4]])
   else if(branch==='17号出口方面')runs.push([[-6,-5,4]],[[-9,-5,4]])
   else return
   return runs
  }
  if(s[1]!=='エレベーター'||s[2]!=='スロープ・北改札口')return
  const x=side*2
  const runs=[[[x,-6,0],[x,0,0]],[[x,0,4]],[[x,4,4],[0,5,4],[0,8,4]]]
  if(s[3]==='3A号出口方面'&&s[4]==='JR大阪駅方面')runs.push([[-6,8,4]],[[-10,8,4]])
  else if(s[3]==='スロープ'&&s[4]?.includes('阪急三番街')&&s.length<=6){
   runs.push([[3,8,4]],[[7,8,4]])
   if(s.length===6&&s[5]==='阪急大阪梅田駅方面')runs.push([[10,8,4]])
  }else return
  return runs
 }
 if(code==='M20'&&s[1]==='エレベーター'&&s.at(-1)==='地上'){
  const x=side*2
  const runs=[[[x,-6,0],[x,0,0]],[[x,0,4]]]
  if(s[2]==='北西改札口'&&s[3]==='22号出入口'&&s[4]==='なんばウォーク'&&s[5]==='近鉄難波ビルエレベーター'){
   runs.push([[x,4,4],[-4,4,4]],[[-7,4,4]],[[-11,4,4]],[[-16,4,4],[-16,4,8]],[[-16,7,8]])
  }else if(s[2]==='北東改札口'&&s[3]==='15-B号出入口'&&s[4]==='なんばHIPSエレベーター'){
   runs.push([[x,4,4],[4,4,4]],[[7,4,4]],[[9,4,4],[9,4,8]],[[9,6,8]])
  }else return
  return runs
 }
}
