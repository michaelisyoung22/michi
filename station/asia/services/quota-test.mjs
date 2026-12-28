import {DatabaseSync} from 'node:sqlite'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {reserve} from './quota.mjs'
const db=new DatabaseSync(':memory:')
db.exec(readFileSync(new URL('quota.sql',import.meta.url),'utf8'))
const env={TRANSIT_DB:{prepare:sql=>({bind:(p,d,l)=>({first:()=>db.prepare(sql).get({1:p,2:d,3:l})})})},SEOUL_DAILY_LIMIT:5000}
const t=Date.parse('2026-05-01T14:59:59Z')
for(let i=0;i<1000;i++)assert(await reserve(env,t))
assert(!await reserve(env,t))
assert(await reserve(env,t+1000))
assert(!await reserve(env,t))
env.SEOUL_DAILY_LIMIT=0
assert(!await reserve(env,t+1000))
env.SEOUL_DAILY_LIMIT=2
assert(await reserve(env,t+1000))
assert(!await reserve(env,t+1000))
assert(!await reserve({},t))
console.log('Quota checks OK')
