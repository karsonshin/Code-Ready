"""Adds <script> tags for round-5 data files that exist on disk (idempotent). Run, then python tools/build-sw.py."""
import os, re
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); p = os.path.join(R, 'index.html')
s = open(p, encoding='utf8').read()
def tag(f): return '<script defer src="%s"></script>\n' % f
def add(after, files):
    global s
    for f in files:
        if os.path.exists(os.path.join(R, f)) and tag(f) not in s:
            i = s.index(after); s = s[:i] + tag(f) + s[i:]
# data files load BEFORE the view that reads them
add('<script defer src="js/views/cs.js"></script>', ['data/cs/data-engineering.js', 'data/cs/data-modeling.js', 'data/cs/spark.js', 'data/cs/streaming.js', 'data/cs/data-science.js', 'data/cs/python-data.js', 'data/cs/sql-data.js', 'data/cs/sql-data-ex.js'])
add('<script defer src="js/views/certs.js"></script>', ['data/certs/dp-700.js', 'data/certs/dp-900.js', 'data/certs/az-900.js', 'data/certs/databricks-de-associate.js', 'data/certs/databricks-de-professional.js'])
open(p, 'w', encoding='utf8').write(s); print('wired')
