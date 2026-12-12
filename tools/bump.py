#!/usr/bin/env python3
"""Bump the build number before every push, so installed copies see the update.
Raises VERSION in sw.js and the lf-build meta in index.html together. Run from the repo root."""
import re,pathlib
r=pathlib.Path(__file__).resolve().parent.parent
sw=(r/'sw.js').read_text();m=re.search(r"VERSION='lanternfall-([\d.]+)-(\d+)'",sw);n=int(m.group(2))+1
(r/'sw.js').write_text(sw.replace(m.group(0),"VERSION='lanternfall-%s-%d'"%(m.group(1),n)))
h=(r/'index.html').read_text();h2,c=re.subn(r'<meta name="lf-build" content="\d+">','<meta name="lf-build" content="%d">'%n,h)
assert c==1,'lf-build meta not found';(r/'index.html').write_text(h2);print('build',n)
