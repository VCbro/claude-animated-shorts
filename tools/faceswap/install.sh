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
command -v ffmpeg >/dev/null || apt-get install -y ffmpeg
echo "face-swap ready"
