#!/usr/bin/env python3
"""Local face swap pipeline (CPU, free & open source): VisoMaster InStyleSwapper256 (default) or
InsightFace inswapper_128 (Free-Face-Swapper engine) + GFPGAN/GPEN/CodeFormer restore,
HD upscale, original audio kept + cleaned, optional ambient background bed.

Usage:
  python3 swap.py sheet  --refs r1.jpg r2.jpg ... --out sheet.jpg
  python3 swap.py video  --video in.mp4 --refs r1.jpg r2.jpg ... --out out.mp4
         [--swapper iss-a|iss-b|iss-c|inswapper] [--restore gfpgan|gpen|codeformer|none]
         [--target largest|all|match] [--target-ref person_in_video.jpg]
         [--height 1080] [--bgm music.mp3] [--bg-volume 0.12] [--no-ambient]
         [--start 0 --duration 0]   (preview a slice)
"""
import argparse, os, subprocess, sys, tempfile, types
import cv2, numpy as np
import insightface
from insightface.app import FaceAnalysis
import onnxruntime as ort

MODELS = os.environ.get("FACESWAP_MODELS", "/root/faceswap-models")
FFHQ_512 = np.array([[192.98138, 239.94708], [318.90277, 240.19360], [256.63416, 314.01935],
                     [201.26117, 371.41043], [313.08905, 371.15118]], dtype=np.float32)

_app = None
def analyser():
    global _app
    if _app is None:
        _app = FaceAnalysis(name="buffalo_l", providers=["CPUExecutionProvider"])
        _app.prepare(ctx_id=-1, det_size=(640, 640))
    return _app

def faces(img):
    return sorted(analyser().get(img), key=lambda f: -(f.bbox[2]-f.bbox[0])*(f.bbox[3]-f.bbox[1]))

def pad(img, r=0.5):
    p = int(max(img.shape[:2]) * r)
    return cv2.copyMakeBorder(img, p, p, p, p, cv2.BORDER_REPLICATE), p

def load_refs(paths):
    out = []
    for p in paths:
        img = cv2.imread(p)
        if img is None: print("skip unreadable", p); continue
        fs = faces(img)
        if not fs:  # close-up crops: give the detector some context
            img, _ = pad(img); fs = faces(img)
        if not fs: print("no face found in", p); continue
        main = fs[0]; out.append((p, img, main))
        for f in fs[1:]:  # character sheets: every other view of the same person
            sim = float(np.dot(f.normed_embedding, main.normed_embedding))
            if f.det_score > 0.5 and sim > 0.25: out.append((p, img, f))
            print(f"  {os.path.basename(p)}: extra face sim={sim:.2f} {'used' if sim > 0.25 else 'skipped'}")
    if not out: sys.exit("No usable reference faces.")
    return out

def identity(refs):
    """Average identity across all references, weighted toward frontal, sharp faces."""
    embs, ws = [], []
    for _, img, f in refs:
        yaw = abs(float(f.pose[1])) if getattr(f, "pose", None) is not None else 0
        w = float(f.det_score) * max(0.2, 1 - yaw / 60)
        embs.append(f.normed_embedding * w); ws.append(w)
    e = np.sum(embs, 0); e /= np.linalg.norm(e)
    src = types.SimpleNamespace(normed_embedding=e, embedding=e * 22.0)
    return src

# ---------------- reference sheet ----------------
def make_sheet(refs, out):
    def yaw(f): return float(f.pose[1]) if getattr(f, "pose", None) is not None else 0
    front = min(refs, key=lambda r: abs(yaw(r[2])))
    side = max(refs, key=lambda r: abs(yaw(r[2])))
    # full body: reference where the face is the smallest share of the image
    full = min(refs, key=lambda r: (r[2].bbox[3]-r[2].bbox[1]) / r[1].shape[0])
    H = 1200; tiles = []
    for label, (p, img, f) in (("FULL", full), ("FRONT", front), ("SIDE", side)):
        if label != "FULL":  # crop head & shoulders
            x1, y1, x2, y2 = f.bbox; w, h = x2-x1, y2-y1; cx, cy = (x1+x2)/2, (y1+y2)/2
            s = max(w, h) * 1.9
            x1, y1 = int(max(0, cx-s/2)), int(max(0, cy-s*0.45)); x2, y2 = int(min(img.shape[1], cx+s/2)), int(min(img.shape[0], cy+s*0.6))
            img = img[y1:y2, x1:x2]
        img = cv2.resize(img, (int(img.shape[1]*H/img.shape[0]), H), interpolation=cv2.INTER_LANCZOS4)
        img = enhance_all(img)
        cv2.rectangle(img, (0, 0), (img.shape[1], 70), (20, 20, 20), -1)
        cv2.putText(img, f"{label}  ({os.path.basename(p)})", (20, 50), cv2.FONT_HERSHEY_SIMPLEX, 1.3, (255, 255, 255), 3)
        tiles.append(img)
    sheet = cv2.hconcat([cv2.copyMakeBorder(t, 0, 0, 10, 10, cv2.BORDER_CONSTANT, value=(255, 255, 255)) for t in tiles])
    cv2.imwrite(out, sheet, [cv2.IMWRITE_JPEG_QUALITY, 95])
    print("sheet ->", out, "| front:", front[0], "side:", side[0], "full:", full[0])

