import csv,json
from pathlib import Path
root=Path(__file__).resolve().parent
records={r['station_id']:r for r in csv.DictReader(open(root.parent/'coverage.csv'))}
with open(root.parent/'STATION_COVERAGE.csv','w',encoding='utf-8-sig') as out:
 writer=csv.writer(out,lineterminator="\n")
 header='국가,도시,운영사,역 이름,역 코드,노선,출구 데이터,승강장 정보,층별 정보,엘리베이터 정보,계단 정보,에스컬레이터 정보,승강장 문 번호,환승 경로,지하 연결 시설,실내 보행 그래프,3D 모델 수준,지상 환경 모델 수준,실시간 열차 지원,접근성 검증 상태,다국어 지원 상태,근거 출처,마지막 검증일,미해결 문제,검증 상태'.split(',')
 writer.writerow(header)
 for c in ['kr','jp','hk','sg']:
  for r in json.load(open(root/(c+'.json'))):
   k=c=='kr'
   x=records.get(r.get('id'),{})
   path=' / '.join(r.get('steps',[])+[s for plan in r.get('routes',[]) for s in plan['steps']])
   model='正面へ約10 m / JR新幹線中央口' in path or r.get('code') in ('TST','ETS') or r.get('steps') or (c=='jp' and r.get('operator')!='Kintetsu' and r.get('routes') and r['en'] in ['Hakata','Shinjuku','Shibuya','Umeda','Osaka','Kyoto'])
   row=[c.upper(),r['city'],r.get('operator'),r['local'],r.get('code'),r['line'],x.get('numbered_exits'),
        x.get('gtx_platform'),x.get('direction_specific_levels') or ' / '.join(str(p['floors']) for p in r.get('routes',[]) if p.get('floors')),'일부' if 'エレベーター' in path else '',None,None,
        x.get('directions_with_door_links'),x.get('transfer_records'),x.get('passage_records'),
        'GTX-A → 1' if r.get('id')=='0150' else '이동 요약' if r['en']=='Maihama' else '표지 순서' if path else '',
        'C' if k or model else 'D','개략' if k and int(x['osm_buildings']) else '미확인','MTR 요청형' if r.get('operator')=='MTR' and r.get('code') else '인근 도에이 운행 공지(도착 정보 제외)' if c=='jp' and r['en'] in ('Shinjuku','Asakusa','Oshiage','Shimbashi','Roppongi') else '미연동','미검증','5개 언어 UI' if k else '5개 언어 UI 및 현지 표지',
        'SOURCES.md' if k else r['source_url'],r['verified_at'],'현장 재검증' if k else r['limitations'],r['verification_status']]
   assert len(row)==len(header)
   writer.writerow(row)
