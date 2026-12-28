import {DatabaseSync} from 'node:sqlite'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {reserve} from './quota.mjs'
const db=new DatabaseSync(':memory:')
db.exec(readFileSync(new URL('quota.sql',import.meta.url),'utf8'))
const env={TRANSIT_DB:{prepare:sql=>({bind:(p,d,l)=>({first:()=>db.prepare(sql).get({1:p,2:d,3:l})})})},SEOUL_DAILY_LIMIT:5000}
const t=Date.parse('2026-05-01T14:59:59Z')
for(let i=0;i<1000;i++)assert(await reserve(env,false,t))
assert(!await reserve(env,false,t))
assert(await reserve(env,false,t+1000))
assert(!await reserve(env,false,t))
assert(!await reserve(env,true,t))
env.LTA_DAILY_LIMIT=1
assert(await reserve(env,true,t))
assert(!await reserve(env,true,t+1000))
assert(await reserve(env,true,t+3601000))
assert(!await reserve({},false,t))
console.log('Quota checks OK')