# ---------------- swappers ----------------
def session(name):
    so = ort.SessionOptions(); so.log_severity_level = 3
    return ort.InferenceSession(f"{MODELS}/{name}", so, providers=["CPUExecutionProvider"])

ARCFACE_112 = np.array([[38.2946, 51.6963], [73.5318, 51.5014], [56.0252, 71.7366],
                        [41.5493, 92.3655], [70.7299, 92.2041]], dtype=np.float32)

class InStyleSwapper:
    """VisoMaster's InStyleSwapper256 (A/B/C): 256px swap, same preprocessing as VisoMaster."""
    def __init__(self, version="A"):
        import onnx
        path = f"InStyleSwapper256_Version_{version}.fp16.onnx"
        self.emap = onnx.numpy_helper.to_array(onnx.load(f"{MODELS}/{path}").graph.initializer[-1])
        self.sess = session(path)
        t = ARCFACE_112 * 2.0; t[:, 0] += 16.0   # VisoMaster 'arcface128' template at 512, scaled to 256
        self.tmpl = t
        m = np.zeros((256, 256), np.float32); cv2.rectangle(m, (18, 18), (238, 238), 1, -1)
        self.mask = cv2.GaussianBlur(m, (0, 0), 10)

    def get(self, frame, face, src, paste_back=True):
        lat = (src.normed_embedding / np.linalg.norm(src.normed_embedding)).reshape(1, -1) @ self.emap
        lat = (lat / np.linalg.norm(lat)).astype(np.float32)
        M, _ = cv2.estimateAffinePartial2D(face.kps.astype(np.float32), self.tmpl, method=cv2.LMEDS)
        crop = cv2.warpAffine(frame, M, (256, 256), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
        x = (cv2.cvtColor(crop, cv2.COLOR_BGR2RGB).astype(np.float32) / 255.0).transpose(2, 0, 1)[None]
        y = self.sess.run(None, {"target": x, "source": lat})[0][0].transpose(1, 2, 0)
        y = cv2.cvtColor((np.clip(y, 0, 1) * 255).astype(np.uint8), cv2.COLOR_RGB2BGR)
        Mi = cv2.invertAffineTransform(M); h, w = frame.shape[:2]
        back = cv2.warpAffine(y, Mi, (w, h), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
        m = cv2.warpAffine(self.mask, Mi, (w, h))[..., None]
        return (back * m + frame * (1 - m)).astype(np.uint8)

def get_swapper(name):
    if name.startswith("iss-"): return InStyleSwapper(name[-1].upper())
    return insightface.model_zoo.get_model(f"{MODELS}/inswapper_128.onnx", providers=["CPUExecutionProvider"])

# ---------------- restore ----------------
RESTORER = "gfpgan"
_rest = {}
def run_restorer(x):
    if RESTORER not in _rest:
        _rest[RESTORER] = session({"gfpgan": "gfpgan_1.4.onnx", "gpen": "GPEN-BFR-512.onnx",
                                   "codeformer": "codeformer_fp16.onnx"}[RESTORER])
    s = _rest[RESTORER]
    if RESTORER == "codeformer":
        return s.run(["y"], {"x": x, "w": np.array(0.7, dtype=np.float64)})[0]
    return s.run(None, {"input": x})[0]

def restore(frame, kps, blend=0.85):
    if RESTORER == "none": return frame
    M, _ = cv2.estimateAffinePartial2D(kps.astype(np.float32), FFHQ_512, method=cv2.LMEDS)
    crop = cv2.warpAffine(frame, M, (512, 512), borderMode=cv2.BORDER_REFLECT)
    x = (cv2.cvtColor(crop, cv2.COLOR_BGR2RGB).astype(np.float32) / 127.5 - 1).transpose(2, 0, 1)[None]
    y = run_restorer(x)[0].transpose(1, 2, 0)
    y = cv2.cvtColor(((np.clip(y, -1, 1) + 1) * 127.5).astype(np.uint8), cv2.COLOR_RGB2BGR)
    y = cv2.addWeighted(y, blend, crop, 1 - blend, 0)
    mask = np.zeros((512, 512), np.float32); cv2.rectangle(mask, (40, 40), (472, 472), 1, -1)
    mask = cv2.GaussianBlur(mask, (0, 0), 24)
    Mi = cv2.invertAffineTransform(M); h, w = frame.shape[:2]
    back = cv2.warpAffine(y, Mi, (w, h), borderMode=cv2.BORDER_REPLICATE)
    m = cv2.warpAffine(mask, Mi, (w, h))[..., None]
    return (back * m + frame * (1 - m)).astype(np.uint8)

def enhance_all(img):
    for f in faces(img): img = restore(img, f.kps)
    return img

# ---------------- video ----------------
def run(cmd): print("+", " ".join(cmd)); subprocess.run(cmd, check=True)

def has_audio(path):
    r = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "a", "-show_entries", "stream=index", "-of", "csv=p=0", path], capture_output=True, text=True)
    return bool(r.stdout.strip())

