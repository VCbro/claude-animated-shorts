import os, sys; sys.path.insert(0, os.path.dirname(__file__)); from sfxlib import build
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ev = [(0.0, 'swell', 0.5), (0.3, 'hit', 0.5), (2.6, 'pop', 0.3), (5.92, 'wind', 0.4), (6.2, 'ding', 0.5), (9.8, 'ding', 0.4), (10.8, 'whoosh', 0.4), (13.32, 'wind', 0.4), (16.0, 'ding', 0.3),
      (18.5, 'hit', 0.6), (20.6, 'swell', 0.3), (24.26, 'whoosh', 0.3), (25.6, 'hit', 0.5), (27.0, 'riser', 0.5), (28.3, 'hit', 0.7), (30.2, 'hit', 0.5), (31.8, 'swell', 0.4),
      (34.1, 'riser', 0.7), (35.2, 'boom', 0.6), (36.6, 'ding', 0.8), (36.7, 'swell', 0.8), (40.72, 'wind', 0.5), (41.0, 'ding', 0.6), (44.98, 'swell', 0.7), (47.0, 'ding', 0.5)]
build(ROOT, ev, 'story')
