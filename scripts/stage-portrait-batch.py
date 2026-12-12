#!/usr/bin/env python3
"""Stage a verified portrait ZIP OUTSIDE the public repository; never approve it.

Usage:
  python scripts/stage-portrait-batch.py /path/to/ijin_portrait_pack_v12.zip /path/to/private-review/batch01
The destination must not exist and must not be inside the repository.
"""
import argparse
import importlib.util
from html import escape
import json
import os
import re
import shutil
import tempfile
from pathlib import Path
from zipfile import ZipFile

ROOT = Path(__file__).resolve().parents[1]
DEFAULT_PLAN = ROOT / 'assets' / 'portraits' / 'production-plan.json'

def load_module(name, filename):
    spec = importlib.util.spec_from_file_location(name, Path(__file__).with_name(filename))
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def load_checker():
    return load_module('portrait_batch_checker', 'check-portrait-batch.py').check_batch


def check_versioned_pack(archive, plan, root):
    """Use the versioned importer's fixed plan, without installing any assets."""
    importer = load_module('portrait_pack_importer', 'import-portrait-pack.py')
    importer.ROOT = Path(root).resolve()
    fixed = importer.load_plan(archive)
    files = importer.verify(archive, fixed)
    entries = plan['entries']
    ids = [entry['personId'] for entry in entries]
    require(ids and len(ids) == len(set(ids)), 'Invalid production plan IDs')
    require(set(files) == set(ids), 'Verified ID set differs from production plan')
    checker = load_module('portrait_batch_images', 'check-portrait-batch.py')
    result = []
    for entry in entries:
        ident = entry['personId']
        content = files[ident]
        meta = json.loads(content['meta.json'])
        # Keep the original batch's provenance and image checks in addition to
        # the fixed pack manifest, hashes and paths checked by the importer.
        require(meta.get('assetId') == entry['assetId'], 'Wrong asset identity: ' + ident)
        require(meta.get('likeness') == entry['likeness'], 'Likeness type mismatch: ' + ident)
        require(any(ref.get('url') == entry['reference']['url'] for ref in (meta.get('references') or [])), 'Missing planned reference: ' + ident)
        original = content['original.png']
        original_size = checker.read_image(original, 'PNG')
        require(min(original_size) >= 480, 'Original too small: ' + ident)
        require(checker.sha(original) == entry.get('draftOriginalSha256'), 'Original SHA-256 mismatch: ' + ident)
        for variant, size in checker.VARIANTS.items():
            actual = checker.read_image(content['portrait-' + variant + '.webp'], 'WEBP', size)
            require(actual[0] <= original_size[0] and actual[1] <= original_size[1], 'Upscaled derivative: ' + ident)
        result.append({'personId': ident, 'original': list(original_size), 'verifiedImages': 1 + len(checker.VARIANTS), 'status': 'review_pending'})
    return result

def require(condition, message):
    if not condition:
        raise ValueError(message)

def validate_destination(destination, root):
    requested = Path(destination).expanduser()
    require(not requested.is_symlink(), 'Destination must not be a symlink')
    target = requested.resolve()
    root = Path(root).resolve()
    require(target != root and root not in target.parents, 'Destination must be OUTSIDE the repository')
    require(not target.exists() and not target.is_symlink(), 'Destination already exists; choose a new review folder')
    require(target.parent.is_dir(), 'Destination parent must exist')
    return target

def review_record(entry, verified):
    return {
        'personId': entry['personId'],
        'name': entry['name'],
        'assetId': entry['assetId'],
        'likeness': entry['likeness'],
        'reference': entry['reference'],
        'originalSize': verified['original'],
        'originalSha256': entry['draftOriginalSha256'],
        'checks': {
            'archive_integrity': 'passed',
            'appearance': 'not_reviewed',
            'historical_context': 'not_reviewed',
            'composition_and_crop': 'not_reviewed',
            'source_and_rights': 'not_reviewed',
            'educational_label': 'not_reviewed',
            'publication': 'not_approved',
        },
        'reviewer': None,
        'reviewedAt': None,
        'notes': '',
    }


