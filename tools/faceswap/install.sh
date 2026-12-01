#!/usr/bin/env bash
# Installs deps + downloads models for tools/faceswap/swap.py (all from PyPI / GitHub).
set -e
pip install -q insightface onnxruntime opencv-python-headless
M=${FACESWAP_MODELS:-/root/faceswap-models}; mkdir -p "$M"
B=https://github.com/facefusion/facefusion-assets/releases/download/models-3.0.0
[ -s "$M/inswapper_128.onnx" ] || curl -fSL -o "$M/inswapper_128.onnx" $B/inswapper_128.onnx
[ -s "$M/gfpgan_1.4.onnx" ]   || curl -fSL -o "$M/gfpgan_1.4.onnx"   $B/gfpgan_1.4.onnx
if [ ! -s ~/.insightface/models/buffalo_l/w600k_r50.onnx ]; then
  mkdir -p ~/.insightface/models
  curl -fSL -o /tmp/buffalo_l.zip https://github.com/deepinsight/insightface/releases/download/v0.7/buffalo_l.zip
  unzip -oq /tmp/buffalo_l.zip -d ~/.insightface/models/buffalo_l && rm /tmp/buffalo_l.zip
fi
# VisoMaster models (GPL-3.0, github.com/visomaster/visomaster-assets): best swapper + restorers
V=https://github.com/visomaster/visomaster-assets/releases/download/v0.1.0
for f in InStyleSwapper256_Version_A.fp16.onnx InStyleSwapper256_Version_B.fp16.onnx InStyleSwapper256_Version_C.fp16.onnx GPEN-BFR-512.onnx codeformer_fp16.onnx; do
  [ -s "$M/$f" ] || curl -fSL -o "$M/$f" $V/$f
done
# Source repos (free & open source, GPL-3.0); Free-Face-Swapper CLI reuses our models
mkdir -p /root/src && cd /root/src
[ -d Free-Face-Swapper ] || git clone -q --depth 1 https://github.com/5araang/Free-Face-Swapper.git
[ -d VisoMaster ] || git clone -q --depth 1 https://github.com/visomaster/VisoMaster.git
ln -sf "$M/inswapper_128.onnx" Free-Face-Swapper/models/free_face_swapper/inswapper_128.onnx
for f in ~/.insightface/models/buffalo_l/*.onnx; do ln -sf "$f" Free-Face-Swapper/models/buffalo_l/; done
mkdir -p Free-Face-Swapper/models/models && ln -sfn ~/.insightface/models/buffalo_l Free-Face-Swapper/models/models/buffalo_l
command -v ffmpeg >/dev/null || apt-get install -y ffmpeg
echo "face-swap ready"
