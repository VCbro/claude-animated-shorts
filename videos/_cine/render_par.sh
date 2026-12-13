#!/bin/bash
# usage: render_par.sh <project dir> <total seconds> <workers>   (resumable; worker w takes segments i % workers == w)
cd "$1"; TOTAL=$2; NW=${3:-2}; mkdir -p out/seg
export CHROME_PATH=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome CHROME_ARGS="--no-sandbox --use-angle=swiftshader --enable-unsafe-swiftshader"
N=$(python3 -c "import math;print(math.ceil($TOTAL/9))")
work() { w=$1
  for i in $(seq 0 $((N-1))); do [ $((i % NW)) -eq $w ] || continue
    f=$((i*9)); to=$(python3 -c "print(min($TOTAL,($i+1)*9))"); out=out/seg/s$(printf %03d $i).mp4; [ -f $out.done ] && continue
    node render.mjs --video --jpg --n=${NSUB:-3} ${RSC:+--rs=$RSC} --crf=15 --from=$f --to=$to --out=$out >> out/render_w$w.log 2>&1 && touch $out.done
  done; }
for w in $(seq 0 $((NW-1))); do work $w & done; wait
[ $(ls out/seg/*.done 2>/dev/null | wc -l) -eq $N ] && echo ALLDONE >> out/render.log