def render_gallery(report):
    def e(value):
        return escape(str(value), quote=True)

    def source_link(ref):
        url = str(ref.get('url', ''))
        if not url.startswith('https://'):
            return '<span>参考資料のURLを要確認</span>'
        return '<a href="' + e(url) + '" target="_blank" rel="noopener noreferrer">' + e(ref.get('name', '参考資料')) + '</a>'

    cards = []
    for row in report['entries']:
        ident = row['personId']
        # IDs came from the verified plan; permit only the application's existing ID format.
        require(len(ident) == 3 and ident.isascii() and (ident.isdigit() or (ident[0].isupper() and ident[1:].isdigit())), 'Invalid portrait ID')
        base = 'assets/portraits/' + ident + '/'
        refs = [source_link(row['reference'])]
        if row['reference'].get('additionalUrl'):
            refs.append(source_link({'url': row['reference']['additionalUrl'], 'name': '補足資料'}))
        label = {'historical_photo': '史料写真を参考にした再構成', 'modern_photo': '現代の写真を参考にした再構成', 'portrait_after_death': '死後の肖像を参考にした再構成', 'uncertain_likeness': '正確な容貌が不明な人物の想像図'}.get(row['likeness'], '容貌区分を確認')
        figures = []
        for filename, title in [('original.png', '原本'), ('portrait-main.webp', '詳細表示'), ('portrait-thumb.webp', 'サムネイル'), ('portrait-card.webp', 'カード')]:
            url = e(base + filename)
            figures.append('<figure><a href="' + url + '" target="_blank" rel="noopener"><img loading="lazy" decoding="async" src="' + url + '" alt="' + e(row['name'] + 'の' + title) + '"></a><figcaption>' + title + '</figcaption></figure>')
        cards.append('<article><h2>' + e(ident + '｜' + row['name']) + '</h2><p class="pending">未承認・審査待ち</p><p>' + e(label) + '</p><div class="images">' + ''.join(figures) + '</div><p>原本：' + e(' × '.join(map(str, row['originalSize']))) + ' px</p><ul>' + ''.join('<li>' + link + '</li>' for link in refs) + '</ul><p class="note">容貌・時代背景・トリミング・権利・教材としての表記を照合し、REVIEW_CHECKLIST.json に記録してください。</p></article>')
    return ('<!doctype html><html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>肖像画レビュー｜非公開用</title><style>'
            'body{margin:0;background:#f3eee4;color:#24344d;font:16px/1.6 system-ui,sans-serif}main{max-width:1100px;margin:auto;padding:20px}article{border:1px solid #cdbd9e;background:white;border-radius:12px;padding:16px;margin:14px 0}h1,h2{line-height:1.4}h2{font-size:20px}.pending{font-weight:700;color:#78481b}.images{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px}figure{margin:0;min-width:0}img{display:block;width:100%;height:220px;object-fit:contain;background:#f5f1e7}figcaption{text-align:center;font-size:13px}a{color:#244974;overflow-wrap:anywhere}a:focus-visible{outline:3px solid #8b641b}.note{font-size:14px}@media(max-width:600px){.images{grid-template-columns:repeat(2,minmax(0,1fr))}img{height:160px}}'
            '</style></head><body><main><h1>肖像画レビュー（非公開用）</h1><p>整合性確認済み ' + e(report['verifiedPeople']) + '人。画像の内容や利用条件は未審査です。このページは承認や公開を行いません。</p>' + ''.join(cards) + '</main></body></html>\n')

def stage_batch(archive, destination, plan, root=ROOT, checker=None):
    target = validate_destination(destination, root)
    archive = Path(archive).expanduser().resolve(strict=True)
    require(archive.is_file(), 'Input must be a ZIP file')
    require(archive.stat().st_size <= 512 * 1024 * 1024, 'Oversized ZIP file')
    # Work on one private snapshot so that bytes checked are the bytes extracted.
    with tempfile.TemporaryDirectory(prefix='.ijin-review-', dir=target.parent) as temp:
        workspace = Path(temp)
        # A versioned pack's basename identifies its trusted repository plan.
        snapshot = workspace / archive.name
        shutil.copyfile(archive, snapshot)
        if checker is not None:
            verified = checker(snapshot, plan)
        elif re.fullmatch(r'ijin_portrait_pack_v[0-9]{2,4}\.zip', archive.name):
            verified = check_versioned_pack(snapshot, plan, root)
        else:
            verified = load_checker()(snapshot, plan)
        entries = plan['entries']
        lookup = {r['personId']: r for r in verified}
        require(len(lookup) == len(entries) and set(lookup) == {e['personId'] for e in entries}, 'Verified ID set differs from plan')
        require(all(r.get('status') == 'review_pending' for r in verified), 'Expected review-pending records')
        out = workspace / 'review'
        out.mkdir()
        # The existing checker rejects unexpected paths; still verify path containment.
        with ZipFile(snapshot) as z:
            for member in z.infolist():
                if member.is_dir():
                    continue
                dest = (out / member.filename).resolve()
                require(out in dest.parents, 'Unsafe ZIP path')
                dest.parent.mkdir(parents=True, exist_ok=True)
                with z.open(member) as source, dest.open('xb') as sink:
                    shutil.copyfileobj(source, sink)
        report = {
            'schemaVersion': 1,
            'sourceArchive': archive.name,
            'verifiedPeople': len(verified),
            'verifiedImages': sum(r['verifiedImages'] for r in verified),
            'approval': 'not_performed',
            'entries': [review_record(e, lookup[e['personId']]) for e in entries],
        }
        (out / 'REVIEW_CHECKLIST.json').write_text(json.dumps(report, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
        (out / 'REVIEW_GALLERY.html').write_text(render_gallery(report), encoding='utf-8')
        (out / 'REVIEW_README.md').write_text(
            '# 肖像画レビュー用フォルダ\n\n'
            'ZIPの整合性確認だけが完了しています。容貌・時代背景・構図・出典・利用条件は未審査です。\n'
            'REVIEW_GALLERY.html をブラウザで開き、原本と main / thumb / card の全画像を参考資料と照合し、REVIEW_CHECKLIST.json に記録してください。\n'
            '容貌不詳の人物は想像図として扱い、写真や正確な容貌と誤解されない表示を確認してください。\n'
            'このフォルダを公開リポジトリにコピーしたり、審査記録だけで自動承認したりしないでください。\n'
            '承認対象だけを既存の prepare-portraits.py の手順で登録し、manifest を検証します。\n',
            encoding='utf-8')
        # No overwrite. Reserve the destination atomically via mkdir and remove it on failure.
        target.mkdir(mode=0o700, exist_ok=False)
        try:
            # Same filesystem; transfer each verified entry only after all checks succeeded.
            for child in out.iterdir():
                os.rename(child, target / child.name)
        except BaseException:
            shutil.rmtree(target)
            raise
    return report

def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('zip', type=Path)
    p.add_argument('destination', type=Path)
    p.add_argument('--plan', type=Path, default=DEFAULT_PLAN)
    args = p.parse_args()
    report = stage_batch(args.zip, args.destination, json.loads(args.plan.read_text(encoding='utf-8')))
    print(json.dumps({'verifiedPeople': report['verifiedPeople'], 'verifiedImages': report['verifiedImages'], 'approval': report['approval'], 'destination': str(args.destination.resolve())}, ensure_ascii=False, indent=2))

if __name__ == '__main__':
    main()
