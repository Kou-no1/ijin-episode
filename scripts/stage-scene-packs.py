#!/usr/bin/env python3
"""Stage verified scene packs outside the repository for private visual review.

python scripts/stage-scene-packs.py /path/ijin_scene_pack_v*.zip \
  --output /path/private-review/scenes --require-complete

Reads the existing trusted plans and verifier. It never installs or approves
assets in the application and never rewrites the original images or metadata.
"""
import argparse
import hashlib
import importlib.util
import json
import os
from html import escape
from pathlib import Path
import shutil
import tempfile
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parents[1]


def require(condition, message):
    if not condition:
        raise ValueError(message)


def load_importer(root):
    spec = importlib.util.spec_from_file_location(
        'scene_pack_verifier', Path(__file__).with_name('import-scene-pack.py'))
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    module.ROOT = Path(root).resolve()
    module.BASE = module.ROOT / 'assets/scenes'
    return module


def destination_path(destination, root):
    requested = Path(destination).expanduser()
    require(not requested.is_symlink(), 'Destination must not be a symlink')
    target = requested.resolve()
    root = Path(root).resolve()
    require(target != root and root not in target.parents,
            'Destination must be OUTSIDE the repository')
    require(not target.exists(), 'Destination already exists; choose a new folder')
    require(target.parent.is_dir(), 'Destination parent must exist')
    return target


def digest(data):
    return hashlib.sha256(data).hexdigest()


def source_link(reference):
    url = str(reference.get('url', ''))
    try:
        parts = urlsplit(url)
        safe = parts.scheme == 'https' and parts.hostname and not parts.username and not parts.password
    except ValueError:
        safe = False
    if not safe:
        return '<span>参考資料のURLを要確認</span>'
    return ('<a href="' + escape(url, quote=True) + '" target="_blank" '
            'rel="noopener noreferrer">' + escape(str(reference.get('name', '参考資料'))) + '</a>')


def render_gallery(report):
    cards = []
    for entry in report['entries']:
        ident = entry['sceneId']
        base = 'assets/scenes/' + ident + '/'
        details = []
        for point in entry['points']:
            asset = point['asset']
            details.append(
                '<figure><a href="' + escape(asset['path'], quote=True) + '" target="_blank" rel="noopener">'
                '<img loading="lazy" decoding="async" src="' + escape(asset['path'], quote=True) + '" alt="' +
                escape(point['title'], quote=True) + '"></a><figcaption><strong>' + escape(point['title']) +
                '</strong><span>' + escape(point.get('short', '')) + '</span></figcaption></figure>')
        sources = ''.join('<li>' + source_link(ref) + '</li>' for ref in entry.get('references', []))
        cards.append(
            '<article id="scene-' + escape(ident, quote=True) + '"><header><p class="id">' + escape(ident) +
            '</p><h2>' + escape(entry['title']) + '</h2><span class="pending">未承認・審査待ち</span></header>'
            '<img class="scene" loading="lazy" decoding="async" src="' + escape(base + 'scene-main.webp', quote=True) +
            '" alt="' + escape(entry.get('alt', entry['title']), quote=True) + '">'
            '<p>' + escape(entry.get('caption', 'AIによる再構成イラスト。')) + '</p>'
            '<p><a class="original" href="' + escape(base + 'original.png', quote=True) +
            '" target="_blank" rel="noopener">原画を開く（' + str(entry['original']['width']) + ' × ' +
            str(entry['original']['height']) + ' px）</a></p><div class="crops">' + ''.join(details) +
            '</div><details><summary>照合する資料と確認事項</summary><ul>' + sources + '</ul><p>' +
            escape(entry.get('reviewNotes', '')) + '</p></details></article>')
    links = ''.join('<a href="#scene-' + escape(e['sceneId'], quote=True) + '">' +
                    escape(e['title']) + '</a>' for e in report['entries'])
    return ('<!doctype html><html lang="ja"><head><meta charset="utf-8">'
            '<meta name="viewport" content="width=device-width,initial-scale=1">'
            '<title>場面画レビュー</title><style>'
            '*{box-sizing:border-box}body{margin:0;background:#f3eee4;color:#26364b;font:16px/1.7 system-ui,sans-serif}'
            'main{max-width:1120px;margin:auto;padding:24px}h1,h2{line-height:1.4}h1{font-size:clamp(24px,4vw,36px)}'
            'h2{margin:4px 0 12px;font-size:clamp(21px,3vw,27px)}article{background:white;border:1px solid #d4c5ab;'
            'border-radius:18px;padding:24px;margin:24px 0;scroll-margin-top:15px}a{color:#245580;overflow-wrap:anywhere}'
            'a:focus-visible,summary:focus-visible{outline:3px solid #a27520;outline-offset:3px}'
            '.id{margin:0;color:#5f6d7c;font-size:14px}.pending{display:inline-block;border-radius:6px;'
            'padding:3px 10px;background:#fff3d9;color:#704808;font-weight:700}.scene{display:block;width:100%;'
            'height:auto;border-radius:8px;margin-top:18px;background:#f5f1e7}.original{display:inline-flex;'
            'padding:10px 14px;border:1px solid #8eabc4;border-radius:8px;text-decoration:none;min-height:44px}'
            '.crops{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:16px}figure{margin:0;min-width:0}'
            '.crops img{display:block;max-width:100%;width:100%;height:180px;object-fit:contain;background:#f5f1e7}'
            'figcaption{font-size:14px}figcaption span{display:block}nav{display:flex;flex-wrap:wrap;gap:10px}'
            'nav a{background:white;padding:10px 14px;border:1px solid #d4c5ab;border-radius:8px;text-decoration:none}'
            'summary{cursor:pointer;min-height:44px;padding:10px 0;font-weight:700}details{margin-top:18px}'
            'li{margin:8px 0}@media(max-width:680px){main{padding:14px}article{padding:16px}.crops{grid-template-columns:'
            'repeat(2,minmax(0,1fr));gap:12px}.crops img{height:155px}}'
            '</style></head><body><main><h1>場面画レビュー</h1><p>原画と切り出し画像を見比べるための確認用ページです。</p>'
            '<p><strong>' + str(report['verifiedScenes']) + '場面・' + str(report['verifiedImages']) +
            '画像のファイル整合性を確認済み。</strong>容貌・時代考証・利用条件の審査と公開承認は未実施です。</p>'
            '<nav aria-label="場面を選ぶ">' + links + '</nav>' + ''.join(cards) + '</main></body></html>\n')