def too_profile(f, max_yaw):
    pose = getattr(f, "pose", None)
    return pose is not None and abs(float(pose[1])) > max_yaw

def swap_video(a):
    swapper = get_swapper(a.swapper)
    pairs = []  # (target embedding in video, source identity)
    if a.pair:
        for ref, tgt in a.pair:
            tf = load_refs([tgt])[0][2]
            pairs.append((tf.normed_embedding, identity(load_refs([ref]))))
            print(f"pair: {os.path.basename(ref)} -> face in {os.path.basename(tgt)}")
    else:
        src = identity(load_refs(a.refs))
        if a.target == "match":
            pairs.append((faces(cv2.imread(a.target_ref))[0].normed_embedding, src))

    cap = cv2.VideoCapture(a.video); fps = cap.get(cv2.CAP_PROP_FPS) or 30
    W, H = int(cap.get(3)), int(cap.get(4)); total = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
    if a.start: cap.set(cv2.CAP_PROP_POS_MSEC, a.start * 1000)
    nmax = int(a.duration * fps) if a.duration else total
    outH = max(a.height, H) if a.height else H
    outH -= outH % 2; outW = int(round(W * outH / H)); outW -= outW % 2
    tmp = tempfile.mkdtemp(); silent = f"{tmp}/video.mp4"
    enc = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", f"{outW}x{outH}",
                            "-r", str(fps), "-i", "-", "-c:v", "libx264", "-preset", "slow", "-crf", "16",
                            "-pix_fmt", "yuv420p", silent], stdin=subprocess.PIPE)
    n = 0
    while n < nmax:
        ok, frame = cap.read()
        if not ok: break
        fs = faces(frame); padded = 0
        if not fs:  # extreme close-up: retry with border, crop back after
            big, padded = pad(frame, 0.35); fs = faces(big)
            if fs: frame = big
            else: padded = 0
        jobs = []
        if pairs:  # each face -> the identity whose video face it matches best
            for f in fs:
                sims = [float(np.dot(f.normed_embedding, te)) for te, _ in pairs]
                k = int(np.argmax(sims))
                if sims[k] > a.match_threshold: jobs.append((f, pairs[k][1]))
        else:
            jobs = [(f, src) for f in (fs[:1] if a.target == "largest" else fs)]
        for f, s_id in jobs:
            if too_profile(f, a.max_yaw): continue  # full side view: swap leaves a ghost nose
            frame = swapper.get(frame, f, s_id, paste_back=True)
            frame = restore(frame, f.kps)
        if padded: frame = frame[padded:padded+H, padded:padded+W]
        if (outW, outH) != (W, H):
            frame = cv2.resize(frame, (outW, outH), interpolation=cv2.INTER_LANCZOS4)
            frame = cv2.filter2D(frame, -1, np.array([[0, -.25, 0], [-.25, 2, -.25], [0, -.25, 0]]))  # light sharpen
        enc.stdin.write(frame.tobytes()); n += 1
        if n % 25 == 0: print(f"frame {n}/{min(nmax, total)}", flush=True)
    cap.release(); enc.stdin.close(); enc.wait()
    dur = n / fps
    if a.video_only:
        run(["ffmpeg", "-y", "-loglevel", "error", "-i", silent, "-c", "copy", a.out])
    else:
        mux_audio(silent, a.video, a.start, dur, a)
    print(f"done -> {a.out}  ({n} frames, {outW}x{outH} @ {fps:.2f}fps)")

