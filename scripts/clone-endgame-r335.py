#!/usr/bin/env python3
"""Clone r326 endgame probe+analyzer to r335 (lane B, 2026-12-05).
Renames r326->r335, substrate a619b5218->0e5ab3314, adds PLAN
entries 118601-118608 (118601-118602 wavesnw, 118603-118608 waves;
fresh band, prereg). Zero logic change otherwise. Byte-count
robust_write (r246 fix). History blocks mentioning r326/r311 as
prior runs are restored where blanket rename would falsify them."""
import os, time
WT = '/home/hatch/workspace/worktrees/journey2-endgame'
SUB = '0e5ab3314'

def robust_write(path, content):
    tmp = path + '.r335tmp'; last = None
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
    p = p.replace('r326', 'r335').replace('a619b5218', SUB)
    if is_probe:
        # restore history: header describes r326's own clone step
        p = p.replace(
            '// R311 probe verbatim EXCEPT renames r311->r335, PLAN 118401-118408, evidence dir\n'
            '// 2026-12-05/perseed-endgame-r335, header, substrate comment\n'
            f'// {SUB}, + PLAN-map entries 107758-107765 (fresh band, prereg\n'
            '// §FRESH-BAND) + the r311 instruments (M18b ghost-say, handoff-case\n'
            '// counter) — all named in journey-endgame-r311-prereg.md.',
            '// R326 probe verbatim EXCEPT renames r326->r335, PLAN 118601-118608, evidence dir\n'
            '// 2026-12-05/perseed-endgame-r335, header, substrate comment\n'
            f'// {SUB}. The r326 header follows: R311 probe verbatim EXCEPT renames\n'
            '// r311->r326, PLAN 118401-118408, + the r311 instruments (M18b\n'
            '// ghost-say, handoff-case counter), named in\n'
            '// journey-endgame-r311-prereg.md.')
        anchor = "118408: 'waves' };"
        assert p.count(anchor) == 1, 'PLAN anchor'
        p = p.replace(anchor, "118408: 'waves', 118601: 'wavesnw', 118602: 'wavesnw', 118603: 'waves', 118604: 'waves', 118605: 'waves', 118606: 'waves', 118607: 'waves', 118608: 'waves' };")
    robust_write(f'{WT}/scripts/{dst_name}', p)
    print('wrote', dst_name, len(p.encode('utf-8')), 'bytes')

clone('probe-endgame-r326-20261205.js', 'probe-endgame-r335-20261205.js', True)
clone('analyze-endgame-r326-20261205.js', 'analyze-endgame-r335-20261205.js', False)
print('CLONE_OK substrate', SUB)
