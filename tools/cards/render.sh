#!/bin/sh
# Renders the card faces, six at a time (more turns some materials black). Needs: pip install bpy numpy pillow
# Usage: FONT=/path/Satoshi-Medium.ttf OUT=/tmp/cards sh tools/cards/render.sh
set -e
here=$(cd "$(dirname "$0")" && pwd)
mkdir -p "$OUT/tex" "$OUT/land"
(cd "$OUT" && python3 "$here/tex.py")
python3 - "$here" <<'P'
import json,os,sys
j=json.load(open(sys.argv[1]+'/finishes.json')); ks=list(j['defs'])
for i in range(0,len(ks),6):
    json.dump({**j,'cards':ks[i:i+6],'frames':[{'out':f'land/{k}.png','c':{k:[[0,0,0],[0,0,0]]}} for k in ks[i:i+6]]},open(f"{os.environ['OUT']}/job{i//6}.json",'w'))
P
for job in "$OUT"/job*.json; do python3 "$here/stage.py" -- "$job"; done
python3 "$here/pack.py" "$OUT/land" "$here/../../public/metal"
