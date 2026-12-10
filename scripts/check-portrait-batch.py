#!/usr/bin/env python3
"""Read-only preflight for the original portrait batch ZIP. Requires Pillow."""
import argparse
import hashlib
import io
import json
from pathlib import Path
from zipfile import ZipFile
from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parents[1]
VARIANTS = {'main': (960, 1200), 'thumb': (240, 240), 'card': (480, 600)}
LIMIT = 32 * 1024 * 1024


def require(condition, message):
    if not condition:
        raise ValueError(message)


def sha(data):
    return hashlib.sha256(data).hexdigest()


def read_image(data, fmt, size=None):
    with Image.open(io.BytesIO(data)) as im:
        require(im.format == fmt and getattr(im, 'n_frames', 1) == 1, 'Wrong image format/frame count')
        im.load()
        actual = ImageOps.exif_transpose(im).size
        require(size is None or actual == size, 'Wrong image dimensions')
        return actual


def check_batch(path, plan):
    entries = plan['entries']
    ids = [e['personId'] for e in entries]
    require(ids and len(ids) == len(set(ids)), 'Invalid plan IDs')
    expected = {'PORTRAIT_BATCH_01_MANIFEST.json', 'PORTRAIT_BATCH_01_README.md'}
    for ident in ids:
        base = 'assets/portraits/' + ident + '/'
        expected.update(base + name for name in ['original.png', 'meta.json'] + ['portrait-' + v + '.webp' for v in VARIANTS])
    with ZipFile(path) as z:
        files = [f for f in z.infolist() if not f.is_dir()]
        names = [f.filename for f in files]
        require(len(names) == len(set(names)), 'Duplicate ZIP entry')
        require(set(names) == expected, 'Unexpected/missing ZIP members: ' + str(sorted(set(names) ^ expected)))
        require(all(f.file_size <= LIMIT and not f.flag_bits & 1 for f in files), 'Oversized or encrypted ZIP member')
        require(sum(f.file_size for f in files) <= 512 * 1024 * 1024, 'Oversized batch')
        result = []
        for entry in entries:
            ident = entry['personId']
            base = 'assets/portraits/' + ident + '/'
            meta = json.loads(z.read(base + 'meta.json'))
            require(meta.get('personId') == ident and meta.get('assetId') == entry['assetId'], 'Wrong identity: ' + ident)
            require(meta.get('generator') == 'GPT Images' and meta.get('status') == 'review_pending' and meta.get('rightsStatus') == 'pending_review', 'Not an unapproved generated draft: ' + ident)
            require(meta.get('likeness') == entry['likeness'], 'Likeness type mismatch: ' + ident)
            refs = meta.get('references') or []
            require(any(r.get('url') == entry['reference']['url'] for r in refs), 'Missing planned reference: ' + ident)
            original = z.read(base + 'original.png')
            original_size = read_image(original, 'PNG')
            require(min(original_size) >= 480, 'Original too small: ' + ident)
            require(sha(original) == entry.get('draftOriginalSha256'), 'Original SHA-256 mismatch: ' + ident)
            items = [('original.png', meta['original'], original, original_size)]
            for variant, size in VARIANTS.items():
                name = 'portrait-' + variant + '.webp'
                data = z.read(base + name)
                actual = read_image(data, 'WEBP', size)
                require(actual[0] <= original_size[0] and actual[1] <= original_size[1], 'Upscaled derivative: ' + ident)
                items.append((name, meta['derivatives'][variant], data, actual))
            for name, item, data, size in items:
                require(item.get('path') == base + name and item.get('sha256') == sha(data), 'Path/hash mismatch: ' + ident + '/' + name)
                require((item.get('width'), item.get('height')) == size, 'Metadata dimensions mismatch: ' + ident + '/' + name)
            result.append({'personId': ident, 'original': list(original_size), 'verifiedImages': len(items), 'status': 'review_pending'})
    return result


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('zip', type=Path)
    p.add_argument('--plan', type=Path, default=ROOT / 'assets/portraits/production-plan.json')
    args = p.parse_args()
    result = check_batch(args.zip, json.loads(args.plan.read_text(encoding='utf-8')))
    print(json.dumps({'verifiedPeople': len(result), 'verifiedImages': sum(r['verifiedImages'] for r in result), 'approval': 'not_performed', 'entries': result}, ensure_ascii=False, indent=2))


if __name__ == '__main__':
    main()
