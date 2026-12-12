#!/usr/bin/env python3
"""Build a LOCAL, unapproved-art review copy of the real app, outside the repo.

Inputs are the already staged original packs, checked again against fixed repo
plans. No production file, approval flag, image byte or persistent user record
is changed. See PRIVATE_APP_REVIEW.md for use and deliberate limitations.
"""
import argparse
import hashlib
from html import escape
from html.parser import HTMLParser
import io
import json
from pathlib import Path, PurePosixPath
import re
import shutil
import stat
import subprocess
import tempfile
from zipfile import ZipFile

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
PAGES = ('index.html', 'teacher-hub.html', 'teacher-topic-guide.html', 'lesson-pack.html', 'lesson-packs.html',
         'compare-worksheets.html', 'turning-worksheets.html', 'worksheets.html',
         'network-worksheets.html', 'scene-worksheets.html', 'print-cards.html')
MANIFESTS = {'assets/portraits/manifest.js': 'IJIN_PORTRAIT_ASSETS',
             'assets/scenes/manifest.js': 'IJIN_SCENE_ASSETS',
             'audio/manifest.js': 'IJIN_VOICEVOX_AUDIO'}
KINDS = {'historical_photo', 'modern_photo', 'portrait_after_death', 'uncertain_likeness'}
PERSON = re.compile(r'(?:\d{3}|[A-Z]\d{2})\Z')
EPISODE = re.compile(r'(?:\d{3}|[A-Z]\d{2})-\d{2}\Z')
HASH = re.compile(r'[a-f0-9]{64}\Z')
NOTICE = '未承認画像の確認用'
CSP = ("default-src 'self' data:; script-src 'self' 'unsafe-inline'; "
       "style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; "
       "font-src 'self'; media-src 'self'; connect-src 'none'; "
       "worker-src 'none'; object-src 'none'; frame-src 'none'; "
       "base-uri 'none'; form-action 'none'")


def require(condition, message):
    if not condition:
        raise ValueError(message)


def digest(raw):
    return hashlib.sha256(raw).hexdigest()


def safe_file(base, relative):
    """Require a regular file through no symlink, including the input root."""
    relative = str(relative)
    pure = PurePosixPath(relative)
    require(relative and not pure.is_absolute() and '\\' not in relative and
            all(p not in ('', '.', '..') for p in relative.split('/')), 'Unsafe path: ' + relative)
    base = Path(base).absolute()
    require(base.is_dir() and not base.is_symlink(), 'Unsafe input root: ' + str(base))
    current = base
    for part in pure.parts:
        current /= part
        require(not current.is_symlink(), 'Symlink input: ' + relative)
    require(current.is_file(), 'Missing file: ' + str(current))
    require(current.stat().st_size <= 25_000_000, 'Oversized input: ' + relative)
    return current


def read_json(base, relative):
    return json.loads(safe_file(base, relative).read_text(encoding='utf-8'))


def exact(text, before, after, label):
    require(text.count(before) == 1, 'App anchor changed; review required: ' + label)
    return text.replace(before, after, 1)


def catalog(text, name):
    matches = list(re.finditer(r'\b(?:var|const|let)\s+' + re.escape(name) + r'\s*=\s*', text))
    require(len(matches) == 1, 'Catalog anchor changed: ' + name)
    # The established catalog is a trusted JS object literal (comments and bare
    # keys), not JSON. Evaluate only that delimited literal, as release-audit
    # does, in a fresh Node realm without app/DOM/storage execution.
    tail = text[matches[0].end():]
    match = re.match(r'\[[\s\S]*?\n\];', tail)
    require(match, 'Catalog terminator changed: ' + name)
    literal = match[0][:-1]
    js = "const fs=require('node:fs'),vm=require('node:vm');const data=vm.runInNewContext(fs.readFileSync(0,'utf8'),Object.create(null),{timeout:1500});process.stdout.write(JSON.stringify(data));"
    result = subprocess.run(['node', '-e', js], input=literal, text=True, capture_output=True, timeout=5, check=True)
    value = json.loads(result.stdout)
    require(isinstance(value, list), 'Invalid catalog: ' + name)
    result = {x['id']: x for x in value}
    require(len(result) == len(value), 'Duplicate catalog ID: ' + name)
    return result


def refs_valid(refs):
    return (isinstance(refs, list) and bool(refs) and all(
        isinstance(r, dict) and isinstance(r.get('name'), str) and r['name'].strip() and
        isinstance(r.get('url'), str) and re.fullmatch(r'https://[^\s/]+(?:/[^\s]*)?', r['url'])
        for r in refs))


def verify_image(raw, asset, expected_path):
    require(asset.get('path') == expected_path, 'Asset path mismatch: ' + expected_path)
    require(HASH.fullmatch(asset.get('sha256', '')) and digest(raw) == asset['sha256'],
            'Image hash mismatch: ' + expected_path)
    require(0 < len(raw) <= 20_000_000 and asset.get('bytes', len(raw)) == len(raw),
            'Image byte count mismatch: ' + expected_path)
    require(all(type(asset.get(k)) is int and 0 < asset[k] <= 20_000 for k in ('width', 'height')),
            'Invalid image dimensions: ' + expected_path)
    with Image.open(io.BytesIO(raw)) as im:
        require(im.format == ('PNG' if expected_path.endswith('.png') else 'WEBP') and
                im.size == (asset['width'], asset['height']) and getattr(im, 'n_frames', 1) == 1,
                'Image format/dimensions mismatch: ' + expected_path)
        im.load()


