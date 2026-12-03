import os, json
V = '/home/user/claude-animated-shorts/videos'
R = 'Claude_Sab_Kuchh'
KCT, KIS, ALAG, SCR = '01_KaiseChaltaHai3D', '02_Kissa_Dastak', '03_Alag_Videos', '04_Scripts_Aur_Voice'

# (category folder, subfolder, item folder name, project dir, file filter or None = whole deliver/)
items = []
def add(cat, sub, name, proj, only=None):
    items.append((cat, sub, name, proj, only))

kct_new = ['gps', 'fog-landing', 'submarine', 'kavach', 'upi', 'metro', 'mri', 'evfire', 'eject', 'pamban']
for i, p in enumerate(kct_new, 1):
    add(KCT, 'A_Naye_3D_Shorts', f'{i:02d}_{p}', p)
sci = ['mosquito', 'fridge', 'pressure-cooker', 'ship-float', 'car-lightning', 'car-2d', 'car-3d-studio', 'atm-ke-andar']
for i, p in enumerate(sci, 1):
    add(KCT, 'B_Science_Shorts', f'{i:02d}_{p}', p)
add(KCT, 'B_Science_Shorts', '09_petrol-ka-safar', 'petrol-ka-safar',
    ['narration_hi.txt', 'petrol_ka_safar.mp4', 'petrol_ka_safar_hi.srt'])
docs = ['vikrant', 'chenab', 'rail-ka-jadu', 'chandrayaan-3', 'vijli']
for i, p in enumerate(docs, 1):
    add(KCT, 'C_Lambi_Documentary_16x9', f'{i:02d}_{p}', p)

kissa = ['neerja', 'apollo13', 'shackleton', 'bhim', 'barbarik', 'ramanujan', 'roopkund', 'hachiko']
for i, p in enumerate(kissa, 1):
    add(KIS, 'A_Kissa_K1-K8', f'K{i}_{p}', p)
story = ['angoothi', 'chile', 'arunima', 'thai', 'manjhi', 'hichki', 'pilot-window', 'rocket-cycle']
for i, p in enumerate(story, 1):
    add(KIS, 'B_Purani_Story_Shorts_3D', f'{i:02d}_{p}', p)

add(ALAG, '', '01_spider-origin_English', 'spider-origin')
add(ALAG, '', '02_vikrant_English', 'vikrant_en')
add(ALAG, '', '03_airbag_English', 'airbag')
add(ALAG, '', '04_bullet-physics_bina_awaaz', 'bullet-physics')
add(ALAG, '', '05_what_happened_clip', 'clip1')
add(ALAG, '', '06_petrol-ka-safar_preview', 'petrol-ka-safar', ['petrol_ka_safar_preview.mp4'])

files = []  # (src, dest)
for cat, sub, name, proj, only in items:
    d = f'{V}/{proj}/deliver'
    base = '/'.join(x for x in [R, cat, sub, name] if x)
    for root, _, fs in os.walk(d):
        for f in fs:
            rel = os.path.relpath(os.path.join(root, f), d)
            if only and rel not in only: continue
            files.append((os.path.join(root, f), f'{base}/{rel}'))
    cr = f'{V}/{proj}/img/credits.txt'
    if os.path.exists(cr) and not only:
        files.append((cr, f'{base}/photo_credits.txt'))

# scripts and voices (mp3 + txt only)
def addtree(src, dest, exts=('.txt', '.mp3', '.json')):
    for root, _, fs in os.walk(src):
        for f in fs:
            if f.endswith(exts):
                p = os.path.join(root, f)
                files.append((p, f'{R}/{SCR}/{dest}/{os.path.relpath(p, src)}'))
addtree(f'{V}/kissa_scripts', 'Kissa_Dastak_scripts')
addtree(f'{V}/kct3d_scripts', 'KaiseChaltaHai3D_scripts')
addtree(f'{V}/next-scripts', 'Agli_scripts')
for p in ['water-motor', 'bike-engine', 'submersible-pump', 'diljit-p1', 'diljit-p2']:
    addtree(f'{V}/{p}/deliver', f'Adhoore_projects/{p}', ('.txt', '.mp3', '.srt'))

json.dump(files, open(os.path.join(os.path.dirname(__file__), 'files.json'), 'w'), ensure_ascii=False, indent=0)
tot = sum(os.path.getsize(s) for s, _ in files)
print(len(files), 'files', round(tot / 1e6), 'MB')
