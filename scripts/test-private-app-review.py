#!/usr/bin/env python3
"""Test private app builds with synthetic pixels and the real app snapshot.

No recovered original artwork, browser profile, server or network is required.
"""
import copy
import hashlib
import importlib.util
import io
import json
from pathlib import Path
import shutil
import subprocess
import tempfile
import unittest
from zipfile import ZipFile

from PIL import Image

HERE = Path(__file__).resolve().parent
spec = importlib.util.spec_from_file_location('private_app_review', HERE / 'build-private-app-review.py')
review = importlib.util.module_from_spec(spec)
spec.loader.exec_module(review)
APP = HERE.parent


def pixels(fmt, size):
    out = io.BytesIO()
    Image.new('RGB', size, (79, 98, 117)).save(out, format=fmt)
    return out.getvalue()


class PrivateReviewTests(unittest.TestCase):
    def setUp(self):
        self.temporary = tempfile.TemporaryDirectory()
        self.base = Path(self.temporary.name)
        self.root, self.source, self.output = (self.base / p for p in ('repo', 'source', 'output'))
        self.root.mkdir()
        self.source.mkdir()
        names = set(review.PAGES) | {p.name for p in APP.glob('*.js')} | {p.name for p in APP.glob('*.css')} | set(review.MANIFESTS)
        for name in names:
            dest = self.root / name
            dest.parent.mkdir(parents=True, exist_ok=True)
            shutil.copyfile(APP / name, dest)
        self.portrait = {'personId': '032', 'name': '伊能忠敬', 'assetId': 'portrait-032-v1',
                         'generator': 'GPT Images', 'status': 'review_pending', 'rightsStatus': 'pending_review',
                         'likeness': 'portrait_after_death', 'references': [{'name': 'Synthetic source',
                         'url': 'https://example.org/source', 'status': 'source_page_located'}], 'derivatives': {}}
        self.portrait['original'] = self.asset('portraits', 'assets/portraits/032/original.png', 'PNG', (80, 100))
        for variant, size in [('main', (64, 80)), ('thumb', (24, 24)), ('card', (32, 40))]:
            self.portrait['derivatives'][variant] = self.asset('portraits', 'assets/portraits/032/portrait-' + variant + '.webp', 'WEBP', size)
        fixed = {k: copy.deepcopy(self.portrait[k]) for k in ('personId', 'name', 'generator', 'status', 'rightsStatus', 'original', 'derivatives')}
        self.write_json(self.root / 'assets/portraits/pack-v12.json', {'version': 1, 'status': 'review_pending', 'entries': [fixed]})
        self.write_json(self.root / 'assets/portraits/production-plan.json', {'entries': [{
            'personId': '032', 'name': '伊能忠敬', 'assetId': 'portrait-032-v1',
            'likeness': 'portrait_after_death', 'reference': self.portrait['references'][0],
            'draftOriginalSha256': self.portrait['original']['sha256']}]})
        self.write_json(self.source / 'portraits/assets/portraits/032/meta.json', self.portrait)
        self.scene = json.loads((APP / 'assets/scenes/scene-pack-v02.json').read_text())['entries'][0]
        self.scene['original'] = self.asset('scenes', 'assets/scenes/W07-02/original.png', 'PNG', (128, 96))
        self.scene['main'] = self.asset('scenes', 'assets/scenes/W07-02/scene-main.webp', 'WEBP', (128, 96))
        for i, point in enumerate(self.scene['points']):
            point['cropBox'] = [i * 24, 0, i * 24 + 24, 24]
            point['asset'] = self.asset('scenes', 'assets/scenes/W07-02/crop-' + point['id'] + '.webp', 'WEBP', (24, 24))
        self.write_json(self.root / 'assets/scenes/scene-pack-v02.json', {'version': 1, 'pack': 'scene-pack-v02', 'entries': [self.scene]})
        self.write_json(self.source / 'scenes/assets/scenes/W07-02/meta.json', self.scene)
        self.archive = self.base / 'ijin_portrait_batch02_drafts_20261212.zip'
        receipt = json.loads((APP / 'planning/portrait-next-batch-02-first-two.generated.json').read_text())
        self.zip_files = {}
        package = {'status': 'review_pending', 'formalApproval': False, 'publicRegistration': False, 'entries': []}
        for entry in receipt['entries']:
            raw = pixels('PNG', (64, 80))
            a = entry['original']
            a.update(width=64, height=80, bytes=len(raw), sha256=hashlib.sha256(raw).hexdigest())
            self.zip_files[self.archive.stem + '/' + a['archivePath']] = raw
            package['entries'].append({'personId': entry['personId'], 'status': 'review_pending',
                'rightsStatus': 'pending_review', 'publicRegistration': False,
                'original': {k: a[k] for k in ('width', 'height', 'bytes', 'sha256')}})
        self.zip_files[self.archive.stem + '/generation-record.json'] = json.dumps(package).encode()
        self.zip_files[self.archive.stem + '/README.md'] = b'SYNTHETIC TEST ART ONLY'
        self.zip_files[self.archive.stem + '/START.html'] = b'SYNTHETIC TEST ART ONLY'
        self.write_archive()
        self.write_json(self.root / 'planning/portrait-next-batch-02-first-two.generated.json', receipt)
        for name in ('portrait-next-batch-02-first-two.sources.json', 'portrait-next-batch-02.json'):
            shutil.copyfile(APP / 'planning' / name, self.root / 'planning' / name)
        self.before = self.snapshot(self.root)
        self.source_before = self.snapshot(self.source)

    def tearDown(self):
        self.temporary.cleanup()

    def write_archive(self):
        with ZipFile(self.archive, 'w') as z:
            for name, raw in self.zip_files.items():
                z.writestr(name, raw)

    @staticmethod
    def write_json(path, value):
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(json.dumps(value, ensure_ascii=False), encoding='utf-8')

    @staticmethod
    def snapshot(root):
        return {str(p.relative_to(root)): hashlib.sha256(p.read_bytes()).hexdigest()
                for p in root.rglob('*') if p.is_file()}

    def asset(self, kind, relative, fmt, size):
        raw = pixels(fmt, size)
        path = self.source / kind / relative
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_bytes(raw)
        return {'path': relative, 'width': size[0], 'height': size[1], 'bytes': len(raw),
                'sha256': hashlib.sha256(raw).hexdigest()}

    def build(self, **kwargs):
        return review.build_review(self.source, kwargs.get('destination', self.output),
                                   kwargs.get('draft_zip', self.archive), root=self.root)

    def test_build_preserves_inputs_manifests_and_original_bytes(self):
        report = self.build()
        self.assertEqual((report['portraitCount'], report['sceneCount'], report['originalOnlyPortraitCount']), (1, 1, 2))
        self.assertEqual(report['imageCount'], 12)
        self.assertEqual(report['approval'], 'not_performed')
        self.assertEqual(report['storage'], 'memory-only-per-document')
        self.assertEqual(self.snapshot(self.root), self.before)
        self.assertEqual(self.snapshot(self.source), self.source_before)
        for name in review.MANIFESTS:
            self.assertEqual((self.output / name).read_bytes(), (self.root / name).read_bytes())
        for ident in ('W07', 'W14'):
            self.assertEqual((self.output / 'private-originals' / ident / 'original.png').read_bytes(),
                             self.zip_files[self.archive.stem + '/originals/' + ident + '-draft-v01.png'])
        self.assertEqual(json.loads((self.output / 'assets/scenes/W07-02/meta.json').read_text())['status'], 'review_pending')
        for page in (*review.PAGES, 'START.html', 'REVIEW_NOTES.html'):
            text = (self.output / page).read_text()
            self.assertIn(review.NOTICE, text)
            self.assertIn('private-review-bootstrap.js', text)
            self.assertIn('worker-src &#x27;none&#x27;', text)
            self.assertNotIn('fonts.googleapis.com', text)
        for path in self.output.glob('*.js'):
            if path.name != 'private-review-bootstrap.js':
                self.assertNotIn('localStorage', path.read_text())
                self.assertNotIn('ijin-episode-learning-v1', path.read_text())
        self.assertFalse((self.output / 'scripts').exists())
        self.assertFalse((self.output / '.git').exists())
        self.assertEqual(report['visualReviewNotes']['entryCount'], 4)
        self.assertEqual(report['visualReviewNotes']['approval'], 'not_performed')
        from re import search
        notes = (self.output / 'REVIEW_NOTES.html').read_text()
        contract = json.loads(search(r'<script type="application/json" id="review-contract">(.*?)</script>', notes).group(1))
        self.assertEqual(contract['buildId'], report['visualReviewNotes']['buildId'])
        self.assertEqual({e['key'] for e in contract['entries']}, {'portrait:032', 'portrait:W07', 'portrait:W14', 'scene:W07-02'})
        self.assertEqual(notes.count('data-review-key='), 4)
        self.assertEqual(notes.count('data-check='), 20)
        self.assertIn('確認メモあり', notes)
        self.assertIn('REVIEW_NOTES.html', (self.output / 'START.html').read_text())

    def test_runtime_draft_resolution_never_reads_native_storage_or_approves(self):
        self.build()
        # Use a fresh JS realm whose native storage getter would fail if touched.
        script = r'''
const fs=require('fs'),vm=require('vm'),assert=require('assert/strict'),root=process.argv[1];
const code=fs.readFileSync(root+'/private-review-bootstrap.js','utf8');
function realm(query=''){
 const sandbox={URL,URLSearchParams,Map,location:{search:query,href:'http://127.0.0.1/START.html'+query,origin:'http://127.0.0.1'},document:{addEventListener(){}}};
 sandbox.window=sandbox;let reads=0;
 Object.defineProperty(sandbox,'localStorage',{configurable:true,get(){reads++;throw Error('Native storage read');}});
 vm.createContext(sandbox);vm.runInContext(code,sandbox);return {sandbox,reads:()=>reads};
}
const first=realm(),api=first.sandbox.IJIN_PRIVATE_REVIEW;
assert.equal(first.reads(),0);assert.equal(api.pilot['032'].status,'review_pending');
assert.equal(api.originals.W07.status,'review_pending');assert.equal(api.originals.W07.derivatives,null);
assert.equal(api.resolvePortrait('032','thumb').path,'assets/portraits/032/portrait-thumb.webp');
assert.equal(api.resolvePortrait('W07','thumb').path,'private-originals/W07/original.png');
assert.equal(api.resolvePortrait('W07','main').width,64);assert.equal(api.resolvePortrait('bad','main'),null);
api.memory.setItem('ijin-private-review-memory-v1','temporary');assert.equal(api.memory.getItem('ijin-private-review-memory-v1'),'temporary');
assert.equal(realm().sandbox.IJIN_PRIVATE_REVIEW.memory.getItem('ijin-private-review-memory-v1'),null);
assert.equal(realm('?review=legacy').sandbox.IJIN_PRIVATE_REVIEW.resolvePortrait('032','main'),null);
assert.equal(Object.keys(realm('?review=legacy').sandbox.IJIN_PRIVATE_REVIEW.scenes).length,0);
for(const file of ['portraits.js','scene-gallery.js'])vm.runInContext(fs.readFileSync(root+'/'+file,'utf8'),first.sandbox);
assert(first.sandbox.IJIN_PORTRAITS.resolve({},'032','main'));
assert(first.sandbox.IJIN_PORTRAITS.render({id:'W07',name:'Faraday'},100,false,'card',{}).includes('private-originals/W07/original.png'));
assert(first.sandbox.IJIN_PORTRAITS.label('historical_photo').includes('未承認'));
assert.equal(first.sandbox.IJIN_SCENE_GALLERY.resolve({},'W07-02').status,'review_pending');
assert.equal(first.reads(),0);
'''
        subprocess.run(['node', '-e', script, str(self.output)], check=True, capture_output=True, text=True)

    def test_hash_tampering_fails_without_output(self):
        path = self.source / 'portraits/assets/portraits/032/original.png'
        path.write_bytes(path.read_bytes() + b'tampered')
        with self.assertRaisesRegex(ValueError, 'hash mismatch'):
            self.build()
        self.assertFalse(self.output.exists())

    def test_approval_metadata_or_unknown_identity_is_rejected(self):
        path = self.source / 'portraits/assets/portraits/032/meta.json'
        changed = copy.deepcopy(self.portrait)
        changed['status'] = 'approved'
        self.write_json(path, changed)
        with self.assertRaisesRegex(ValueError, 'metadata mismatch'):
            self.build()
        self.assertFalse(self.output.exists())

    def test_symlink_asset_rejected(self):
        path = self.source / 'portraits/assets/portraits/032/original.png'
        alternate = self.base / 'alternate.png'
        path.rename(alternate)
        path.symlink_to(alternate)
        with self.assertRaisesRegex(ValueError, 'Symlink'):
            self.build()

    def test_existing_repo_source_and_symlink_outputs_rejected(self):
        existing = self.base / 'existing'
        existing.mkdir()
        (existing / 'keep').write_text('keep')
        link = self.base / 'link'
        link.symlink_to(self.base / 'absent', target_is_directory=True)
        for destination in (existing, self.root / 'bad-output', self.source / 'bad-output', link):
            with self.subTest(destination=destination), self.assertRaises(ValueError):
                self.build(destination=destination)
        self.assertEqual((existing / 'keep').read_text(), 'keep')
        self.assertEqual(self.snapshot(self.root), self.before)

    def test_anchor_change_and_new_persistent_access_fail_closed(self):
        path = self.root / 'portraits.js'
        text = path.read_text()
        path.write_text(text.replace('function resolve(registry,id,variant){', 'function resolve(registry,id,variant) {'))
        with self.assertRaisesRegex(ValueError, 'anchor changed'):
            self.build()
        path.write_text(text)
        p = self.root / 'learning.js'
        p.write_text(p.read_text() + '\nsessionStorage.getItem("unexpected");\n')
        with self.assertRaisesRegex(ValueError, 'persistent API'):
            self.build()
        self.assertFalse(self.output.exists())

    def test_unexpected_archive_paths_are_not_extracted(self):
        self.zip_files['../outside.txt'] = b'untrusted'
        self.write_archive()
        with self.assertRaisesRegex(ValueError, 'Unexpected/missing'):
            self.build()
        self.assertFalse((self.base / 'outside.txt').exists())
        self.assertFalse(self.output.exists())

    def test_wrong_dimensions_fail_even_when_bytes_and_hash_match(self):
        self.portrait['original']['width'] += 1
        self.write_json(self.source / 'portraits/assets/portraits/032/meta.json', self.portrait)
        path = self.root / 'assets/portraits/pack-v12.json'
        plan = json.loads(path.read_text())
        plan['entries'][0]['original']['width'] += 1
        self.write_json(path, plan)
        with self.assertRaisesRegex(ValueError, 'dimensions mismatch'):
            self.build()

    def test_optional_new_portraits_not_required(self):
        report = self.build(draft_zip=None)
        self.assertEqual(report['originalOnlyPortraitCount'], 0)
        self.assertEqual(report['imageCount'], 10)
        self.assertFalse((self.output / 'private-originals').exists())


if __name__ == '__main__':
    unittest.main()
