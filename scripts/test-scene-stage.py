#!/usr/bin/env python3
"""Exercise real ZIP verification and private scene staging using synthetic images."""
import hashlib
import importlib.util
import io
import json
from pathlib import Path
import tempfile
import unittest
from zipfile import ZipFile
from PIL import Image

spec = importlib.util.spec_from_file_location('scene_stage', Path(__file__).with_name('stage-scene-packs.py'))
stage = importlib.util.module_from_spec(spec)
spec.loader.exec_module(stage)


def image_bytes(fmt, size):
    stream = io.BytesIO()
    Image.new('RGB', size, (122, 99, 77)).save(stream, format=fmt)
    return stream.getvalue()


class SceneStageTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.base = Path(self.temp.name)
        self.root = self.base / 'repo'
        self.plans = self.root / 'assets/scenes'
        self.plans.mkdir(parents=True)
        (self.plans / 'manifest.js').write_text('unchanged public registry\n')
        self.target = self.base / 'review'
        self.archives = []
        self.contents = []
        self.fixed = []
        for number, ident in [(1, '032-02'), (2, 'W07-02')]:
            prefix = 'assets/scenes/' + ident + '/'
            entry = {'sceneId': ident, 'episodeId': ident, 'personId': ident.split('-')[0],
                     'title': 'Test <場面>', 'generator': 'GPT Images', 'status': 'review_pending',
                     'rightsStatus': 'pending_review', 'points': [], 'caption': 'Draft <caption>',
                     'references': [{'name': 'Source <name>', 'url': 'https://example.com/reference'},
                                    {'name': 'Unsafe', 'url': 'javascript:alert(1)'}]}
            contents = {}
            for name, fmt, size in [('original.png', 'PNG', (80, 60)),
                                    ('scene-main.webp', 'WEBP', (80, 60)),
                                    ('crop-detail.webp', 'WEBP', (20, 20))]:
                raw = image_bytes(fmt, size)
                contents[prefix + name] = raw
                asset = {'path': prefix + name, 'width': size[0], 'height': size[1],
                         'bytes': len(raw), 'sha256': hashlib.sha256(raw).hexdigest()}
                if name == 'original.png':
                    entry['original'] = asset
                elif name == 'scene-main.webp':
                    entry['main'] = asset
                else:
                    entry['points'].append({'id': 'detail', 'title': 'Detail <title>',
                                            'cropBox': [10, 10, 30, 30], 'asset': asset})
            plan = {'version': 1, 'pack': f'scene-pack-v{number:02}',
                    'packageName': f'ijin_scene_pack_v{number:02}.zip', 'entries': [entry]}
            contents[prefix + 'meta.json'] = json.dumps(entry).encode()
            contents['SCENE_PACK_MANIFEST.json'] = json.dumps(plan).encode()
            self.fixed.append(plan)
            self.contents.append(contents)
            (self.plans / (plan['pack'] + '.json')).write_text(json.dumps(plan))
            self.archives.append(self.base / plan['packageName'])
            self.write_archive(number - 1)
        self.before = self.repo_snapshot()

    def tearDown(self):
        self.temp.cleanup()

    def repo_snapshot(self):
        return {str(p.relative_to(self.root)): p.read_bytes() for p in self.root.rglob('*') if p.is_file()}

    def write_archive(self, index):
        with ZipFile(self.archives[index], 'w') as archive:
            for name, raw in self.contents[index].items():
                archive.writestr(name, raw)

    def run_stage(self, archives=None, target=None, complete=True):
        return stage.stage_packs(self.archives if archives is None else archives,
                                 self.target if target is None else target, complete, root=self.root)

    def test_complete_staging_preserves_exact_bytes_and_no_approvals(self):
        report = self.run_stage()
        self.assertEqual((report['verifiedScenes'], report['verifiedImages'], report['originalsRecovered']), (2, 6, 2))
        self.assertEqual(report['approval'], 'not_performed')
        for contents in self.contents:
            for name, raw in contents.items():
                if name.startswith('assets/'):
                    self.assertEqual((self.target / name).read_bytes(), raw)
        for row, path in zip(report['sourcePacks'], self.archives):
            self.assertEqual(row['sha256'], hashlib.sha256(path.read_bytes()).hexdigest())
        checklist = json.loads((self.target / 'REVIEW_CHECKLIST.json').read_text())
        self.assertTrue(all(e['reviewer'] is None and e['checks']['publication'] == 'not_approved'
                            for e in checklist['entries']))
        self.assertEqual(self.repo_snapshot(), self.before)

    def test_gallery_escapes_data_and_uses_local_images(self):
        self.run_stage()
        html = (self.target / 'REVIEW_GALLERY.html').read_text()
        self.assertEqual(html.count('<img '), 4)
        self.assertIn('Test &lt;場面&gt;', html)
        self.assertIn('Source &lt;name&gt;', html)
        self.assertNotIn('javascript:', html)
        self.assertNotIn('<script', html)
        self.assertIn('原画を開く（80 × 60 px）', html)

    def test_existing_or_repository_or_symlink_destination_rejected(self):
        for destination in [self.root / 'new', self.target]:
            if destination == self.target:
                destination.mkdir()
                (destination / 'keep').write_text('keep')
            with self.assertRaises(ValueError):
                self.run_stage(target=destination)
        self.assertEqual((self.target / 'keep').read_text(), 'keep')
        link = self.base / 'link'
        link.symlink_to(self.base / 'missing', target_is_directory=True)
        with self.assertRaises(ValueError):
            self.run_stage(target=link)
        self.assertEqual(self.repo_snapshot(), self.before)

    def test_missing_and_duplicate_packs_rejected_before_output(self):
        with self.assertRaisesRegex(ValueError, 'Missing scene packs'):
            self.run_stage(archives=self.archives[:1])
        with self.assertRaisesRegex(ValueError, 'Duplicate input pack'):
            self.run_stage(archives=[self.archives[0]] * 2)
        self.assertFalse(self.target.exists())

    def test_tampered_second_pack_has_no_partial_output(self):
        self.contents[1]['assets/scenes/W07-02/original.png'] += b'changed'
        self.write_archive(1)
        with self.assertRaisesRegex(ValueError, 'Hash or size mismatch'):
            self.run_stage()
        self.assertFalse(self.target.exists())
        self.assertEqual(self.repo_snapshot(), self.before)

    def test_traversal_member_rejected(self):
        self.contents[1]['../escape.txt'] = b'bad'
        self.write_archive(1)
        with self.assertRaises(ValueError):
            self.run_stage()
        self.assertFalse((self.base / 'escape.txt').exists())
        self.assertFalse(self.target.exists())

    def test_untrusted_plan_or_modified_approval_rejected(self):
        data = json.loads(self.contents[1]['SCENE_PACK_MANIFEST.json'])
        data['entries'][0]['status'] = 'approved'
        self.contents[1]['SCENE_PACK_MANIFEST.json'] = json.dumps(data).encode()
        self.write_archive(1)
        with self.assertRaisesRegex(ValueError, 'Trusted manifest mismatch'):
            self.run_stage()
        self.assertFalse(self.target.exists())

    def test_unknown_and_symlink_input_rejected(self):
        unknown = self.base / 'unknown.zip'
        unknown.write_bytes(self.archives[0].read_bytes())
        with self.assertRaisesRegex(ValueError, 'trusted scene pack'):
            self.run_stage(archives=[unknown], complete=False)
        self.archives[0].unlink()
        self.archives[0].symlink_to(unknown)
        with self.assertRaisesRegex(ValueError, 'symlink'):
            self.run_stage()
        self.assertFalse(self.target.exists())


if __name__ == '__main__':
    unittest.main(verbosity=2)
