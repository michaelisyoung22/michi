"""Build an isolated static host test tree. Usage: python bundle.py NEW_DIRECTORY"""
from pathlib import Path
import shutil,sys
root=Path(__file__).resolve().parent
target=Path(sys.argv[1]).resolve()
if target.exists() or root in target.parents:
 raise SystemExit('Use a new directory outside the app')
app=target/'station/asia'
patterns=['*.js','*.css','*.woff2','*.webp','*.png','*.svg','index.html','manifest.webmanifest','heights.json','*LICENSE.txt','font-license.txt','SOURCES.md','README.md','coverage.csv','areas/*.json','maps/*.webp','ocr/*.js','ocr/*.txt','ocr/*.gz','preview/*.css','preview/*.mjs','preview/*.js','preview/index.html','preview/*.json','preview/*.svg','preview/*.txt','preview/geometry/*.bin','preview/geometry/*.json']
files=set()
for pattern in patterns:
 for p in root.glob(pattern):
  if p.name.endswith(('-test.mjs','-check.mjs')) or p.name=='test.mjs':continue
  assert not p.is_symlink() and root in p.resolve().parents and p.stat().st_size<=25*1024**2
  files.add(p)
for p in files:
 dest=app/p.relative_to(root)
 dest.parent.mkdir(parents=True,exist_ok=True)
 shutil.copyfile(p,dest)
assert not (app/'services').exists() and len(files)<20000
(target/'index.html').write_text('<!doctype html><meta charset="utf-8"><meta http-equiv="refresh" content="0;url=./station/asia/"><a href="./station/asia/">Michi</a>')
(target/'_headers').write_text('/*\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n  Permissions-Policy: camera=(self), geolocation=(self), microphone=(self)\n/station/asia/preview/sw.js\n  Cache-Control: no-cache\n/station/asia/sw.js\n  Cache-Control: no-cache\n')
print(len(files),'assets')
