#!/usr/bin/env python3
"""Validate a fixed portrait pack and install missing draft folders; never approve them."""
import argparse, hashlib, io, json, re, shutil, stat, tempfile, zipfile
from pathlib import Path
from PIL import Image
ROOT = Path(__file__).resolve().parents[1]
def load_plan(zpath):
    match = re.fullmatch(r'ijin_portrait_pack_v([0-9]{2,4})\.zip', zpath.name)
    if not match: raise ValueError('Unexpected pack filename')
    version = match.group(1)
    path = ROOT / 'assets/portraits' / ('pack-v'+version+'.json')
    if not path.is_file(): raise ValueError('No trusted repository plan: '+path.name)
    plan = json.loads(path.read_text(encoding='utf-8'))
    if plan.get('version') != 1 or plan.get('packageName') != zpath.name or plan.get('pack') != 'portrait-pack-v'+version or plan.get('status') != 'review_pending':
        raise ValueError('Trusted plan does not match pack')
    if not isinstance(plan.get('entries'), list) or not 1 <= len(plan['entries']) <= 24:
        raise ValueError('Pack must contain 1–24 persons')
    if zpath.stat().st_size > 95_000_000: raise ValueError('Pack exceeds 95 MB')
    return plan

def verify(zpath, plan):
    files = {}
    expected = {'README.md', 'PORTRAIT_PACK_MANIFEST.json'}
    with zipfile.ZipFile(zpath) as z:
        names = z.namelist()
        if len(names) != len(set(names)) or len(names) != 2 + 5 * len(plan['entries']):
            raise ValueError('Unexpected or duplicate ZIP entries')
        for e in plan['entries']:
            pid = e['personId']
            if not re.fullmatch(r'(?:\d{3}|[A-Z]\d{2})', pid) or pid in files:
                raise ValueError('Invalid person ID')
            prefix = f'assets/portraits/{pid}/'
            paths = [prefix+'meta.json'] + [a['path'] for a in [e['original'], *e['derivatives'].values()]]
            if len(set(paths)) != 5 or any(not p.startswith(prefix) or '/' in p[len(prefix):] for p in paths):
                raise ValueError('Invalid asset paths')
            expected.update(paths)
            for path in paths:
                info = z.getinfo(path)
                if info.file_size > 20_000_000 or stat.S_ISLNK(info.external_attr >> 16):
                    raise ValueError('Oversized or symlink asset: '+path)
            m = json.loads(z.read(paths[0]))
            for key in ('personId','name','generator','status','rightsStatus','original','derivatives'):
                if m.get(key) != e[key]: raise ValueError('Metadata mismatch: '+pid+' '+key)
            if m['status'] != 'review_pending' or m['rightsStatus'] != 'pending_review':
                raise ValueError('Only review-pending files may be imported')
            for asset in [e['original'], *e['derivatives'].values()]:
                path = asset['path']; raw = z.read(path)
                if hashlib.sha256(raw).hexdigest() != asset['sha256'] or ('bytes' in asset and len(raw) != asset['bytes']):
                    raise ValueError('Asset hash or size mismatch: '+path)
                with Image.open(io.BytesIO(raw)) as im:
                    if im.size != (asset['width'],asset['height']) or im.format != ('PNG' if path.endswith('.png') else 'WEBP'):
                        raise ValueError('Invalid image: '+path)
                    im.verify()
            files[pid] = {Path(p).name:z.read(p) for p in paths}
        if set(names) != expected: raise ValueError('Unexpected or missing ZIP entry')
        if z.getinfo('PORTRAIT_PACK_MANIFEST.json').file_size > 100_000 or json.loads(z.read('PORTRAIT_PACK_MANIFEST.json')) != plan:
            raise ValueError('Pack manifest differs from repository plan')
    return files

def install(files, base):
    missing=[]
    for pid, content in files.items():
        target=base/pid
        if target.is_symlink(): raise ValueError('Refusing symlink folder '+pid)
        if not target.exists(): missing.append(pid); continue
        if not target.is_dir(): raise ValueError('Invalid existing folder '+pid)
        for name,data in content.items():
            path=target/name
            if path.is_symlink() or not path.is_file():
                raise ValueError('Missing or unsafe existing file: '+str(path))
            actual = path.read_bytes()
            if actual == data: continue
            if name == 'meta.json':
                before, after = json.loads(data), json.loads(actual)
                keys = ('personId','name','assetId','generator','likeness','original','derivatives')
                if all(before.get(k) == after.get(k) for k in keys) and after.get('status') in ('review_pending','approved') and after.get('rightsStatus') in ('pending_review','approved'):
                    continue  # preserve human review notes and approval; never rewrite existing metadata
            raise ValueError('Existing file differs; refusing overwrite: '+str(path))
    with tempfile.TemporaryDirectory(prefix='.portrait-pack-',dir=base) as temp:
        stage=Path(temp); installed=[]
        try:
            for pid in missing:
                p=stage/pid; p.mkdir()
                for name,data in files[pid].items(): (p/name).write_bytes(data)
            for pid in missing:
                target=base/pid
                if target.exists() or target.is_symlink(): raise ValueError('Folder appeared during import '+pid)
                (stage/pid).rename(target); installed.append(target)
        except Exception:
            for path in installed: shutil.rmtree(path)
            raise
    return len(missing)

def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('zip', type=Path); p.add_argument('--import',dest='do_import',action='store_true')
    args=p.parse_args(); plan=load_plan(args.zip)
    files=verify(args.zip, plan)
    if args.do_import:
        count=install(files, ROOT/'assets/portraits'); print(f'Imported {count} new draft folders; {len(files)-count} already matched. Approval manifest unchanged.')
    else: print(f'Verified {len(files)} draft portraits, {4*len(files)} images. No changes.')
if __name__ == '__main__': main()