def load_pilot(root, source, people):
    fixed = read_json(root, 'assets/portraits/pack-v12.json')
    plan = read_json(root, 'assets/portraits/production-plan.json')
    require(fixed.get('status') == 'review_pending' and fixed.get('version') == 1,
            'Unexpected fixed portrait plan')
    planned = {e['personId']: e for e in plan['entries']}
    require(len(planned) == len(plan['entries']) == len(fixed['entries']), 'Pilot plan mismatch')
    entries, files = {}, {}
    for row in fixed['entries']:
        ident = row.get('personId', '')
        require(PERSON.fullmatch(ident) and ident in people and ident not in entries and ident in planned,
                'Invalid portrait identity: ' + ident)
        require(row['name'] == people[ident]['name'] == planned[ident]['name'], 'Portrait name mismatch: ' + ident)
        prefix = 'assets/portraits/' + ident + '/'
        meta_path = prefix + 'meta.json'
        meta_raw = safe_file(source, meta_path).read_bytes()
        meta = json.loads(meta_raw)
        for key in ('personId', 'name', 'generator', 'status', 'rightsStatus', 'original', 'derivatives'):
            require(meta.get(key) == row.get(key), 'Portrait metadata mismatch: ' + ident + ' ' + key)
        require(meta['status'] == 'review_pending' and meta['rightsStatus'] == 'pending_review' and
                meta['generator'] == 'GPT Images', 'Portrait is not an unapproved draft: ' + ident)
        require(meta.get('assetId') == planned[ident]['assetId'] and meta.get('likeness') in KINDS and
                meta['likeness'] == planned[ident]['likeness'] and refs_valid(meta.get('references')) and
                any(r['url'] == planned[ident]['reference']['url'] for r in meta['references']),
                'Portrait provenance mismatch: ' + ident)
        require(meta['original']['sha256'] == planned[ident]['draftOriginalSha256'], 'Original plan mismatch: ' + ident)
        require(set(meta['derivatives']) == {'main', 'thumb', 'card'}, 'Wrong variants: ' + ident)
        for asset, filename in [(meta['original'], 'original.png')] + [
                (meta['derivatives'][v], 'portrait-' + v + '.webp') for v in ('main', 'thumb', 'card')]:
            path = prefix + filename
            raw = safe_file(source, path).read_bytes()
            verify_image(raw, asset, path)
            files[path] = raw
        files[meta_path] = meta_raw
        entries[ident] = meta
    require(set(entries) == set(planned), 'Incomplete portrait batch')
    return entries, files


def load_scenes(root, source, people, episodes):
    entries, files = {}, {}
    paths = sorted((root / 'assets/scenes').glob('scene-pack-v*.json'))
    require(paths, 'No fixed scene plans')
    for path in paths:
        require(re.fullmatch(r'scene-pack-v\d{2,}\.json', path.name), 'Unexpected scene plan')
        plan = read_json(root, path.relative_to(root))
        require(plan.get('version') == 1 and plan.get('pack') == path.stem, 'Invalid scene plan')
        for row in plan['entries']:
            ident = row.get('sceneId', '')
            require(EPISODE.fullmatch(ident) and ident not in entries and ident in episodes and
                    row.get('episodeId') == ident and row.get('personId') == ident.split('-')[0] and
                    row['personId'] in people and episodes[ident]['personId'] == row['personId'],
                    'Invalid scene identity: ' + ident)
            require(row.get('status') == 'review_pending' and row.get('rightsStatus') == 'pending_review' and
                    row.get('generator') == 'GPT Images' and row.get('kind') == 'historical_reconstruction' and
                    refs_valid(row.get('references')), 'Invalid scene state/provenance: ' + ident)
            prefix = 'assets/scenes/' + ident + '/'
            meta_path = prefix + 'meta.json'
            meta_raw = safe_file(source, meta_path).read_bytes()
            require(json.loads(meta_raw) == row, 'Scene metadata mismatch: ' + ident)
            assets = [(row['original'], 'original.png'), (row['main'], 'scene-main.webp')]
            require(1 <= len(row['points']) <= 8, 'Invalid scene point count')
            point_ids = set()
            for point in row['points']:
                pid = point.get('id', '')
                require(re.fullmatch(r'[a-z][a-z0-9-]{0,31}', pid) and pid not in point_ids,
                        'Invalid scene point ID')
                point_ids.add(pid)
                box = point.get('cropBox', [])
                require(len(box) == 4 and all(type(x) is int for x in box), 'Invalid crop box')
                x, y, right, bottom = box
                require(0 <= x < right <= row['original']['width'] and
                        0 <= y < bottom <= row['original']['height'] and
                        point['asset']['width'] == right - x and point['asset']['height'] == bottom - y,
                        'Crop does not match original: ' + ident)
                assets.append((point['asset'], 'crop-' + pid + '.webp'))
            for asset, filename in assets:
                rel = prefix + filename
                raw = safe_file(source, rel).read_bytes()
                verify_image(raw, asset, rel)
                files[rel] = raw
            files[meta_path] = meta_raw
            entries[ident] = row
    return entries, files


def load_original_only(root, archive, people, pilot):
    if archive is None:
        return {}, {}
    archive = Path(archive)
    require(archive.is_file() and not archive.is_symlink() and archive.stat().st_size < 50_000_000,
            'Unsafe new portrait ZIP')
    receipt = read_json(root, 'planning/portrait-next-batch-02-first-two.generated.json')
    sources = read_json(root, 'planning/portrait-next-batch-02-first-two.sources.json')
    queue = read_json(root, 'planning/portrait-next-batch-02.json')
    require(receipt.get('status') == 'review_pending' and receipt['archiveFilename'] == archive.name and
            receipt['publication']['includedInRuntimeManifest'] is False and
            receipt['generator']['referenceImagePixelsPassed'] is False, 'Draft receipt changed')
    source_rows = {e['personId']: e for e in sources['entries']}
    planned = {e['personId']: e for e in queue['entries']}
    entries, files = {}, {}
    prefix = archive.stem + '/'
    with ZipFile(archive) as z:
        names = z.namelist()
        expected = {prefix + n for n in ('README.md', 'START.html', 'generation-record.json')}
        require(len(names) == len(set(names)), 'Duplicate draft ZIP members')
        for info in z.infolist():
            require(not stat.S_ISLNK(info.external_attr >> 16) and info.file_size <= 20_000_000,
                    'Unsafe draft ZIP member')
        require(sum(info.file_size for info in z.infolist()) <= 50_000_000 and z.testzip() is None,
                'Oversized/corrupt draft ZIP')
        package = json.loads(z.read(prefix + 'generation-record.json'))
        require(package.get('status') == 'review_pending' and package.get('formalApproval') is False and
                package.get('publicRegistration') is False, 'Draft ZIP claims approval')
        packaged = {e['personId']: e for e in package['entries']}
        require(len(packaged) == len(package['entries']) == len(receipt['entries']), 'Draft ZIP identities mismatch')
        for entry in receipt['entries']:
            ident = entry.get('personId', '')
            require(PERSON.fullmatch(ident) and ident in people and ident not in entries and ident not in pilot and
                    ident in source_rows and ident in planned and ident in packaged and
                    entry['name'] == people[ident]['name'] == planned[ident]['name'], 'Invalid draft identity')
            require(entry['generationStatus'] == 'received' and entry['reviewStatus'] == 'review_pending' and
                    all(v is None for v in entry['approvals'].values()), 'Draft receipt claims approval')
            original = entry['original']
            path = original.get('archivePath', '')
            require(re.fullmatch(r'originals/' + re.escape(ident) + r'-draft-v\d{2}\.png', path),
                    'Unexpected original path')
            expected.add(prefix + path)
            packaged_row = packaged[ident]
            require(packaged_row.get('status') == 'review_pending' and packaged_row.get('rightsStatus') == 'pending_review' and
                    packaged_row.get('publicRegistration') is False, 'Draft ZIP entry claims approval')
            for key in ('width', 'height', 'bytes', 'sha256'):
                require(packaged_row['original'][key] == original[key], 'Draft ZIP receipt mismatch')
            raw = z.read(prefix + path)
            destination = 'private-originals/' + ident + '/original.png'
            asset = {k: original[k] for k in ('width', 'height', 'bytes', 'sha256')}
            asset['path'] = destination
            verify_image(raw, asset, destination)
            selected = [s for s in source_rows[ident]['sources'] if s['sourceId'] == entry['sourceId']]
            require(len(selected) == 1, 'Source observation mismatch')
            refs = [{'name': selected[0]['institution'] + ': ' + selected[0]['title'], 'url': selected[0]['url'],
                     'status': selected[0]['pageStatus'],
                     'visualObservationStatus': selected[0]['visualObservation']['status']}]
            require(refs_valid(refs) and planned[ident]['likenessCandidate'] in KINDS, 'Invalid draft source')
            entries[ident] = {'personId': ident, 'name': entry['name'], 'status': 'review_pending',
                             'rightsStatus': 'pending_review', 'generator': 'GPT Images',
                             'likeness': planned[ident]['likenessCandidate'], 'references': refs,
                             'original': asset, 'originalOnly': True, 'derivatives': None,
                             'depictionPeriod': entry['depictionPeriod'], 'reviewNotes': entry['nextWork']}
            files[destination] = raw
        require(set(names) == expected and set(entries) == set(packaged), 'Unexpected/missing draft ZIP file')
    return entries, files


