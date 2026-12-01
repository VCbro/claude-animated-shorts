"""Put the original pixels back on full side-view faces in an already swapped clip.
Usage: python3 unswap_profiles.py ORIGINAL.mp4 SWAPPED.mp4 OUT.mp4 [--max-yaw 70]
Both clips must have the same frames (e.g. a render_segments.sh src/ and done/ pair)."""
import argparse, subprocess, sys, os
import cv2, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from swap import analyser, too_profile

p = argparse.ArgumentParser()
p.add_argument("orig"); p.add_argument("swapped"); p.add_argument("out")
p.add_argument("--max-yaw", type=float, default=70)
a = p.parse_args()
co, cs = cv2.VideoCapture(a.orig), cv2.VideoCapture(a.swapped)
fps = cs.get(cv2.CAP_PROP_FPS); W = int(cs.get(3)); H = int(cs.get(4))
enc = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "bgr24",
    "-s", f"{W}x{H}", "-r", str(fps), "-i", "-", "-c:v", "libx264", "-preset", "slow", "-crf", "16",
    "-pix_fmt", "yuv420p", a.out], stdin=subprocess.PIPE)
n = fixed = 0
while True:
    ok1, fo = co.read(); ok2, fs = cs.read()
    if not (ok1 and ok2): break
    if fo.shape[:2] != (H, W): fo = cv2.resize(fo, (W, H), interpolation=cv2.INTER_LANCZOS4)
    for f in analyser().get(fo):
        if not too_profile(f, a.max_yaw): continue
        x1, y1, x2, y2 = f.bbox; cx, cy = (x1 + x2) / 2, (y1 + y2) / 2
        rx, ry = (x2 - x1) * 0.75, (y2 - y1) * 0.75
        m = np.zeros((H, W), np.float32)
        cv2.ellipse(m, (int(cx), int(cy)), (int(rx), int(ry)), 0, 0, 360, 1, -1)
        m = cv2.GaussianBlur(m, (0, 0), max(3, rx * 0.15))[..., None]
        fs = (fo * m + fs * (1 - m)).astype(np.uint8); fixed += 1
    enc.stdin.write(fs.tobytes()); n += 1
enc.stdin.close(); enc.wait()
print(f"done {a.out}: {n} frames, {fixed} side faces restored")
