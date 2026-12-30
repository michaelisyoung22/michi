# repack.sh <n,…> : 지정한 지점만 세 갈래로 다시 만든다
B=/home/user/build; rm -f $B/pk?.log
for k in 0 1 2;do L=$(python3 -c "import sys;print(','.join(sys.argv[1].split(',')[$k::3]))" "$1"); [ -n "$L" ] && python3 pipeline/pack.py $B $B/baked public/d 0/1 $L > $B/pk$k.log 2>&1 & done; wait; grep -h ERR $B/pk?.log|cut -c1-300|head