class Links(HTMLParser):
    def __init__(self):
        super().__init__()
        self.refs = []

    def handle_starttag(self, tag, attrs):
        for key, value in attrs:
            if key in ('href', 'src') and value:
                self.refs.append(value)


def patch_app(runtime):
    """Change ONLY the snapshot. Every semantic anchor must match exactly once."""
    def patch(name, before, after, label):
        runtime[name] = exact(runtime[name].decode(), before, after, label).encode()

    patch('portraits.js', 'function resolve(registry,id,variant){',
          'function resolve(registry,id,variant){\n return root.IJIN_PRIVATE_REVIEW.resolvePortrait(id,variant);\n'
          '/* Original public resolver below is unreachable in this private copy. */', 'portrait draft resolver')
    patch('portraits.js', 'function label(kind){return ',
          "function label(kind){return '未承認・'+privateLabel(kind);}\nfunction privateLabel(kind){return ", 'portrait labels')
    patch('scene-gallery.js', 'function resolve(registry,id,preview=false){',
          'function resolve(registry,id,preview=false){\n'
          ' registry=root.IJIN_PRIVATE_REVIEW.scenes;preview=root.IJIN_PRIVATE_REVIEW.enabled;', 'scene draft registry')
    patch('learning.js', "const KEY='ijin-episode-learning-v1';",
          "const KEY='ijin-private-review-memory-v1';", 'isolated learning key')
    # This is an audited adapter substitution, not a general string rewrite:
    # Exactly the five reviewed calls: initial read, save's conflict check/write,
    # restore's conflict check/write. No computed/window/prototype accesses.
    learning = runtime['learning.js'].decode()
    handles = list(re.finditer(r'\blocalStorage\b', learning))
    require(len(handles) == 5 and all(
        (m.start() == 0 or learning[m.start()-1] != '.') and
        re.match(r'\.(?:getItem|setItem)\(', learning[m.end():]) for m in handles),
        'App anchor changed; review required: persistent storage access')
    storage_contract = {
        "storageBaseline=localStorage.getItem(KEY);state=clean(JSON.parse(storageBaseline||'null'))": 1,
        'if(localStorage.getItem(KEY)!==storageBaseline){': 2,
        'localStorage.setItem(KEY,serialized);storageBaseline=serialized;': 2,
    }
    require(all(learning.count(anchor) == count for anchor, count in storage_contract.items()),
            'App anchor changed; review required: storage baseline contract')
    runtime['learning.js'] = re.sub(r'\blocalStorage\b', 'window.IJIN_PRIVATE_REVIEW.memory', learning).encode()
    if 'learning-backup.js' in runtime:
        patch('learning-backup.js', "STORAGE_KEY='ijin-episode-learning-v1'",
              "STORAGE_KEY='ijin-private-review-memory-v1'", 'private backup key')
        patch('learning-backup.js', "APP='ijin-episode'", "APP='ijin-private-review'", 'private backup identity')
        patch('learning.js', "{app:'ijin-episode',schemaVersion:1", "{app:'ijin-private-review',schemaVersion:1",
              'private backup export identity')
        patch('learning.js', "link.download='ijin-learning.json'", "link.download='ijin-private-review-memory.json'",
              'private backup export filename')
    learning = runtime['learning.js'].decode()
    require(learning.count('学習記録はこの端末だけに保存します。') == 2,
            'App anchor changed; review required: temporary save wording')
    runtime['learning.js'] = learning.replace('学習記録はこの端末だけに保存します。',
                                             '確認用の一時記録です。再読込・移動・終了で消えます。').encode()
    patch('index.html', 'loadPhotosFromSheet(CSV_URL);',
          '/* Private review: remote photo loading is disabled. */', 'remote photos disabled')
    patch('scene-worksheets.js', "if(!s||s.status!=='approved'||s.rightsStatus!=='approved'||",
          "if(!s||s.status!=='review_pending'||s.rightsStatus!=='pending_review'||", 'draft scene worksheet')
    patch('scene-worksheets.js', "esc(s.caption)+'</figcaption>",
          "esc('未承認画像の確認用。'+s.caption)+'</figcaption>", 'draft print caption')
    for name, raw in runtime.items():
        if not name.endswith(('.html', '.js')):
            continue
        text = raw.decode()
        require(not re.search(r'\b(?:localStorage|sessionStorage|indexedDB|serviceWorker)\b|document\s*\.\s*cookie|\bcaches\s*\.', text),
                'Unreviewed persistent API in snapshot: ' + name)
        require('ijin-episode-learning-v1' not in text, 'Public storage key remains: ' + name)
    return runtime


