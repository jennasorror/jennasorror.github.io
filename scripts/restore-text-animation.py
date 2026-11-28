#!/usr/bin/env python3
"""Restore the independently archived shared Home/About text animation."""
from pathlib import Path
root=Path(__file__).resolve().parents[1]
public=root/'dist' if (root/'dist/index.html').exists() else root
archive=root/'archive/text-animation-v229'
app=public/'app.js';text=app.read_text();anchor='// Fixed specimen canvases'
if "document.querySelectorAll('[data-resolving-type]')" in text:raise SystemExit('Text animation is already restored.')
if anchor not in text:raise SystemExit('Restoration anchor is missing; no files changed.')
pages=[(public/'index.html','home-name'),(public/'about/index.html','about-heading')]
changes=[]
for page,key in pages:
 source=page.read_text();marker='data-archived-typing="'+key+'"'
 if source.count(marker)!=1:raise SystemExit('Heading marker is missing or ambiguous; no files changed.')
 changes.append((page,source.replace(marker,'data-resolving-type=""',1)))
app.write_text(text.replace(anchor,(archive/'animation.js').read_text()+anchor,1))
for page,source in changes:page.write_text(source)
print('Text animation restored locally. Refresh cache versions and review before publishing.')
