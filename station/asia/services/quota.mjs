// A single shared SQLite/D1 database per API account. Never store user input.
export const reserveSQL=`INSERT INTO transit_budget(provider,day,used) VALUES (?1,?2,1)
ON CONFLICT(provider) DO UPDATE SET day=excluded.day,
used=CASE WHEN day<excluded.day THEN 1 ELSE used+1 END
WHERE day<excluded.day OR (day=excluded.day AND used<?3)
RETURNING used`
export async function reserve(env,sg,now){
 const limit=sg?Number(env.LTA_DAILY_LIMIT):Math.min(1000,Number(env.SEOUL_DAILY_LIMIT??950))
 if(!Number.isSafeInteger(limit)||limit<1||!env.TRANSIT_DB)return false
 const date=new Date(now+(sg?8:9)*3600000).toISOString().slice(0,10)
 const row=await env.TRANSIT_DB.prepare(reserveSQL).bind(sg?'SG':'KR',date,limit).first()
 return !!row && row.used>0 && row.used<=limit
}
