import os, sys; sys.path.insert(0, os.path.dirname(__file__)); from sfxlib import build
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ev = [(0.0, 'swell', 0.6), (0.0, 'wind', 0.2), (5.24, 'ding', 0.4), (5.3, 'swell', 0.4), (7.18, 'ding', 0.3), (11.18, 'tick', 0.2), (14.1, 'engine', 0.4), (15.4, 'pop', 0.3),
      (16.8, 'swell', 0.3), (19.9, 'heartbeat', 0.35), (21.0, 'wind', 0.3), (22.28, 'engine', 0.4), (24.2, 'heartbeat', 0.3), (26.78, 'tick', 0.4), (27.5, 'tick', 0.4), (28.3, 'tick', 0.4),
      (29.1, 'hiss', 0.6), (30.3, 'wind', 0.5), (31.7, 'buzz', 0.2), (32.78, 'swell', 0.4), (33.6, 'ding', 0.4), (37.32, 'wind', 0.4), (38.6, 'heartbeat', 0.3), (40.2, 'swell', 0.3),
      (41.08, 'ding', 0.5), (42.0, 'swell', 0.5), (45.32, 'swell', 0.8), (45.4, 'ding', 0.6), (47.4, 'ding', 0.5)]
build(ROOT, ev, 'story')