BOOTSTRAP = r'''/* PRIVATE REVIEW ONLY: not a production registry or an approval. */
(function(){
'use strict';
const data=__DATA__;
const params=new URLSearchParams(location.search),enabled=params.get('review')!=='legacy';
const memoryData=new Map();
const selected=(params.get('compare')||'').split(',').filter(id=>Object.hasOwn(data.pilot,id)||Object.hasOwn(data.originals,id)).slice(0,3);
if(selected.length)memoryData.set('ijin-private-review-memory-v1',JSON.stringify({compare:[...new Set(selected)]}));
const memory=Object.freeze({getItem:key=>memoryData.get(String(key))??null,setItem:(key,value)=>{memoryData.set(String(key),String(value));}});
// Hide, never read, the browser's persistence handles. Source scripts were also scanned.
for(const name of ['localStorage','sessionStorage','indexedDB','caches']){
 Object.defineProperty(window,name,{configurable:false,get(){throw new Error('Persistent storage is disabled in private review');}});
}
function freeze(value){if(value&&typeof value==='object'){Object.values(value).forEach(freeze);Object.freeze(value);}return value;}
freeze(data);
function resolvePortrait(id,variant){
 if(!enabled||!['main','thumb','card'].includes(variant))return null;
 const e=data.pilot[id]||data.originals[id];if(!e||e.status!=='review_pending'||e.rightsStatus!=='pending_review')return null;
 const a=e.originalOnly?e.original:e.derivatives[variant];
 return {path:a.path,width:a.width,height:a.height,likeness:e.likeness,references:e.references,originalOnly:!!e.originalOnly};
}
Object.defineProperty(window,'IJIN_PRIVATE_REVIEW',{value:Object.freeze({enabled,memory,resolvePortrait,
 pilot:data.pilot,originals:data.originals,scenes:enabled?data.scenes:Object.freeze({})}),writable:false,configurable:false});
document.addEventListener('DOMContentLoaded',()=>{
 const banner=document.getElementById('ijin-private-review-banner');
 if(banner){
  banner.querySelector('[data-private-mode]').textContent=enabled?'候補画像を表示中':'従来表示を確認中';
  for(const a of banner.querySelectorAll('[data-private-switch]')){const url=new URL(location.href);url.searchParams.set('review',a.dataset.privateSwitch);a.href=url.href;}
 }
 const person=params.get('person');
 if(person&&/^(?:\d{3}|[A-Z]\d{2})$/.test(person)&&typeof window.openDetail==='function'){
  window.openDetail(person);
  const scene=params.get('scene');if(scene&&/^(?:\d{3}|[A-Z]\d{2})-\d{2}$/.test(scene))document.querySelector('[data-scene-id="'+scene+'"]')?.scrollIntoView({block:'start'});
 }
 if(params.has('compare')&&!person)document.querySelector('#ijin-learning [data-action="compare"]')?.click();
});
document.addEventListener('click',event=>{
 const a=event.target.closest?.('a[href]');if(!a||a.hasAttribute('data-private-switch'))return;
 const url=new URL(a.href,location.href);
 if(url.origin===location.origin&&url.pathname.endsWith('.html')){url.searchParams.set('review',enabled?'candidate':'legacy');a.href=url.href;}
});
})();
'''

CSS = '''#ijin-private-review-banner{position:sticky;top:0;z-index:2147483647;display:flex!important;flex-wrap:wrap;align-items:center;gap:6px 14px;background:#fff3ce;color:#352c17;border-bottom:2px solid #8b640a;padding:8px 12px;font:14px/1.45 system-ui,sans-serif;text-align:left;isolation:isolate}#ijin-private-review-banner a{color:#254f79;text-decoration:underline;min-height:36px;display:inline-flex;align-items:center;padding:2px 5px}#ijin-private-review-banner strong{font-size:16px}#ijin-private-review-banner small{display:block}#ijin-private-review-banner a:focus-visible{outline:3px solid #815900;outline-offset:2px}img[src^="private-originals/"]{object-fit:contain!important;background:#f5f0e6}html{scroll-padding-top:110px}.private-start{max-width:1100px;margin:auto;padding:22px 16px;font:16px/1.7 system-ui,sans-serif;color:#24344d}.private-start a{color:#245781}.private-start table{border-collapse:collapse;width:100%}.private-start th,.private-start td{padding:9px;border:1px solid #b8b0a0;text-align:left;vertical-align:top;overflow-wrap:anywhere}.private-start .private-table{overflow-x:auto}.private-start .notice{padding:14px;border:2px solid #96702b;background:#fff5dd}.private-start .actions{display:flex;gap:12px;flex-wrap:wrap}.private-start .actions a{padding:12px;border:1px solid;border-radius:8px}@media print{#ijin-private-review-banner{position:fixed;top:-8mm;left:0;right:0;padding:1mm!important;font-size:7pt;border-bottom:1px solid #444;background:white!important;color:black!important}#ijin-private-review-banner strong{font-size:8pt}#ijin-private-review-banner a,#ijin-private-review-banner small,#ijin-private-review-banner [data-private-mode]{display:none!important}}
'''

BANNER = ('<aside id="ijin-private-review-banner" aria-label="非公開レビューの状態">'
          '<div><strong>' + NOTICE + '</strong><small>画像・教材・公開の承認ではありません。'
          '記録は再読込・ページ移動・終了で消えます。</small></div><span data-private-mode></span>'
          '<a href="START.html">確認の入口</a><a data-private-switch="candidate" href="?review=candidate">候補画像</a>'
          '<a data-private-switch="legacy" href="?review=legacy">従来表示</a></aside>')


def mark_page(text):
    require(len(re.findall(r'<head\s*>', text, re.I)) == 1 and
            len(re.findall(r'<body(?:\s[^>]*)?>', text, re.I)) == 1, 'Unexpected page structure')
    # No third-party font request, metadata beacon or PWA registration in this copy.
    text = re.sub(r'<link\b[^>]*href=["\']https://fonts\.[^"\']*["\'][^>]*>', '', text, flags=re.I)
    require(not re.search(r'<link\b[^>]*rel=["\']manifest["\']', text, re.I), 'PWA manifest needs review')
    head = '<meta name="robots" content="noindex,nofollow,noarchive"><meta http-equiv="Content-Security-Policy" content="' + escape(CSP, quote=True) + '"><link rel="stylesheet" href="private-review.css"><script src="private-review-bootstrap.js"></script>'
    text = re.sub(r'(<head\s*>)', lambda m: m[1] + head, text, count=1, flags=re.I)
    return re.sub(r'(<body(?:\s[^>]*)?>)', lambda m: m[1] + BANNER, text, count=1, flags=re.I)



