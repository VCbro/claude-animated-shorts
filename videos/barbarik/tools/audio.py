import os, sys; sys.path.insert(0, os.path.dirname(__file__)); from sfxlib import build
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ev = [(0.0, 'whoosh', 0.6), (0.15, 'whoosh', 0.5), (0.3, 'whoosh', 0.5), (0.0, 'swell', 0.5), (2.32, 'hit', 0.5), (3.88, 'ding', 0.4), (5.0, 'ding', 0.3), (5.6, 'ding', 0.3),
      (7.48, 'wind', 0.3), (7.9, 'riser', 0.4), (9.2, 'hit', 0.4), (9.85, 'whoosh', 0.5), (10.1, 'tick', 0.5), (10.4, 'tick', 0.5), (10.7, 'tick', 0.5), (11.05, 'whoosh', 0.6), (11.9, 'crack', 0.5),
      (12.6, 'swell', 0.3), (16.3, 'wind', 0.3), (18.5, 'ding', 0.7), (18.55, 'swell', 0.5), (22.4, 'riser', 0.4), (23.18, 'whoosh', 0.6), (23.6, 'whoosh', 0.4), (24.1, 'whoosh', 0.4),
      (25.0, 'whoosh', 0.3), (27.55, 'ding', 0.6), (29.7, 'heartbeat', 0.5), (31.4, 'boom', 0.4), (32.2, 'boom', 0.4), (33.0, 'boom', 0.5), (33.6, 'boom', 0.6), (34.6, 'heartbeat', 0.4),
      (34.94, 'swell', 0.4), (37.1, 'swell', 0.5), (39.2, 'riser', 0.4), (39.7, 'ding', 0.8), (39.75, 'swell', 0.8), (42.84, 'swell', 0.5), (45.9, 'ding', 0.7), (48.2, 'whoosh', 0.5)]
build(ROOT, ev, 'story')
