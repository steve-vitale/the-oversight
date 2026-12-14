#!/usr/bin/env python3
"""Clone r296 endgame probe+analyzer to r311 (lane B, 2026-12-05).
Renames r296->r311, dates 20261128->20261205 / 2026-11-28->2026-12-05,
substrate 6dc7304ae->SUBSTRATE (filled at clone time), restores the
r296 ADDITIONS history block, adds PLAN entries 118201-118208
(118201-118202 wavesnw, 118203-118208 waves; fresh band, prereg).
Zero logic change otherwise. Byte-count robust_write (r246 fix)."""
import os, sys, time
WT = '/home/hatch/workspace/worktrees/journey2-endgame'
SUB = sys.argv[1] if len(sys.argv) > 1 else '2b26e128b'

def robust_write(path, content):
    tmp = path + '.r311tmp'; last = None
    for _ in range(150):
        try:
            with open(tmp, 'w') as f: f.write(content)
            if os.path.getsize(tmp) != len(content.encode('utf-8')):
                raise IOError('short write')
            os.rename(tmp, path); return
        except (PermissionError, OSError) as e:
            last = e
            try: os.remove(tmp)
            except OSError: pass
            time.sleep(2)
    raise last

def clone(src_name, dst_name, is_probe):
    p = open(f'{WT}/scripts/{src_name}').read()
    assert p.count('6dc7304ae') >= 1 or not is_probe
    p = p.replace('r296', 'r311').replace('20261128', '20261205')
    p = p.replace('2026-11-28', '2026-12-05').replace('6dc7304ae', SUB)
    # restore r296 ADDITIONS history (blanket rename re-dated it)
    a = "// r311 ADDITIONS (prereg §FRESH-BAND + Q1/Q5, probe-side only, zero src/js):\n// PLAN-map entries 107758-107759 'wavesnw' + 107760-107765 'waves'"
    if a in p:
        p = p.replace(a, "// r296 ADDITIONS (prereg §FRESH-BAND + Q1/Q5, probe-side only, zero src/js):\n// PLAN-map entries 107758-107759 'wavesnw' + 107760-107765 'waves'")
    if is_probe:
        anchor = "107765: 'waves' };"
        assert p.count(anchor) == 1, 'PLAN anchor'
        p = p.replace(anchor, "107765: 'waves', 118201: 'wavesnw', 118202: 'wavesnw', 118203: 'waves', 118204: 'waves', 118205: 'waves', 118206: 'waves', 118207: 'waves', 118208: 'waves' };")
        # header note
        p = p.replace("// R275 probe verbatim EXCEPT renames r275->r311,",
                      "// R296 probe verbatim EXCEPT renames r296->r311, PLAN 118201-118208,")
    robust_write(f'{WT}/scripts/{dst_name}', p)
    print('wrote', dst_name, len(p.encode('utf-8')), 'bytes')

clone('probe-endgame-r296-20261128.js', 'probe-endgame-r311-20261205.js', True)
clone('analyze-endgame-r296-20261128.js', 'analyze-endgame-r311-20261205.js', False)
print('CLONE_OK substrate', SUB)
