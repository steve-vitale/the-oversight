# python tools/build.py <data.json>: index.html = template.html with a real save's extract inlined (no node needed)
import json, sys, os
here = os.path.dirname(os.path.abspath(__file__)); root = os.path.dirname(here)
data = json.load(open(sys.argv[1], encoding='utf-8'))
t = open(os.path.join(root, 'template.html'), encoding='utf-8').read()
out = t.replace('__DATA__', json.dumps(data, ensure_ascii=False).replace('<', '\\u003c'))
open(os.path.join(root, 'index.html'), 'w', encoding='utf-8').write(out)
print('wrote index.html', len(out))