REVIEW_NOTES_JS = r'''(function(){
'use strict';
const contract=JSON.parse(document.getElementById('review-contract').textContent);
const fields=['appearance','historical_context','composition_and_crop','source_and_rights','educational_label'];
const states=['not_reviewed','checked','needs_revision','blocked'];
const expected=new Map(contract.entries.map(e=>[e.key,e]));
const rows=new Map([...document.querySelectorAll('[data-review-key]')].map(e=>[e.dataset.reviewKey,e]));
const message=document.getElementById('review-message'),summary=document.getElementById('review-summary');
const filter=document.getElementById('review-filter'),kind=document.getElementById('review-kind'),reviewer=document.getElementById('reviewer');
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
const object=o=>o!==null&&typeof o==='object'&&!Array.isArray(o);
function exact(o,keys){return object(o)&&Object.keys(o).length===keys.length&&keys.every(k=>own(o,k));}
function values(key){const row=rows.get(key);return Object.fromEntries(fields.map(f=>[f,row.querySelector('[data-check="'+f+'"]').value]));}
function classify(checks){
 const all=Object.values(checks);
 if(all.includes('needs_revision')||all.includes('blocked'))return 'attention';
 return all.every(x=>x==='checked')?'checked':'pending';
}
function refresh(){
 let counts={pending:0,attention:0,checked:0};
 for(const [key,row] of rows){
  const state=classify(values(key));counts[state]++;row.dataset.reviewState=state;
  row.querySelector('[data-row-status]').textContent={pending:'確認途中・未確認',attention:'修正・追加確認あり',checked:'5項目の確認メモあり（未承認）'}[state];
  row.hidden=(filter.value!=='all'&&filter.value!==state)||(kind.value!=='all'&&kind.value!==expected.get(key).kind);
 }
 summary.textContent=expected.size+'件 ／ 確認途中・未確認 '+counts.pending+'件 ／ 修正・追加確認 '+counts.attention+'件 ／ 5項目確認メモあり '+counts.checked+'件';
}
function snapshot(){
 return {schemaVersion:1,documentKind:'ijin-private-visual-review-notes',buildId:contract.buildId,approval:'not_performed',reviewer:reviewer.value,entries:contract.entries.map(e=>({key:e.key,fingerprint:e.fingerprint,checks:values(e.key),notes:rows.get(e.key).querySelector('[data-review-notes]').value}))};
}
function validate(o){
 if(!exact(o,['schemaVersion','documentKind','buildId','approval','reviewer','entries'])||o.schemaVersion!==1||o.documentKind!=='ijin-private-visual-review-notes'||o.buildId!==contract.buildId||o.approval!=='not_performed'||typeof o.reviewer!=='string'||o.reviewer.length>80||!Array.isArray(o.entries)||o.entries.length!==expected.size)throw Error('このレビュー画面と一致する確認メモではありません。');
 const seen=new Set();
 for(const e of o.entries){
  if(!exact(e,['key','fingerprint','checks','notes'])||typeof e.key!=='string'||!expected.has(e.key)||seen.has(e.key)||e.fingerprint!==expected.get(e.key).fingerprint||!exact(e.checks,fields)||!fields.every(f=>states.includes(e.checks[f]))||typeof e.notes!=='string'||e.notes.length>2000)throw Error('画像の版、項目または入力内容が一致しません。');
  seen.add(e.key);
 }
 return o;
}
for(const row of rows.values())row.addEventListener('change',refresh);
filter.addEventListener('change',refresh);kind.addEventListener('change',refresh);
document.getElementById('review-export').addEventListener('click',()=>{
 const blob=new Blob([JSON.stringify(snapshot(),null,2)+'\n'],{type:'application/json'});
 const url=URL.createObjectURL(blob),a=document.createElement('a');
 a.href=url;a.download='ijin-visual-review-notes-'+contract.buildId.slice(0,12)+'.json';document.body.append(a);a.click();a.remove();
 setTimeout(()=>URL.revokeObjectURL(url),1000);
 message.textContent='確認メモを書き出しました。ファイルを自分の端末に保存してください。公開承認にはなりません。';
});
document.getElementById('review-import').addEventListener('change',async event=>{
 const f=event.target.files?.[0];event.target.value='';if(!f)return;
 try{
  if(f.size>1024*1024)throw Error('ファイルが大きすぎます。');
  const candidate=validate(JSON.parse(await f.text()));
  if(!window.confirm('現在の画面の確認メモを、このファイルの内容で置き換えますか？')){message.textContent='読み込みを取り消しました。';return;}
  reviewer.value=candidate.reviewer;
  for(const e of candidate.entries){const row=rows.get(e.key);for(const k of fields)row.querySelector('[data-check="'+k+'"]').value=e.checks[k];row.querySelector('[data-review-notes]').value=e.notes;}
  refresh();message.textContent='同じ版の確認メモを読み込みました。公開承認は行っていません。';
 }catch(error){message.textContent='読み込めません：'+String(error.message||error)+' 現在の確認メモは維持しました。';}
});
refresh();
})();
'''
REVIEW_NOTES_CSS = '''
.review-wrap{box-sizing:border-box;width:100%;max-width:1100px;margin:auto;padding:20px 16px 40px;color:#24344d;font:16px/1.65 system-ui,sans-serif;overflow-wrap:anywhere}.review-wrap *{box-sizing:border-box}.review-wrap h1{font-size:clamp(25px,5vw,36px);line-height:1.3}.review-wrap h2{font-size:20px;line-height:1.4}.review-wrap a{color:#244974;overflow-wrap:anywhere}.review-tools,.review-card{background:#fffdf8;border:1px solid #cdbd9e;border-radius:12px;padding:14px;margin:12px 0;min-width:0}.review-tools{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.review-tools p{grid-column:1/-1;margin:0}.review-wrap label{display:block;font-weight:700;min-width:0}.review-wrap select,.review-wrap input,.review-wrap textarea,.review-wrap button{display:block;width:100%;min-height:48px;font:inherit;padding:8px;border:1px solid #9a8353;border-radius:7px;background:white;color:#24344d;min-width:0;max-width:100%}.review-wrap button{background:#24344d;color:white;font-weight:700;cursor:pointer}.review-wrap input[type=file]{font-size:14px}.review-wrap :focus-visible{outline:3px solid #815900;outline-offset:2px}.review-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}.review-card{margin:0}.review-card h2{margin:3px 0}.review-media{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.review-media figure{margin:0;min-width:0}.review-media img{width:100%;height:180px;object-fit:contain;display:block;background:#eee8de;border-radius:7px}.review-media figcaption{font-size:13px}.review-status{font-size:14px;font-weight:700}.review-checks{display:grid;grid-template-columns:minmax(0,1fr);gap:10px;margin:12px 0;min-width:0}.review-checks select{margin-top:4px}.review-card textarea{margin-top:4px;min-height:90px}.review-links{display:flex;gap:6px 12px;flex-wrap:wrap;margin:8px 0}.review-links a{display:inline-flex;align-items:center;min-height:48px}.review-card[hidden]{display:none!important}.review-card[data-review-state=attention]{border:2px solid #a45a35}.review-card[data-review-state=checked]{border:2px solid #4d6b59}.review-wrap small,.review-wrap .review-note,.review-wrap details{min-width:0;max-width:100%;overflow-wrap:anywhere}.review-wrap input[type=file]{overflow:hidden}.review-wrap details summary{min-height:48px;padding:10px 0;cursor:pointer}.review-note{font-size:14px;color:#526173}.review-notice{padding:12px;border:1px solid #96702b;border-radius:8px;background:#fff5dd}.review-wrap #review-message{min-height:2em;font-weight:700}@media(max-width:700px){.review-grid,.review-tools{grid-template-columns:minmax(0,1fr)}.review-wrap{padding:12px}.review-media img{height:150px}}@media print{.review-tools,.review-links{display:none!important}.review-grid{display:block}.review-card{break-inside:avoid;margin:8px 0}.review-wrap{padding:0}.review-card[hidden]{display:none!important}}
'''


