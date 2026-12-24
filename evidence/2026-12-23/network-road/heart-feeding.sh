cd D:/owtmp/w14/gap/feed
for S in $(seq 77 84); do for row in "none hunting_spear,bow 28" "berserker hunting_spear,bow 28" "berserker worldbreaker_maul,apex_bow 28" "stalker hunting_spear,apex_bow 28" "berserker worldbreaker_maul,apex_bow 12"; do
 for a in A:greedy B:greedy B:trifle B:gives; do echo "ARM $a $row $(ROOT=D:/owtmp/w14/gap/feed/root${a%%:*} HAND=${a##*:} timeout 300 node heart.js $S $row u 2>&1 | grep '^HEART' | head -1)"; done; done; done > series.log 2>&1
echo DONE >> series.log
