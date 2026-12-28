// Diagram coordinates indicate topology only, never actual heights, distance,
// passenger heading, or clearance. Paths are matched against specific signs.
export function floorLinks(r){
 const s=r.steps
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
