#!/bin/bash
# Regression for the live artifact, offline. Put beside ../open.cjs (none of it committed):
#   app.html    the artifact's index.html      state.json  a COPY of a progress file (milpalavras.v1)
#   lab/        the artifact.s lab/ files      historias/  its stories      audio/ its two .json files
# THREE_DIR = an unpacked `npm pack three` of the version in lab/lab_app.js (only for the 3D scenes)
# usage: bash run.sh        every process must end with "exit 0"
cd "$(dirname "$0")"; export NODE_PATH="${NODE_PATH:-$(npm root -g)}"
python3 hook.py ../app.html app.html
one(){ local n=$1; shift; timeout 220 "$@" > "$n.log" 2>&1; echo "$n exit $?"; }
batch(){ wait; }
for i in 1 2 3; do one t$i node t$i.cjs .. & done; batch
for i in 5 6 7; do one t$i node t$i.cjs .. & done; batch
for i in 8 9 10; do one t$i node t$i.cjs .. & done; batch
one t11 node t11.cjs .. & one t20 node t20.cjs .. & one nav node nav.cjs & batch
one last node last.cjs & one new node new.cjs & one ux node ux.cjs & one drill node drill.cjs & batch
for w in A B C; do one two$w node two.cjs $w & done; batch
one card node card.cjs & one mic node mic.cjs & one fix node fix.cjs & one miss node miss.cjs & one clear node clear.cjs & one twoD node two.cjs D & one threeD node three.cjs D & one sync node sync.cjs ../app.html & batch
if [ -n "$THREE_DIR" ]; then for s in a b c; do one lab_$s node lab/lab.cjs $s & done; batch; for s in d e f; do one lab_$s node lab/lab.cjs $s & done; batch; fi
grep -l FAIL *.log
