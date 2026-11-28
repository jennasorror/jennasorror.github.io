#!/usr/bin/env python3
"""Restore only the independently archived homepage illustrations."""
from pathlib import Path
import json,shutil
root=Path(__file__).resolve().parents[1];public=root/'dist' if (root/'dist/index.html').exists() else root
archive=root/'archive/homepage-illustrations-v230';page=public/'index.html';source=page.read_text()
for item in json.loads((archive/'illustrations.json').read_text()):
 marker='<!--archived-headline-illustration:'+item['key']+'-->'
 if source.count(marker)!=1:raise SystemExit('Archive marker missing or ambiguous; no files changed.')
 source=source.replace(marker,item['markup'],1)
page.write_text(source)
for name in ['headline-pointer-v222.svg','headline-newspaper-v222.svg']:shutil.copyfile(archive/name,public/'assets'/name)
print('Homepage illustrations restored locally. Refresh cache versions and review before publishing.')
