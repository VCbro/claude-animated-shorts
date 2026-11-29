import os, sys; sys.path.insert(0, os.path.dirname(__file__)); from sfxlib import build
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ev = [(0.0, 'swell', 0.6), (0.2, 'ding', 0.3), (1.2, 'ding', 0.25), (2.4, 'boom', 0.5), (2.4, 'riser', 0.3), (4.7, 'wind', 0.25), (6.6, 'ding', 0.4),
      (7.9, 'hit', 0.4), (8.2, 'hit', 0.4), (8.5, 'hit', 0.4), (8.8, 'hit', 0.4), (9.74, 'tick', 0.3), (10.5, 'tick', 0.3), (12.38, 'swell', 0.3), (13.0, 'tick', 0.3), (13.8, 'tick', 0.3), (14.6, 'tick', 0.3), (15.4, 'tick', 0.3),
      (16.9, 'whoosh', 0.5), (17.4, 'riser', 0.3), (22.4, 'ding', 0.5), (23.02, 'hit', 0.5), (25.78, 'swell', 0.4), (27.6, 'ding', 0.6), (29.5, 'wind', 0.5), (30.5, 'heartbeat', 0.3),
      (32.6, 'engine', 0.6), (34.24, 'hit', 0.4), (36.9, 'ding', 0.6), (37.8, 'riser', 0.4), (39.65, 'pop', 0.5), (41.9, 'ding', 0.7), (42.0, 'swell', 0.6),
      (42.36, 'heartbeat', 0.35), (44.86, 'swell', 0.7), (46.2, 'ding', 0.5), (48.5, 'ding', 0.3)]
build(ROOT, ev, 'story')