def stage_packs(archives, destination, require_complete=False, root=ROOT):
    target = destination_path(destination, root)
    importer = load_importer(root)
    plans = importer.load_plans()
    lookup = {plan['packageName']: plan for plan in plans}
    inputs = [Path(path).expanduser() for path in archives]
    require(inputs, 'At least one scene ZIP is required')
    names = [path.name for path in inputs]
    require(len(names) == len(set(names)), 'Duplicate input pack')
    require(set(names) <= set(lookup), 'Input does not match a trusted scene pack')
    if require_complete:
        require(set(names) == set(lookup), 'Missing scene packs: ' + ', '.join(sorted(set(lookup) - set(names))))
    for path in inputs:
        require(path.is_file() and not path.is_symlink(), 'Input must be a regular file, not a symlink')
        require(path.stat().st_size <= 25 * 1024 * 1024, 'Oversized input pack')
    entries, provenance = [], []
    with tempfile.TemporaryDirectory(prefix='.scene-review-', dir=target.parent) as temp:
        workspace = Path(temp)
        snapshots, output = workspace / 'snapshots', workspace / 'review'
        snapshots.mkdir()
        output.mkdir()
        for source in sorted(inputs, key=lambda p: p.name):
            plan = lookup[source.name]
            snapshot = snapshots / source.name
            shutil.copyfile(source, snapshot)
            files = importer.verify_zip(snapshot, plan)
            for entry in plan['entries']:
                require(entry.get('status') == 'review_pending' and entry.get('rightsStatus') == 'pending_review',
                        'Expected an unapproved draft')
                folder = output / 'assets/scenes' / entry['sceneId']
                folder.mkdir(parents=True, exist_ok=False)
                for name, raw in files[entry['sceneId']].items():
                    (folder / name).write_bytes(raw)
                entries.append(entry)
            provenance.append({'packageName': source.name, 'bytes': snapshot.stat().st_size,
                               'sha256': digest(snapshot.read_bytes()),
                               'fixedPlan': 'assets/scenes/' + plan['pack'] + '.json',
                               'fixedPlanSha256': digest((Path(root) / 'assets/scenes' / (plan['pack'] + '.json')).read_bytes())})
        report = {'schemaVersion': 1, 'verifiedScenes': len(entries),
                  'verifiedImages': sum(2 + len(e['points']) for e in entries),
                  'originalsRecovered': len(entries), 'approval': 'not_performed',
                  'sourcePacks': provenance, 'entries': entries}
        checklist = {'schemaVersion': 1, 'approval': 'not_performed', 'entries': [
            {'sceneId': e['sceneId'], 'title': e['title'], 'reviewer': None, 'reviewedAt': None,
             'checks': {'archive_integrity': 'passed', 'historical_context': 'not_reviewed',
                        'composition_and_crop': 'not_reviewed', 'source_and_rights': 'not_reviewed',
                        'educational_label': 'not_reviewed', 'publication': 'not_approved'}, 'notes': ''}
            for e in entries]}
        for name, data in [('VERIFICATION.json', report), ('REVIEW_CHECKLIST.json', checklist)]:
            (output / name).write_text(json.dumps(data, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
        (output / 'REVIEW_GALLERY.html').write_text(render_gallery(report), encoding='utf-8')
        (output / 'REVIEW_README.md').write_text(
            '# 場面画レビュー\n\nREVIEW_GALLERY.html を開くと全景・原画・切り出し画像を確認できます。\n'
            '画像と meta.json は固定台帳に照合した元ZIPのバイトをそのまま保存しています。\n'
            '検証記録は VERIFICATION.json、内容確認の記録欄は REVIEW_CHECKLIST.json です。\n'
            'ファイル整合性の確認は、時代考証・画像の内容・利用条件の審査や公開承認を意味しません。\n'
            'この処理はアプリの画像登録・承認manifest・既存データを変更しません。\n', encoding='utf-8')
        target.mkdir(mode=0o700, exist_ok=False)
        try:
            for child in output.iterdir():
                os.rename(child, target / child.name)
        except BaseException:
            shutil.rmtree(target)
            raise
    return report


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('archives', type=Path, nargs='+')
    parser.add_argument('--output', type=Path, required=True)
    parser.add_argument('--require-complete', action='store_true')
    args = parser.parse_args()
    report = stage_packs(args.archives, args.output, args.require_complete)
    print(json.dumps({key: report[key] for key in ('verifiedScenes', 'verifiedImages', 'originalsRecovered', 'approval')},
                     ensure_ascii=False, indent=2))


if __name__ == '__main__':
    main()
