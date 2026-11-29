import os, sys; sys.path.insert(0, os.path.dirname(__file__)); from sfxlib import build
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ev = [(0.0, 'crack', 0.8), (0.0, 'wind', 0.8), (0.6, 'hit', 0.5), (1.6, 'crack', 0.6), (3.98, 'swell', 0.5), (4.2, 'wind', 0.5), (9.04, 'wind', 0.6), (9.6, 'crack', 0.7), (10.4, 'crack', 0.8),
      (11.24, 'boom', 0.7), (11.3, 'hiss', 0.6), (12.58, 'wind', 0.5), (15.7, 'whoosh', 0.4), (16.0, 'wind', 0.4), (20.74, 'boom', 0.6), (20.8, 'wind', 0.9), (21.5, 'hiss', 0.8), (23.0, 'boom', 0.5),
      (24.0, 'swell', 0.6), (26.78, 'whoosh', 0.4), (27.0, 'wind', 0.7), (29.4, 'heartbeat', 0.5), (33.32, 'swell', 0.6), (33.5, 'engine', 0.5), (34.0, 'tick', 0.4), (34.5, 'tick', 0.4), (35.0, 'tick', 0.4),
      (35.5, 'ding', 0.7), (37.3, 'whoosh', 0.3), (40.7, 'swell', 0.8), (40.8, 'ding', 0.7), (43.12, 'whoosh', 0.5), (43.3, 'swell', 0.5), (44.0, 'heartbeat', 0.3)]
build(ROOT, ev, 'story')
