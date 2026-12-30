// 장소 자료는 저장소에 한 벌만 둔다. 없으면 배포 폴더(../daytrip/d)에서 복사한다
import {cpSync,existsSync} from 'node:fs'
const to=new URL('../public/d/',import.meta.url),from=new URL('../../daytrip/d/',import.meta.url)
if(!existsSync(to)){if(!existsSync(from))throw Error('장소 자료가 없습니다: ../daytrip/d');cpSync(from,to,{recursive:true});console.log('장소 자료를 복사했습니다')}
