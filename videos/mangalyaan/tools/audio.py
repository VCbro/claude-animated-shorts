# Mangalyaan documentary sound: cinematic pad + piano (story), a tense pulse for the Mars-orbit climax, SFX on anchors, narrator ducks all.
import os, sys, json, subprocess; sys.path.insert(0, os.path.dirname(__file__))
import numpy as np; from scipy.io import wavfile
import sfxlib as S
from sfxlib import KIND, tt, band, env, boom, SR
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
K = json.load(open(os.path.join(ROOT, 'out/anchors.json'))); END = K['END']; N = int(END * SR); tg = np.arange(N) / SR
rng = np.random.default_rng(7)
def _claps():
    out = np.zeros(int(4 * SR)); c = band(int(0.03 * SR), 800, 6000) * np.exp(-tt(0.03) * 90)
    for t0 in rng.uniform(0, 3.6, 160): i = int(t0 * SR); out[i:i + len(c)] += c[:len(out) - i]
    return out * 0.5
KIND['claps'] = _claps
KIND['crowd'] = lambda: band(int(4 * SR), 300, 3000) * env(int(4 * SR), 0.3, 1.5) * (0.7 + 0.3 * np.sin(2 * np.pi * tt(4) * 3.1)) * 0.5
KIND['beep'] = lambda: np.sin(2 * np.pi * 1760 * tt(0.12)) * env(int(0.12 * SR), 0.005, 0.03) * 0.12
KIND['horn'] = lambda: (np.sign(np.sin(2 * np.pi * 420 * tt(0.5))) * 0.4 + np.sin(2 * np.pi * 523 * tt(0.5))) * env(int(0.5 * SR), 0.02, 0.1) * 0.08
KIND['static'] = lambda: band(int(3 * SR), 1000, 9000) * (0.6 + 0.4 * (rng.random(int(3 * SR)) > 0.6)) * env(int(3 * SR), 0.05, 0.5) * 0.25
def A(k, d=0.0): return K[k] + d
ev = [(0.0, 'swell', 0.6), (0.2, 'heartbeat', 0.5), (1.4, 'heartbeat', 0.4), (A('ctrl'), 'beep', 1), (A('ctrl', 0.6), 'beep', 1), (A('ctrl', 1.2), 'beep', 1),
  (A('dist'), 'whoosh', 0.6), (A('engine0'), 'hit', 0.35), (A('lost'), 'riser', 0.5), (A('lost', 1.4), 'whoosh', 0.5), (A('nocmd'), 'heartbeat', 0.5), (A('signal'), 'ding', 0.5), (A('self'), 'beep', 1), (A('self', 0.3), 'beep', 1),
  (A('title', -0.6), 'riser', 0.6), (A('title'), 'boom', 0.7), (A('title'), 'swell', 0.9), (A('title'), 'hit', 0.5),
  (A('fifty'), 'tick', 0.6), (A('failed'), 'alarm', 0.8), (A('failed', 0.4), 'alarm', 0.6), (A('japan'), 'crack', 0.35), (A('china'), 'crack', 0.35), (A('india'), 'swell', 0.6), (A('india'), 'ding', 0.5),
  (A('approve'), 'pop', 0.5), (A('launchdate'), 'pop', 0.5), (A('window'), 'whoosh', 0.5), (A('miss'), 'hit', 0.3), (A('team'), 'tick', 0.5),
  (A('weak'), 'whoosh', 0.5), (A('pslv'), 'swell', 0.5), (A('perigee', 1.2), 'engine', 0.4), (A('perigee', 3.6), 'engine', 0.4), (A('six', 0.6), 'whoosh', 0.4), (A('six', 1.6), 'whoosh', 0.4), (A('six', 2.6), 'whoosh', 0.4),
  (A('launch'), 'beep', 1), (A('launch', 1), 'beep', 1), (A('launch', 2), 'beep', 1), (A('launch', 3), 'beep', 1), (A('launch', 4), 'beep', 1), (A('liftoff', -0.8), 'launch', 1.0), (A('liftoff', 1.0), 'crowd', 0.25),
  (A('sep', 0.6), 'pop', 0.4), (A('sep', 2.2), 'whoosh', 0.3), (A('tmi', 1.0), 'engine', 0.5), (A('tmi', 1.0), 'riser', 0.4), (A('onway'), 'swell', 0.6),
  (A('mass'), 'pop', 0.4), (A('fuel'), 'pop', 0.4), (A('payload'), 'pop', 0.4), (A('camera'), 'ding', 0.35), (A('methane'), 'ding', 0.35), (A('others'), 'ding', 0.3),
  (A('journey'), 'wind', 0.3), (A('ball'), 'ding', 0.35), (A('dsn'), 'beep', 1), (A('dsn', 1.4), 'beep', 1), (A('dsn', 2.8), 'beep', 1),
  (A('ch6', -0.5), 'boom', 0.6), (A('test4'), 'engine', 0.6), (A('worked'), 'ding', 0.6), (A('toomuch'), 'crack', 0.5), (A('toolittle'), 'whoosh', 0.6), (A('toolittle', 2.2), 'ding', 0.5),
  (A('ignite'), 'launch', 0.5), (A('ignite'), 'engine', 0.7), (A('behind'), 'boom', 0.5), (A('blackout'), 'static', 0.8), (A('waiting'), 'heartbeat', 0.6), (A('waiting', 1.2), 'heartbeat', 0.6), (A('waiting', 2.4), 'heartbeat', 0.6),
  (A('aos'), 'beep', 1.2), (A('aos', 0.3), 'beep', 1.2), (A('aos', 0.6), 'ding', 0.8), (A('success'), 'hit', 0.6), (A('success'), 'swell', 1.0), (A('cheer'), 'claps', 0.9), (A('cheer'), 'crowd', 0.6),
  (A('firstnation'), 'ding', 0.5), (A('asia'), 'ding', 0.4), (A('fourth', 0.6), 'pop', 0.3), (A('fourth', 1.5), 'pop', 0.3), (A('fourth', 2.4), 'pop', 0.3), (A('fourth', 3.3), 'hit', 0.4), (A('namaste', 0.5), 'ding', 0.5),
  (A('c450'), 'pop', 0.5), (A('gravity'), 'whoosh', 0.4), (A('perkm'), 'ding', 0.5), (A('auto'), 'horn', 1.0), (A('auto', 0.7), 'horn', 0.8), (A('photo', 0.8), 'tick', 1), (A('photo', 2.1), 'tick', 1), (A('photo', 3.4), 'tick', 1), (A('women'), 'claps', 0.5), (A('note'), 'pop', 0.4),
  (A('sixm'), 'pop', 0.4), (A('eight'), 'riser', 0.3), (A('images'), 'ding', 0.35), (A('phobos'), 'whoosh', 0.3), (A('storm'), 'wind', 0.5), (A('end22'), 'boom', 0.4), (A('end22', 1.0), 'beep', 0.6), (A('end22', 2.5), 'beep', 0.3),
  (A('lesson'), 'swell', 0.8), (A('hausla'), 'hit', 0.5), (A('hausla'), 'swell', 1.0), (A('sub'), 'pop', 0.5)]
