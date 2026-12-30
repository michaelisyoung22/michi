#!/bin/bash
# 전체 지점 자료를 다시 만든다: 지도 → 자료 파일 → 도시 목록 → 하강 각도. 사용: ./rebuild.sh <작업 폴더>
set -e; B=${1:-/home/user/build}; rm -rf public/dn; mkdir -p public/dn
for k in 0 1 2; do python3 pipeline/pack.py $B $B/baked public/dn $k/3 > $B/full$k.log 2>&1 & done; wait
! grep -h ERR $B/full?.log; [ "$(ls public/dn/*.json | wc -l)" = 682 ]
rm -rf public/d; mv public/dn public/d; python3 pipeline/regions.py > /dev/null
for k in 0 1 2 3; do node plan-swoops.mjs $k/4 > $B/sw$k.json & done; wait; cut -c1-400 $B/sw?.json
