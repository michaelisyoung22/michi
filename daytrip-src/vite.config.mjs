import {defineConfig} from 'vite'
import {createHash} from 'node:crypto'
import {readFileSync,writeFileSync,readdirSync} from 'node:fs'
// 빌드가 끝나면 서비스 워커에 버전과 미리 저장할 파일 목록을 적는다
const worker={name:'daytrip-worker',apply:'build',closeBundle(){
 const hash=(dir,list)=>{const h=createHash('sha256');for(const f of list)h.update(f).update(readFileSync(dir+f));return h.digest('hex').slice(0,10)}
 const code=readdirSync('dist/assets').filter(f=>!/\.map$/.test(f)).sort(),shell=code.filter(f=>/\.(js|css)$/.test(f)||/latin-(wght|400)-normal.*woff2$/.test(f)&&!/-ext-/.test(f))
 const data=createHash('sha256').update(hash('dist/d/',readdirSync('dist/d').sort())+hash('dist/m/',readdirSync('dist/m').sort())).digest('hex').slice(0,10),index=createHash('sha256').update(readFileSync('dist/index.html')).digest('hex').slice(0,6)
 writeFileSync('dist/sw.js',readFileSync('public/sw.js','utf8').replace('__BUILD__',hash('dist/assets/',code)+index).replace('__DATA__',data).replace("'__SHELL__'",JSON.stringify(shell.map(f=>'./assets/'+f)).slice(1,-1)))
}}
export default defineConfig({base:'./',plugins:[worker],build:{assetsInlineLimit:0,chunkSizeWarningLimit:2000,target:'es2020'}})
