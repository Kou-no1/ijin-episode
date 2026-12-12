#!/usr/bin/env python3
"""Make a full private-app review using conspicuously SYNTHETIC pixels only.

CI output is safe to archive as test material; original artwork is never read.
All original/derivative dimensions and scene crop boxes follow the real plans.
"""
import argparse
import copy
import hashlib
import importlib.util
import io
import json
from pathlib import Path
import shutil
import tempfile
from zipfile import ZipFile

from PIL import Image, ImageDraw

HERE = Path(__file__).resolve().parent
APP = HERE.parent
spec = importlib.util.spec_from_file_location('private_review_fixture_builder', HERE / 'build-private-app-review.py')
builder = importlib.util.module_from_spec(spec)
spec.loader.exec_module(builder)
NOTICE = '合成テスト画像のみ・原画を含みません'


def write_json(path, value):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(value, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')


def synthetic(asset, label):
    image = Image.new('RGB', (asset['width'], asset['height']), (202, 220, 232))
    draw = ImageDraw.Draw(image)
    step = max(20, min(image.size) // 10)
    for x in range(0, image.width, step):
        draw.line((x, 0, x, image.height), fill=(128, 160, 180), width=2)
    for y in range(0, image.height, step):
        draw.line((0, y, image.width, y), fill=(128, 160, 180), width=2)
    draw.rectangle((5, 5, min(image.width-5, 460), min(image.height-5, 65)), fill='white')
    draw.text((10, 10), 'SYNTHETIC TEST IMAGE - NOT ARTWORK\n' + label, fill='black')
    stream = io.BytesIO()
    image.save(stream, format='PNG' if asset['path'].endswith('.png') else 'WEBP')
    raw = stream.getvalue()
    asset.update(bytes=len(raw), sha256=hashlib.sha256(raw).hexdigest())
    return raw


def render(destination):
    target = Path(destination).absolute()
    builder.require(not target.is_symlink() and target.resolve() != APP and APP not in target.resolve().parents,
                    'Synthetic fixture output must also be outside the repository')
    with tempfile.TemporaryDirectory(prefix='ijin-private-fixture-') as temporary:
        base = Path(temporary)
        root, source = base / 'repo', base / 'source'
        root.mkdir()
        source.mkdir()
        names = set(builder.PAGES) | {p.name for p in APP.glob('*.js')} | {p.name for p in APP.glob('*.css')} | set(builder.MANIFESTS)
        for name in names:
            path = root / name
            path.parent.mkdir(parents=True, exist_ok=True)
            shutil.copyfile(APP / name, path)
        fixed = json.loads((APP / 'assets/portraits/pack-v12.json').read_text())
        production = json.loads((APP / 'assets/portraits/production-plan.json').read_text())
        planned = {e['personId']: e for e in production['entries']}
        for entry in fixed['entries']:
            ident = entry['personId']
            for asset in [entry['original'], *entry['derivatives'].values()]:
                raw = synthetic(asset, ident + ' ' + Path(asset['path']).stem)
                path = source / 'portraits' / asset['path']
                path.parent.mkdir(parents=True, exist_ok=True)
                path.write_bytes(raw)
            planned[ident]['draftOriginalSha256'] = entry['original']['sha256']
            meta = {**copy.deepcopy(entry), 'assetId': planned[ident]['assetId'], 'likeness': planned[ident]['likeness'],
                    'references': [{'name': planned[ident]['reference']['name'],
                                    'url': planned[ident]['reference']['url'], 'status': 'source_page_located'}],
                    'reviewNotes': NOTICE}
            write_json(source / 'portraits/assets/portraits' / ident / 'meta.json', meta)
        write_json(root / 'assets/portraits/pack-v12.json', fixed)
        write_json(root / 'assets/portraits/production-plan.json', production)
        for path in sorted((APP / 'assets/scenes').glob('scene-pack-v*.json')):
            plan = json.loads(path.read_text())
            for entry in plan['entries']:
                for asset in [entry['original'], entry['main'], *(p['asset'] for p in entry['points'])]:
                    raw = synthetic(asset, entry['sceneId'] + ' ' + Path(asset['path']).stem)
                    out = source / 'scenes' / asset['path']
                    out.parent.mkdir(parents=True, exist_ok=True)
                    out.write_bytes(raw)
                entry['reviewNotes'] = NOTICE
                write_json(source / 'scenes/assets/scenes' / entry['sceneId'] / 'meta.json', entry)
            write_json(root / 'assets/scenes' / path.name, plan)
        receipt = json.loads((APP / 'planning/portrait-next-batch-02-first-two.generated.json').read_text())
        archive = base / receipt['archiveFilename']
        package = {'status': 'review_pending', 'formalApproval': False, 'publicRegistration': False, 'entries': []}
        with ZipFile(archive, 'w') as z:
            for entry in receipt['entries']:
                asset = {**entry['original'], 'path': entry['original']['archivePath']}
                raw = synthetic(asset, entry['personId'] + ' ORIGINAL ONLY')
                for key in ('bytes', 'sha256'):
                    entry['original'][key] = asset[key]
                z.writestr(archive.stem + '/' + asset['path'], raw)
                package['entries'].append({'personId': entry['personId'], 'status': 'review_pending',
                    'rightsStatus': 'pending_review', 'publicRegistration': False,
                    'original': {key: asset[key] for key in ('width', 'height', 'bytes', 'sha256')}})
            z.writestr(archive.stem + '/generation-record.json', json.dumps(package))
            z.writestr(archive.stem + '/START.html', NOTICE)
            z.writestr(archive.stem + '/README.md', NOTICE)
        write_json(root / 'planning/portrait-next-batch-02-first-two.generated.json', receipt)
        for name in ('portrait-next-batch-02-first-two.sources.json', 'portrait-next-batch-02.json'):
            shutil.copyfile(APP / 'planning' / name, root / 'planning' / name)
        report = builder.build_review(source, target, archive, root=root)
        report.update(qaFixture=True, originalArtworkIncluded=False, fixtureNotice=NOTICE)
        write_json(target / 'PRIVATE_REVIEW_BUILD.json', report)
        for path in target.glob('*.html'):
            text = path.read_text()
            text = text.replace('<strong>' + builder.NOTICE + '</strong>',
                                '<strong>' + builder.NOTICE + '｜' + NOTICE + '</strong>')
            path.write_text(text, encoding='utf-8')
        print(json.dumps({k: report[k] for k in ('qaFixture', 'originalArtworkIncluded', 'portraitCount',
                                                'originalOnlyPortraitCount', 'sceneCount', 'imageCount')}, ensure_ascii=False))


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('destination', type=Path)
    render(parser.parse_args().destination)
