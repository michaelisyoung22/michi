import assert from 'node:assert/strict'
import {detector,pedometer} from './steps.mjs'
function walk(n,peak=3){
 const sample=detector()
 let result
 for(let i=0;i<20*(n+2);i++)result=sample({x:0,y:0,z:9.81+(i>=40&&i%20===10?peak:0)},i*25)
 return result
}
assert.equal(walk(2),0)
assert.equal(walk(10),10)
assert.equal(walk(10,.3),0)
assert.equal(walk(6,10),0)
assert.equal(detector()(null,10),null)
globalThis.window=Object.assign(new EventTarget(),{DeviceMotionEvent:{requestPermission:async()=>'denied'},isSecureContext:true})
globalThis.document=Object.assign(new EventTarget(),{createElement:()=>({})})
const host={append(...items){this.items=items}}
const cleanup=pedometer(host,1)
const [button,out]=host.items
await button.onclick()
assert.ok(out.textContent.includes('불가'))
window.DeviceMotionEvent={}
await button.onclick()
assert.equal(button.textContent,'정지')
document.hidden=true
document.dispatchEvent(new Event('visibilitychange'))
assert.equal(button.textContent,'걸음 측정 시작')
cleanup()
assert.equal(button.onclick,null)
console.log('Motion tests passed')
