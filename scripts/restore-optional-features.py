#!/usr/bin/env python3
"""Restore independently archived portfolio features using only Python's standard library."""
import argparse,json,re,shutil
from pathlib import Path
root=Path(__file__).resolve().parents[1];public=root/'dist' if (root/'dist/index.html').exists() else root
archive=root/'archive/optional-features-v204';data=json.loads((archive/'feature-manifest.json').read_text())
p=argparse.ArgumentParser();p.add_argument('--strudel-audio',action='store_true');p.add_argument('--playground-doodles',action='store_true');p.add_argument('--component-motion',action='store_true');p.add_argument('--all',action='store_true');args=p.parse_args()
if not any(vars(args).values()):p.error('Choose --strudel-audio, --playground-doodles, --component-motion, or --all.')
f=public/'about/index.html';s=f.read_text()
def restore_marker(text,marker,replacement):
 token='<!--'+marker+'-->'
 if token not in text:raise SystemExit('Restoration marker missing or feature already restored: '+marker)
 return text.replace(token,replacement,1)
if args.strudel_audio or args.all:
 for beat,markup in data['strudel']['controls'].items():s=restore_marker(s,'archived-strudel-controls:beat-'+beat,markup)
 s=restore_marker(s,'archived-strudel-player',data['strudel']['script'])
 s=re.sub(r'(<!--strudel-description-start-->).*?(<!--strudel-description-end-->)',lambda m:m[1]+data['strudel']['description']+m[2],s,flags=re.S)
 shutil.copy2(archive/'strudel-player.js',public/'strudel-player.js')
 for name in data['strudel']['assets']:shutil.copy2(archive/'assets'/name,public/'assets'/name)
if args.playground_doodles or args.all:
 for key,markup in data['doodles'].items():s=restore_marker(s,'archived-playground-doodle:'+key,markup)
f.write_text(s)
if args.component_motion or args.all:
 f=public/'design-system/index.html';s=f.read_text();s,n=re.subn(r' data-motion-archived(?:="[^"]*")?','',s,count=1)
 if not n:raise SystemExit('Component motion is already enabled or its archive flag is missing.')
 f.write_text(s)
print('Selected features restored. Review the layouts and increment asset cache versions before publishing.')
