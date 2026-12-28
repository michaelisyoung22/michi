import {sampleStatus} from './transit.mjs'
const status=await sampleStatus()
const ok=status==='ok'
console.log(ok?'공개 샘플에서 최신 도착 예정 정보를 확인했습니다. 실제 키 승인 여부는 별도입니다.':status+' · HTTPS 도착 정보를 확인할 수 없습니다. 실시간 연동을 비활성화하세요.')
if(!ok)process.exitCode=1