for k in ['ch1', 'ch2', 'ch3', 'ch4', 'ch5', 'ch6', 'ch7', 'ch8', 'ch9']: ev += [(A(k, -0.15), 'whoosh', 0.5), (A(k, 0.1), 'hit', 0.35)]
sfx = np.zeros(N); mus = np.zeros(N)
def add(buf, t0, x, g=1.0):
    i = int(t0 * SR); j = min(N, i + len(x))
    if j > i >= 0: buf[i:j] += g * x[:j - i]
for t0, kind, g in ev: add(sfx, t0, KIND[kind](), g)
# story score: pad + piano, chord per 3.2 s bar
CH = [(130.8, 196.0, 261.6, 329.6), (110.0, 164.8, 220.0, 261.6), (87.3, 130.8, 174.6, 220.0), (98.0, 146.8, 196.0, 246.9)]
bar = 3.2
for i in range(int(END / bar) + 1):
    a0, b0 = int(i * bar * SR), min(N, int((i + 1) * bar * SR))
    if a0 >= N: break
    sg = tg[a0:b0] - i * bar
    for f in CH[i % 4]: mus[a0:b0] += 0.02 * (np.sin(2 * np.pi * f * sg) + 0.3 * np.sin(2 * np.pi * f * 2.003 * sg)) * np.minimum(1, sg / 1.0) * np.minimum(1, (bar - sg) / 1.0)
    for k, f in enumerate(CH[i % 4][1:]):
        add(mus, i * bar + k * bar / 3, (np.sin(2 * np.pi * f * 2 * tt(1.8)) + 0.3 * np.sin(2 * np.pi * f * 4 * tt(1.8))) * np.exp(-tt(1.8) * 2.6), 0.045)
# tense layer for the climax: pulse + low drone, fades the story score down
t_a, t_b = A('sep24'), A('success')
tense = np.zeros(N); beat = 60 / 110
for i in range(int((t_b - t_a) / beat)):
    t0 = t_a + i * beat; add(tense, t0, boom(49, 0.35), 0.45 if i % 2 == 0 else 0.25)
tense += sum(np.sin(2 * np.pi * f * tg) for f in (49, 73.4, 98)) * 0.02 * ((tg > t_a) & (tg < t_b))
w_t = np.clip((tg - t_a) / 1.5, 0, 1) * np.clip((t_b + 1.0 - tg) / 1.0, 0, 1)
# near-silence in the blackout (just a heartbeat), then the big release
quiet = 1 - 0.75 * (np.clip((tg - A('blackout')) / 0.5, 0, 1) * np.clip((A('aos') - tg) / 0.3, 0, 1))
music = (mus * (1 - 0.8 * w_t) + tense * w_t) * quiet
# narrator
w = os.path.join(ROOT, 'audio/voice48.wav'); os.makedirs(os.path.join(ROOT, 'audio'), exist_ok=True)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', os.path.join(ROOT, 'voice/voice.wav'), '-ar', str(SR), '-ac', '1', w], check=True)
v = wavfile.read(w)[1].astype(np.float64) / 32768
voice = np.zeros(N); voice[:min(N, len(v))] = v[:N]; voice /= np.abs(voice).max() + 1e-9
k = int(0.25 * SR); cs = np.cumsum(np.concatenate([np.zeros(k // 2), np.abs(voice), np.zeros(k - k // 2)]))
vact = np.clip((cs[k:] - cs[:-k])[:N] / k / (np.abs(voice).max() + 1e-9) * 6, 0, 1)
out = 0.95 * voice + music * (1 - 0.5 * vact) * 0.6 + sfx * (1 - 0.25 * vact) * 0.7
out *= np.clip((END - tg) / 1.2, 0, 1)
out = np.tanh(out * 1.15) / np.tanh(1.15)
st = np.stack([out, np.roll(out, 9)], 1)
wavfile.write(os.path.join(ROOT, 'audio/mix.wav'), SR, (st / np.abs(st).max() * 0.9 * 32767).astype(np.int16))
print('mix', END)
