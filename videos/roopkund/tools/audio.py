import os, sys; sys.path.insert(0, os.path.dirname(__file__)); from sfxlib import build
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ev = [(0.0, 'wind', 0.6), (0.0, 'swell', 0.4), (2.94, 'hit', 0.6), (2.98, 'heartbeat', 0.4), (5.56, 'wind', 0.5), (9.0, 'wind', 0.4), (10.3, 'crack', 0.4), (11.2, 'ding', 0.4),
      (13.46, 'swell', 0.3), (13.8, 'pop', 0.3), (14.55, 'pop', 0.3), (15.3, 'pop', 0.3), (17.5, 'wind', 0.4), (19.42, 'whoosh', 0.5), (19.8, 'buzz', 0.4), (22.2, 'riser', 0.4),
      (25.2, 'hit', 0.7), (27.0, 'swell', 0.4), (29.4, 'ding', 0.4), (31.62, 'swell', 0.4), (32.0, 'ding', 0.5), (34.24, 'whoosh', 0.5), (38.3, 'riser', 0.5), (41.4, 'hit', 0.5),
      (42.74, 'wind', 0.6), (42.8, 'heartbeat', 0.4), (45.0, 'swell', 0.5), (47.0, 'wind', 0.5)]
build(ROOT, ev, 'tense')
