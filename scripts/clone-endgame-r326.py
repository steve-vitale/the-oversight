#!/usr/bin/env python3
"""Clone r311 endgame probe+analyzer to r326 (lane B, 2026-12-05).
Renames r311->r326, substrate 04301e1b2->a619b5218, adds PLAN
entries 118401-118408 (118401-118402 wavesnw, 118403-118408 waves;
fresh band, prereg). Zero logic change otherwise. Byte-count
robust_write (r246 fix). History blocks mentioning r311 as prior
run are restored where blanket rename would falsify them."""
import os, time
WT = '/home/hatch/workspace/worktrees/journey2-endgame'
SUB = 'a619b5218'

def robust_write(path, content):
    tmp = path + '.r326tmp'; last = None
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
    p = p.replace('r311', 'r326').replace('04301e1b2', SUB)
    # restore history: r311 additions block was r311's own
    p = p.replace('+ the r326 instruments (M18b ghost-say, handoff-case',
                  '+ the r311 instruments (M18b ghost-say, handoff-case')
    p = p.replace('journey-endgame-r326-prereg.md. The r264 additions',
                  'journey-endgame-r311-prereg.md. The r264 additions')
    if is_probe:
        anchor = "118208: 'waves' };"
        assert p.count(anchor) == 1, 'PLAN anchor'
        p = p.replace(anchor, "118208: 'waves', 118401: 'wavesnw', 118402: 'wavesnw', 118403: 'waves', 118404: 'waves', 118405: 'waves', 118406: 'waves', 118407: 'waves', 118408: 'waves' };")
        p = p.replace("// R296 probe verbatim EXCEPT renames r296->r326, PLAN 118201-118208, evidence dir\n// 2026-12-05/perseed-endgame-r326, header, substrate comment",
                      "// R311 probe verbatim EXCEPT renames r311->r326, PLAN 118401-118408, evidence dir\n// 2026-12-05/perseed-endgame-r326, header, substrate comment")
    robust_write(f'{WT}/scripts/{dst_name}', p)
    print('wrote', dst_name, len(p.encode('utf-8')), 'bytes')

clone('probe-endgame-r311-20261205.js', 'probe-endgame-r326-20261205.js', True)
clone('analyze-endgame-r311-20261205.js', 'analyze-endgame-r326-20261205.js', False)
print('CLONE_OK substrate', SUB)