def review_notes_page(pilot, scenes, originals, people, source_hashes):
    """Create only a manual-notes interface; none of the values is an approval."""
    def e(value):
        return escape(str(value), quote=True)

    def link(url, label, external=False):
        attrs = ' target="_blank" rel="noopener noreferrer"' if external else ''
        return '<a href="' + e(url) + '"' + attrs + '>' + e(label) + '</a>'

    def figure(asset, label):
        return ('<figure><a href="' + e(asset['path']) + '"><img loading="lazy" decoding="async" src="' +
                e(asset['path']) + '" alt="' + e(label) + '" width="' + str(asset['width']) + '" height="' +
                str(asset['height']) + '"></a><figcaption>' + e(label) + '｜' +
                str(asset['width']) + '×' + str(asset['height']) + 'px</figcaption></figure>')

    def canonical(value):
        return json.dumps(value, ensure_ascii=False, sort_keys=True, separators=(',', ':')).encode()

    entries, cards = [], []
    labels = {'historical_photo': '史料写真を参考', 'modern_photo': '現代の写真を参考',
              'portrait_after_death': '死後像を参考', 'uncertain_likeness': '容貌不詳・想像図'}
    fields = [('appearance', '容貌・人物・物品の確認'), ('historical_context', '年代・衣装・背景の確認'),
              ('composition_and_crop', '構図・切り出し・一覧や実画面の確認'),
              ('source_and_rights', '参照資料・利用条件・商用・再配布の確認'),
              ('educational_label', '史料と再構成画を区別する表示の確認')]
    statuses = [('not_reviewed', '未確認'), ('checked', '確認メモあり'), ('needs_revision', '修正が必要'), ('blocked', '追加資料・判断が必要')]
    options = ''.join('<option value="' + v + '">' + e(t) + '</option>' for v, t in statuses)
    items = [('portrait', ident, row) for ident, row in {**pilot, **originals}.items()] + [
        ('scene', ident, row) for ident, row in scenes.items()]
    for kind, ident, row in items:
        key = kind + ':' + ident
        entries.append({'key': key, 'kind': kind, 'fingerprint': digest(canonical(row))})
        if kind == 'portrait':
            name = row['name']
            description = labels[row['likeness']] + ('／原本のみ・派生なし' if row.get('originalOnly') else '／原本＋3派生')
            media = figure(row['original'], '原本')
            if row.get('derivatives'):
                media += ''.join(figure(row['derivatives'][v], t) for v, t in [('main', '詳細'), ('thumb', '一覧'), ('card', '比較')])
            links = link('index.html?person=' + ident, '図鑑の人物詳細')
        else:
            name = people[row['personId']]['name'] + '｜' + row['title']
            description = '歴史的場面の再構成画・史料写真ではない'
            media = figure(row['main'], '場面全体') + ''.join(figure(p['asset'], p['title']) for p in row['points'])
            links = link('index.html?person=' + row['personId'] + '&scene=' + ident, '実画面で観察') + link('scene-worksheets.html?scene=' + ident + '&mode=both', '観察ワーク')
        sources = ''.join('<li>' + link(r['url'], r['name'], True) + '</li>' for r in row['references'])
        controls = ''.join('<label>' + e(t) + '<select data-check="' + f + '">' + options + '</select></label>' for f, t in fields)
        cards.append('<article class="review-card" data-review-key="' + e(key) + '"><small>' + e(ident) +
                     '｜未承認</small><h2>' + e(name) + '</h2><p class="review-note">' + e(description) +
                     '</p><p class="review-status" data-row-status></p><div class="review-links">' + links +
                     link(row['original']['path'], '原本を開く') + '</div><div class="review-media">' + media +
                     '</div><details><summary>参考資料と原本情報</summary><ul>' + sources +
                     '</ul><p class="review-note">資料リンクは使用許諾の証明ではありません。</p><small>原本SHA-256：' +
                     e(row['original']['sha256']) + '</small></details><details class="review-check-detail"><summary>5項目を確認する</summary><div class="review-checks">' +
                     controls + '</div><label>確認した事実・修正点・資料名・利用条件のメモ<textarea data-review-notes maxlength="2000" rows="4"></textarea></label></details></article>')
    build_id = digest(canonical({'entries': entries, 'runtime': source_hashes}))
    contract = {'buildId': build_id, 'entries': entries}
    raw = json.dumps(contract, ensure_ascii=False, separators=(',', ':')).replace('<', '\\u003c').replace('\u2028', '\\u2028').replace('\u2029', '\\u2029')
    html = ('<!doctype html><html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
            '<title>偉人図鑑｜画像確認メモ</title><link rel="stylesheet" href="private-review-notes.css"></head><body><main class="review-wrap">'
            '<a href="START.html">← 確認の入口</a><h1>画像確認メモ</h1><p class="review-notice">私用の未承認画像を確認する画面です。'
            '「確認メモあり」は承認ではありません。実際に画像・参考資料・利用条件を確認してから記録してください。'
            'このページは候補画像の確認専用です。従来表示を選んでも候補画像を確認できます。</p>'
            '<p>保存先は自分で書き出すJSONファイルだけです。ページ移動・再読込で入力は消えます。'
            '同じ版のメモだけを読み戻せます。別版・別画像のメモや承認データは受け付けません。</p>'
            '<section class="review-tools" aria-label="確認メモの操作"><p id="review-summary" role="status"></p>'
            '<label>確認する種類<select id="review-kind"><option value="all">すべて</option><option value="portrait">肖像画</option><option value="scene">場面画</option></select></label>'
            '<label>確認状況<select id="review-filter"><option value="all">すべて</option><option value="pending">確認途中・未確認</option><option value="attention">修正・追加確認</option><option value="checked">5項目確認メモあり</option></select></label>'
            '<label>確認者の識別名（任意）<input id="reviewer" maxlength="80" type="text" autocomplete="off"></label>'
            '<label>確認メモを読み込む<input id="review-import" type="file" accept=".json,application/json"></label>'
            '<button id="review-export" type="button">確認メモを書き出す（JSON）</button><p id="review-message" role="status"></p></section>'
            '<div class="review-grid">' + ''.join(cards) + '</div><p class="review-note">確認対象の版：' + e(build_id) +
            '。公開用manifest・画像・既存学習記録は変更しません。</p></main><script type="application/json" id="review-contract">' +
            raw + '</script><script src="private-review-notes.js"></script></body></html>')
    return html, contract