def mux_audio(silent, audio_src, start, dur, a):
    """Original audio (cleaned) + background bed, muxed onto the silent swapped video."""
    inputs, filters, mix = ["-i", silent], [], []
    idx = 1
    if has_audio(audio_src):
        inputs += ["-ss", str(start), "-t", f"{dur:.3f}", "-i", audio_src]
        filters.append(f"[{idx}:a]highpass=f=70,afftdn=nf=-25,acompressor=threshold=-20dB:ratio=3,loudnorm=I=-16:TP=-1.5,aresample=48000[orig]"); mix.append("[orig]"); idx += 1
    if a.bgm:
        inputs += ["-stream_loop", "-1", "-i", a.bgm]
        filters.append(f"[{idx}:a]atrim=0:{dur:.3f},aresample=48000,volume={a.bg_volume},afade=t=in:d={min(1.5, dur/3):.2f},afade=t=out:st={dur-min(2, dur/3):.3f}:d={min(2, dur/3):.2f}[bgm]"); mix.append("[bgm]"); idx += 1
    elif not a.no_ambient:  # soft synthesized ambient pad
        inputs += ["-f", "lavfi", "-t", f"{dur:.3f}", "-i",
                   "anoisesrc=color=brown:amplitude=0.25,lowpass=f=600"]
        inputs += ["-f", "lavfi", "-t", f"{dur:.3f}", "-i",
                   "aevalsrc='0.18*sin(2*PI*110*t)*(0.6+0.4*sin(2*PI*0.1*t))+0.12*sin(2*PI*164.8*t)+0.1*sin(2*PI*220*t)':s=48000"]
        filters.append(f"[{idx}:a][{idx+1}:a]amix=inputs=2:normalize=0,aresample=48000,aecho=0.8:0.7:400|800:0.3|0.2,volume={a.bg_volume},"
                       f"afade=t=in:d={min(2, dur/3):.2f},afade=t=out:st={dur-min(2, dur/3):.3f}:d={min(2, dur/3):.2f}[amb]"); mix.append("[amb]"); idx += 2
    if mix:
        filters.append("".join(mix) + f"amix=inputs={len(mix)}:duration=first:normalize=0,alimiter=limit=0.95[aout]")
        run(["ffmpeg", "-y", "-loglevel", "error", *inputs, "-filter_complex", ";".join(filters),
             "-map", "0:v", "-map", "[aout]", "-c:v", "copy", "-c:a", "aac", "-b:a", "320k", "-ar", "48000",
             "-movflags", "+faststart", "-shortest", a.out])
    else:
        run(["ffmpeg", "-y", "-loglevel", "error", "-i", silent, "-c", "copy", "-movflags", "+faststart", a.out])

if __name__ == "__main__":
    p = argparse.ArgumentParser(); sp = p.add_subparsers(dest="cmd", required=True)
    s = sp.add_parser("sheet"); s.add_argument("--refs", nargs="+", required=True); s.add_argument("--out", required=True)
    v = sp.add_parser("video"); v.add_argument("--video", required=True); v.add_argument("--refs", nargs="+")
    v.add_argument("--pair", nargs=2, action="append", metavar=("REF_SHEET", "TARGET_FACE"),
                   help="repeatable: replace the video person shown in TARGET_FACE with the identity in REF_SHEET")
    v.add_argument("--match-threshold", type=float, default=0.2)
    v.add_argument("--max-yaw", type=float, default=70, help="skip faces turned further than this (degrees)")
    v.add_argument("--out", required=True); v.add_argument("--target", default="largest", choices=["largest", "all", "match"])
    v.add_argument("--target-ref"); v.add_argument("--height", type=int, default=1080)
    v.add_argument("--bgm"); v.add_argument("--bg-volume", type=float, default=0.12); v.add_argument("--no-ambient", action="store_true")
    v.add_argument("--swapper", default="iss-a", choices=["iss-a", "iss-b", "iss-c", "inswapper"])
    v.add_argument("--restore", default="gfpgan", choices=["gfpgan", "gpen", "codeformer", "none"])
    v.add_argument("--start", type=float, default=0); v.add_argument("--duration", type=float, default=0)
    f = sp.add_parser("finish", help="add cleaned original audio + background bed to a silent (e.g. concatenated) video")
    f.add_argument("--video", required=True); f.add_argument("--audio-from", required=True); f.add_argument("--out", required=True)
    f.add_argument("--bgm"); f.add_argument("--bg-volume", type=float, default=0.12); f.add_argument("--no-ambient", action="store_true")
    v.add_argument("--video-only", action="store_true", help="skip audio (for segment rendering; use 'finish' after concat)")
    a = p.parse_args()
    RESTORER = getattr(a, "restore", "gfpgan")
    if a.cmd == "sheet": make_sheet(load_refs(a.refs), a.out)
    elif a.cmd == "finish":
        d = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", a.video],
                                 capture_output=True, text=True).stdout)
        mux_audio(a.video, a.audio_from, 0, d, a)
    else: swap_video(a)
