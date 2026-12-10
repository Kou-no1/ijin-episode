#!/usr/bin/env python3
"""Synthetic fixture tests. No generated portrait or approval is used."""
import hashlib
import importlib.util
import io
import json
from pathlib import Path
import tempfile
import unittest
from zipfile import ZipFile
from PIL import Image


def load(name, filename):
    spec = importlib.util.spec_from_file_location(name, Path(__file__).with_name(filename))
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


stage = load('portrait_stage', 'stage-portrait-batch.py')


def sha(data):
    return hashlib.sha256(data).hexdigest()


def image_bytes(fmt, size):
    stream = io.BytesIO()
    Image.new('RGB', size, (178, 147, 103)).save(stream, format=fmt)
    return stream.getvalue()


def fixture():
    plan = {'entries': []}
    contents = {'PORTRAIT_BATCH_01_MANIFEST.json': b'{}', 'PORTRAIT_BATCH_01_README.md': b'fixture'}
    for ident, likeness in [('032', 'portrait_after_death'), ('N29', 'uncertain_likeness')]:
        base = 'assets/portraits/' + ident + '/'
        entry = {'personId': ident, 'name': 'Test <人物>', 'assetId': 'portrait-' + ident + '-v1', 'likeness': likeness, 'reference': {'name': 'Test <source>', 'url': 'https://example.com/reference', 'additionalUrl': 'javascript:alert(1)'}}
        original = image_bytes('PNG', (960, 1200))
        entry['draftOriginalSha256'] = sha(original)
        plan['entries'].append(entry)
        meta = {**entry, 'generator': 'GPT Images', 'status': 'review_pending', 'rightsStatus': 'pending_review', 'references': [entry['reference']], 'derivatives': {}}
        contents[base + 'original.png'] = original
        meta['original'] = {'path': base + 'original.png', 'width': 960, 'height': 1200, 'sha256': sha(original)}
        for variant, size in [('main', (960, 1200)), ('thumb', (240, 240)), ('card', (480, 600))]:
            filename = base + 'portrait-' + variant + '.webp'
            data = image_bytes('WEBP', size)
            contents[filename] = data
            meta['derivatives'][variant] = {'path': filename, 'width': size[0], 'height': size[1], 'sha256': sha(data)}
        contents[base + 'meta.json'] = json.dumps(meta).encode()
    return plan, contents


class StageTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.base = Path(self.temp.name)
        self.repo = self.base / 'repo'
        self.repo.mkdir()
        self.target = self.base / 'review'
        self.archive = self.base / 'draft.zip'
        self.plan, self.contents = fixture()

    def tearDown(self):
        self.temp.cleanup()

    def zip(self, contents=None):
        with ZipFile(self.archive, 'w') as z:
            for name, data in (contents if contents is not None else self.contents).items():
                z.writestr(name, data)

    def run_stage(self, target=None):
        return stage.stage_batch(self.archive, target or self.target, self.plan, root=self.repo)

    def test_verified_snapshot_and_report(self):
        self.zip()
        report = self.run_stage()
        self.assertEqual(report['verifiedPeople'], 2)
        self.assertEqual(report['verifiedImages'], 8)
        self.assertEqual(report['approval'], 'not_performed')
        self.assertEqual(json.loads((self.target / 'REVIEW_CHECKLIST.json').read_text()), report)
        self.assertTrue(all(r['checks']['publication'] == 'not_approved' and r['reviewer'] is None for r in report['entries']))
        for name, data in self.contents.items():
            self.assertEqual((self.target / name).read_bytes(), data)
        self.assertEqual(list(self.repo.iterdir()), [])

    def test_gallery_escapes_and_labels(self):
        self.zip()
        self.run_stage()
        html = (self.target / 'REVIEW_GALLERY.html').read_text()
        self.assertEqual(html.count('<img '), 8)
        self.assertEqual(html.count('未承認・審査待ち'), 2)
        self.assertIn('正確な容貌が不明な人物の想像図', html)
        self.assertIn('Test &lt;人物&gt;', html)
        self.assertNotIn('javascript:', html)
        self.assertIn('https://example.com/reference', html)

    def test_reject_existing_destination(self):
        self.zip()
        self.target.mkdir()
        sentinel = self.target / 'keep.txt'
        sentinel.write_text('keep')
        with self.assertRaises(ValueError):
            self.run_stage()
        self.assertEqual(sentinel.read_text(), 'keep')

    def test_reject_repository_destination(self):
        self.zip()
        with self.assertRaises(ValueError):
            self.run_stage(self.repo / 'draft')
        self.assertFalse((self.repo / 'draft').exists())

    def test_reject_symlink_destination(self):
        self.zip()
        self.target.symlink_to(self.base / 'other', target_is_directory=True)
        with self.assertRaises(ValueError):
            self.run_stage()
        self.assertFalse((self.base / 'other').exists())

    def test_reject_missing_member(self):
        contents = dict(self.contents)
        del contents['assets/portraits/032/portrait-card.webp']
        self.zip(contents)
        with self.assertRaises(ValueError):
            self.run_stage()
        self.assertFalse(self.target.exists())

    def test_reject_unknown_or_traversal_member(self):
        self.zip({**self.contents, '../escape.txt': b'bad'})
        with self.assertRaises(ValueError):
            self.run_stage()
        self.assertFalse(self.target.exists())
        self.assertFalse((self.base / 'escape.txt').exists())

    def test_reject_wrong_original_hash(self):
        self.plan['entries'][0]['draftOriginalSha256'] = '0' * 64
        self.zip()
        with self.assertRaises(ValueError):
            self.run_stage()
        self.assertFalse(self.target.exists())

    def test_reject_wrong_derivative_hash(self):
        contents = dict(self.contents)
        key = 'assets/portraits/032/meta.json'
        meta = json.loads(contents[key])
        meta['derivatives']['card']['sha256'] = '0' * 64
        contents[key] = json.dumps(meta).encode()
        self.zip(contents)
        with self.assertRaises(ValueError):
            self.run_stage()
        self.assertFalse(self.target.exists())

    def test_reject_preapproved_asset(self):
        contents = dict(self.contents)
        key = 'assets/portraits/032/meta.json'
        meta = json.loads(contents[key])
        meta['status'] = 'approved'
        contents[key] = json.dumps(meta).encode()
        self.zip(contents)
        with self.assertRaises(ValueError):
            self.run_stage()
        self.assertFalse(self.target.exists())


if __name__ == '__main__':
    unittest.main(verbosity=2)
