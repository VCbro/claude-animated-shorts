import os, sys; sys.path.insert(0, os.path.dirname(__file__)); from sfxlib import build
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ev = [(0.0, 'boom', 0.8), (0.0, 'hiss', 0.6), (0.4, 'crack', 0.5), (3.72, 'whoosh', 0.5), (4.0, 'engine', 0.9), (4.3, 'boom', 0.8), (4.4, 'riser', 0.6), (6.98, 'whoosh', 0.5), (8.0, 'pop', 0.3),
      (11.13, 'heartbeat', 0.5), (11.8, 'buzz', 0.4), (12.75, 'boom', 1.0), (12.75, 'crack', 0.8), (12.8, 'hiss', 0.8), (13.2, 'alarm', 0.5), (14.7, 'buzz', 0.3), (16.48, 'whoosh', 0.5), (16.7, 'swell', 0.5),
      (19.88, 'whoosh', 0.4), (20.3, 'tick', 0.4), (20.8, 'tick', 0.4), (21.6, 'swell', 0.4), (26.48, 'heartbeat', 0.6), (27.0, 'alarm', 0.3), (29.8, 'whoosh', 0.4), (30.5, 'pop', 0.4),
      (32.3, 'hiss', 0.3), (33.0, 'hit', 0.4), (33.4, 'hit', 0.4), (33.8, 'hit', 0.4), (35.0, 'ding', 0.6), (37.08, 'wind', 0.5), (37.2, 'swell', 0.5), (41.34, 'hiss', 0.9), (41.4, 'wind', 0.7),
      (42.2, 'pop', 0.8), (42.35, 'pop', 0.7), (42.5, 'pop', 0.7), (44.25, 'boom', 0.5), (44.3, 'hiss', 0.5), (44.5, 'ding', 0.7), (45.54, 'swell', 0.7)]
build(ROOT, ev, 'story')
