import os, sys; sys.path.insert(0, os.path.dirname(__file__)); from sfxlib import build
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ev = [(0.0, 'swell', 0.5), (3.5, 'wind', 0.5), (3.6, 'engine', 0.3), (6.0, 'pop', 0.3), (8.94, 'engine', 0.6), (9.0, 'alarm', 0.4), (11.3, 'hit', 0.5), (12.21, 'whoosh', 0.4),
      (13.4, 'tick', 0.4), (13.9, 'tick', 0.4), (14.4, 'tick', 0.4), (15.3, 'alarm', 0.5), (16.2, 'hit', 0.6), (18.98, 'whoosh', 0.3), (20.9, 'pop', 0.3), (21.7, 'pop', 0.3), (22.4, 'pop', 0.3),
      (24.42, 'heartbeat', 0.6), (25.5, 'buzz', 0.4), (27.22, 'crack', 0.7), (27.5, 'crack', 0.6), (27.75, 'crack', 0.6), (28.4, 'hiss', 0.6), (29.0, 'whoosh', 0.6), (31.4, 'heartbeat', 0.5),
      (37.3, 'swell', 0.7), (38.2, 'ding', 0.3), (40.1, 'wind', 0.3), (40.7, 'ding', 0.6), (41.2, 'swell', 0.6), (45.1, 'swell', 0.7)]
build(ROOT, ev, 'story')