def start_page(pilot, scenes, originals, people):
    def link(url, label):
        return '<a href="' + escape(url, quote=True) + '">' + escape(label) + '</a>'
    rows = []
    labels = {'historical_photo': '史料写真を参考', 'modern_photo': '現代の写真を参考',
              'portrait_after_death': '死後像を参考', 'uncertain_likeness': '容貌不詳・想像図'}
    for ident, row in {**pilot, **originals}.items():
        sources = '<br>'.join('<a target="_blank" rel="noopener noreferrer" href="' + escape(r['url'], quote=True) + '">' + escape(r['name']) + '</a>' for r in row['references'])
        rows.append('<tr><td>' + escape(ident + ' ' + row['name']) + '</td><td>' + escape(labels[row['likeness']]) + '<br>' +
                    ('新規原本のみ／派生なし' if row.get('originalOnly') else '原本＋3派生') + '</td><td>' +
                    link('index.html?person=' + ident, '実際の人物詳細') + '<br>' + link(row['original']['path'], '原本') +
                    '</td><td>' + sources + '</td></tr>')
    scene_rows = []
    for ident, row in scenes.items():
        scene_rows.append('<tr><td>' + escape(ident + ' ' + people[row['personId']]['name']) + '</td><td>' + escape(row['title']) +
                          '</td><td>' + link('index.html?person=' + row['personId'] + '&scene=' + ident, '実画面で観察') +
                          '<br>' + link('scene-worksheets.html?scene=' + ident + '&mode=both', '画像付きワーク') +
                          '<br>' + link(row['original']['path'], '原本') + '</td></tr>')
    return ('<!doctype html><html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
            '<title>偉人図鑑｜私用の実画面レビュー</title></head><body><main class="private-start">'
            '<h1>図鑑の実画面で画像を確認する</h1><p class="notice"><strong>私用・未承認の確認用成果物です。</strong>'
            '全draftはreview_pendingのままです。ファイル照合は容貌・史実・利用条件・公開の承認を意味しません。'
            'このフォルダを公開リポジトリや公開サーバーへ置かないでください。</p>'
            '<p>候補画像と従来表示を上部で切り替えられます。画面を開くたびに一時記録から始まり、'
            '既存の学習記録は読み書きしません。音声は未生成のままです。外部資料はリンクから別に確認してください。</p>'
            '<div class="actions">' + link('index.html', '図鑑一覧から確認') +
            link('index.html?compare=032,064,W07', '3人を読み比べる') + link('teacher-hub.html', '先生・保護者の教材室') + link('REVIEW_NOTES.html', '画像確認メモをつける') + '</div>'
            '<h2>確認すること</h2><p>一覧→人物詳細→比較・カード帳→場面の観察→紙教材を続けて使い、'
            '顔の切れ、人物の識別、資料と想像の表示、観察箇所と問いの一致を確かめます。'
            '画面幅・キーボード・画像失敗時も確認してください。</p>'
            '<h2>肖像と根拠資料</h2><p>人物IDと名前は元の図鑑を維持しています。'
            '参考写真を再配布する成果物ではなく、生成した再構成イラストです。'
            '新2人は原本PNGをそのまま各サイズへCSSで表示し、派生・高解像度化は行っていません。</p>'
            '<div class="private-table"><table><thead><tr><th>人物</th><th>区分</th><th>確認</th><th>資料</th></tr></thead><tbody>' + ''.join(rows) + '</tbody></table></div>'
            '<h2>場面と観察ワーク</h2><p>場面コンポーネントと11場面ワークにdraftを表示します。'
            'その他の印刷ページに肖像を新たに追加するものではありません。印刷には未承認の表示を残します。'
            'ページ数・白黒・書く場所の視覚確認は別途必要です。</p><div class="private-table"><table><thead><tr><th>ID・人物</th><th>場面</th><th>確認</th></tr></thead><tbody>' + ''.join(scene_rows) + '</tbody></table></div>'
            '<h2>制約</h2><p>容貌不詳は想像図、死後像は死後の資料として扱います。J23「観阿弥・世阿弥」は二人を含む人物レコードで、J23-02は世阿弥の場面です。'
            '一人の顔を二人の共通肖像として登録していません。画像の版選択と記録は保存されず、再読込すると戻ります。'
            '資料の利用条件と生成物の確認を、ファイル整合性とは分けて記録してください。</p></main></body></html>')


