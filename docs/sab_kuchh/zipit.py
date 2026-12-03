import os, json, zipfile
P = os.path.dirname(os.path.abspath(__file__)); R = 'Claude_Sab_Kuchh'
OUT = '/home/user/claude-animated-shorts/videos/_zips/sab_kuchh'; os.makedirs(OUT, exist_ok=True)
files = json.load(open(f'{P}/files.json'))
files += [(f'{P}/00_PEHLE_YE_PADHO.txt', f'{R}/00_PEHLE_YE_PADHO.txt'), (f'{P}/00_Gyaan_Guide.pdf', f'{R}/00_Gyaan_Guide.pdf')]
for root, _, fs in os.walk(f'{P}/src'):
    for f in fs:
        p = os.path.join(root, f); files.append((p, f'{R}/05_Source_Code/claude-animated-shorts/{os.path.relpath(p, P + "/src")}'))
groups = {}
for s, d in files:
    cat = d.split('/')[1]
    cat = {'00_PEHLE_YE_PADHO.txt': '01_KaiseChaltaHai3D', '00_Gyaan_Guide.pdf': '01_KaiseChaltaHai3D'}.get(cat, cat)
    groups.setdefault(cat, []).append((s, d))
LIM = 250e6; n = 0; manifest = []
names = {'01_KaiseChaltaHai3D': 'KaiseChaltaHai3D', '02_Kissa_Dastak': 'KissaDastak', '03_Alag_Videos': 'AlagVideos',
         '04_Scripts_Aur_Voice': 'Scripts_Voice', '05_Source_Code': 'SourceCode'}
for cat in sorted(groups):
    fl = groups[cat]
    # keep each item folder together: group by first 4 path parts
    bundles = {}
    for s, d in fl: bundles.setdefault('/'.join(d.split('/')[:4]), []).append((s, d))
    parts, cur, sz = [], [], 0
    for k in sorted(bundles):
        b = bundles[k]; bs = sum(os.path.getsize(s) for s, _ in b)
        if cur and sz + bs > LIM: parts.append(cur); cur, sz = [], 0
        cur += b; sz += bs
    if cur: parts.append(cur)
    for i, part in enumerate(parts, 1):
        n += 1
        name = f'Claude_Part{n:02d}_{names[cat]}' + (f'_{i}' if len(parts) > 1 else '') + '.zip'
        with zipfile.ZipFile(f'{OUT}/{name}', 'w') as z:
            for s, d in part:
                comp = zipfile.ZIP_STORED if s.lower().endswith(('.mp4', '.mp3', '.jpg', '.png', '.zip', '.woff2', '.pdf')) else zipfile.ZIP_DEFLATED
                z.write(s, d, compress_type=comp)
        manifest.append((name, round(os.path.getsize(f'{OUT}/{name}') / 1e6), len(part)))
        print(manifest[-1], flush=True)
json.dump(manifest, open(f'{P}/manifest.json', 'w'))
