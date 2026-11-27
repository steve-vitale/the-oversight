cd "$(dirname "$0")"; for f in "$@"; do python -c "
import sys;f=sys.argv[1];h=sys.argv[2]
s=open(f).read().replace('//PRELUDE',open('prelude.js').read()).replace('const H = 844;','const H = '+h+';')
open('built-'+f.replace('.js','')+'-'+h+'.js','w').write(s)" "$f" 844; python -c "
import sys;f=sys.argv[1];h=sys.argv[2]
s=open(f).read().replace('//PRELUDE',open('prelude.js').read()).replace('const H = 844;','const H = '+h+';')
open('built-'+f.replace('.js','')+'-'+h+'.js','w').write(s)" "$f" 736; done