def build_review(source, destination, draft_zip=None, root=ROOT):
    root = Path(root).resolve()
    source_requested = Path(source).absolute()
    require(not source_requested.is_symlink(), 'Source must not be a symlink')
    source = source_requested.resolve()
    destination = Path(destination).absolute()
    require(not destination.is_symlink(), 'Destination must not be a symlink')
    target = destination.resolve()
    require(root != target and root not in target.parents and target not in root.parents,
            'Destination must be OUTSIDE the repository')
    require(source != target and source not in target.parents and target not in source.parents,
            'Destination must not overlap source materials')
    require(not target.exists() and target.parent.is_dir(), 'Choose a new destination with an existing parent')
    runtime_paths = set(PAGES) | {p.name for p in root.glob('*.js')} | {p.name for p in root.glob('*.css')} | set(MANIFESTS)
    require(not any(re.search(r'(^|[-_])(sw|service-worker)(\.|[-_])', n) for n in runtime_paths), 'Service worker file needs review')
    runtime = {n: safe_file(root, n).read_bytes() for n in sorted(runtime_paths)}
    source_hashes = {n: digest(raw) for n, raw in runtime.items()}
    for name, variable in MANIFESTS.items():
        match = re.search(r'window\.' + variable + r'\s*=\s*(\{.*\})\s*;', runtime[name].decode(), re.S)
        require(match and json.loads(match[1]) == {}, 'Public registry baseline changed: ' + name)
    people = catalog(runtime['index.html'].decode(), 'PEOPLE')
    episodes = catalog(runtime['index.html'].decode(), 'EPISODES')
    pilot, image_files = load_pilot(root, source / 'portraits', people)
    scenes, scene_files = load_scenes(root, source / 'scenes', people, episodes)
    originals, original_files = load_original_only(root, draft_zip, people, pilot)
    runtime = patch_app(runtime)
    data = json.dumps({'pilot': pilot, 'scenes': scenes, 'originals': originals}, ensure_ascii=False, separators=(',', ':'))
    # External JS still escapes HTML terminators to keep inspection/copying safe.
    data = data.replace('<', '\\u003c').replace('\u2028', '\\u2028').replace('\u2029', '\\u2029')
    runtime['private-review-bootstrap.js'] = BOOTSTRAP.replace('__DATA__', data).encode()
    runtime['private-review.css'] = CSS.encode()
    runtime['START.html'] = start_page(pilot, scenes, originals, people).encode()
    notes_page, notes_contract = review_notes_page(pilot, scenes, originals, people, source_hashes)
    runtime['REVIEW_NOTES.html'] = notes_page.encode()
    runtime['private-review-notes.js'] = REVIEW_NOTES_JS.encode()
    runtime['private-review-notes.css'] = REVIEW_NOTES_CSS.encode()
    for name in (*PAGES, 'START.html', 'REVIEW_NOTES.html'):
        runtime[name] = mark_page(runtime[name].decode()).encode()
    files = {**runtime, **image_files, **scene_files, **original_files}
    for name in (*PAGES, 'START.html', 'REVIEW_NOTES.html'):
        links = Links()
        links.feed(files[name].decode())
        for ref in links.refs:
            if re.match(r'(?:[a-z][a-z0-9+.-]*:|//|#)', ref, re.I):
                continue
            rel = ref.split('?', 1)[0].split('#', 1)[0]
            require(not rel or rel in files, 'Missing copied page/asset: ' + name + ' -> ' + ref)
    report = {'schemaVersion': 1, 'documentKind': 'private-app-review-build', 'status': 'review_pending',
              'approval': 'not_performed', 'publicRegistration': False, 'storage': 'memory-only-per-document',
              'serviceWorker': False, 'portraitCount': len(pilot), 'originalOnlyPortraitCount': len(originals),
              'sceneCount': len(scenes), 'imageCount': sum(n.endswith(('.png', '.webp')) for n in files),
              'sceneWorksheetDraftPreview': True, 'otherPrintPortraitIntegration': False,
              'visualReviewNotes': {'buildId': notes_contract['buildId'], 'entryCount': len(notes_contract['entries']), 'approval': 'not_performed'},
              'sourceRuntimeSha256': source_hashes,
              'publicManifestSha256': {n: digest(files[n]) for n in MANIFESTS},
              'assets': {n: digest(raw) for n, raw in {**image_files, **scene_files, **original_files}.items()}}
    files['PRIVATE_REVIEW_BUILD.json'] = (json.dumps(report, ensure_ascii=False, indent=2) + '\n').encode()
    files['README.txt'] = ('私用・未承認画像の実画面レビュー\nSTART.html をブラウザーで開いてください。\n'
                           'HTTPで確認する場合は、このフォルダで python -m http.server 0 --bind 127.0.0.1 を実行し、表示されたポートの /START.html を開いてください。\n'
                           'REVIEW_NOTES.html で各画像の確認メモを記録し、JSONを書き出せます。確認メモは承認ではありません。\n'
                           '公開・承認・学習記録の移行を行う成果物ではありません。永続保存を無効にし、ページごとに一時記録を使用します。\n'
                           '元の公開manifestはバイト単位で維持し、draft台帳は別に保持します。原本・派生画像は加工していません。\n'
                           'プレビューで許可する変更箇所は生成器の固定anchorで管理します。元コードが変われば生成が停止する場合があります。\n').encode()
    with tempfile.TemporaryDirectory(prefix='ijin-private-build-', dir=target.parent) as temporary:
        output = Path(temporary) / 'app'
        output.mkdir()
        for relative, raw in files.items():
            path = output / relative
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_bytes(raw)
        # Do not publish a mixed snapshot if another worker edited a source while building.
        for name, expected in source_hashes.items():
            require(digest(safe_file(root, name).read_bytes()) == expected, 'Source changed during build: ' + name)
        target.mkdir()  # exclusive reservation; never replace an existing destination
        try:
            output.replace(target)
        except BaseException:
            target.rmdir()
            raise
    return report


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('source', type=Path, help='private-review folder containing portraits/ and scenes/')
    parser.add_argument('destination', type=Path, help='new folder outside the repository and source materials')
    parser.add_argument('--draft-zip', type=Path, help='optional first-two original-only portrait ZIP')
    args = parser.parse_args()
    report = build_review(args.source, args.destination, args.draft_zip)
    print(json.dumps({k: report[k] for k in ('portraitCount', 'originalOnlyPortraitCount', 'sceneCount',
                                           'imageCount', 'storage', 'approval')}, ensure_ascii=False))


if __name__ == '__main__':
    main()
