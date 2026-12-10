#!/usr/bin/env python3
"""Stage a verified portrait ZIP OUTSIDE the public repository; never approve it.

Usage:
  python scripts/stage-portrait-batch.py /path/to/ijin_portrait_pack_v12.zip /path/to/private-review/batch01
The destination must not exist and must not be inside the repository.
"""
import argparse
import importlib.util
import json
import os
import shutil
import tempfile
from pathlib import Path
from zipfile import ZipFile

ROOT = Path(__file__).resolve().parents[1]
DEFAULT_PLAN = ROOT / 'assets' / 'portraits' / 'production-plan.json'

def load_checker():
    spec = importlib.util.spec_from_file_location('portrait_batch_checker', Path(__file__).with_name('check-portrait-batch.py'))
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module.check_batch

def require(condition, message):
    if not condition:
        raise ValueError(message)

def validate_destination(destination, root):
    target = Path(destination).expanduser().resolve()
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

def stage_batch(archive, destination, plan, root=ROOT, checker=None):
    target = validate_destination(destination, root)
    archive = Path(archive).expanduser().resolve(strict=True)
    require(archive.is_file(), 'Input must be a ZIP file')
    require(archive.stat().st_size <= 512 * 1024 * 1024, 'Oversized ZIP file')
    checker = checker or load_checker()
    # Work on one private snapshot so that bytes checked are the bytes extracted.
    with tempfile.TemporaryDirectory(prefix='.ijin-review-', dir=target.parent) as temp:
        workspace = Path(temp)
        snapshot = workspace / 'snapshot.zip'
        shutil.copyfile(archive, snapshot)
        verified = checker(snapshot, plan)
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
            'verifiedPeople': len(verified),
            'verifiedImages': sum(r['verifiedImages'] for r in verified),
            'approval': 'not_performed',
            'entries': [review_record(e, lookup[e['personId']]) for e in entries],
        }
        (out / 'REVIEW_CHECKLIST.json').write_text(json.dumps(report, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
        (out / 'REVIEW_README.md').write_text(
            '# 肖像画レビュー用フォルダ\n\n'
            'ZIPの整合性確認だけが完了しています。容貌・時代背景・構図・出典・利用条件は未審査です。\n'
            '原本と main / thumb / card の全画像を参考資料と照合し、REVIEW_CHECKLIST.json に記録してください。\n'
            '容貌不詳の人物は想像図として扱い、写真や正確な容貌と誤解されない表示を確認してください。\n'
            'このフォルダを公開リポジトリにコピーしたり、審査記録だけで自動承認したりしないでください。\n'
            '承認対象だけを既存の prepare-portraits.py の手順で登録し、manifest を検証します。\n',
            encoding='utf-8')
        # No overwrite. Reserve the destination atomically via mkdir and remove it on failure.
        target.mkdir(exist_ok=False)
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
