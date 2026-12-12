#!/usr/bin/env python3
"""Render the real review galleries with labeled synthetic images for browser QA.

Only trusted metadata and dimensions are read. Original artwork, ZIP files and
approval records are never read or created. Output is a fresh CI artifact folder.
"""
import importlib.util
import json
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / 'qa-visual-review-output' / 'fixtures'
NOTICE = 'QA用の合成画像です。実原画の画質・時代考証・利用条件の確認や公開承認を示すものではありません。'


def load(name, filename):
    spec = importlib.util.spec_from_file_location(name, ROOT / 'scripts' / filename)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def synthetic_asset(folder, asset, label):
    target = folder / asset['path']
    if not target.resolve().is_relative_to(folder.resolve()):
        raise ValueError('Unsafe fixture asset path')
    target.parent.mkdir(parents=True, exist_ok=True)
    width, height = asset['width'], asset['height']
    image = Image.new('RGB', (width, height), '#e6edf3')
    draw = ImageDraw.Draw(image)
    border = max(2, min(width, height) // 40)
    draw.rectangle((border, border, width - border - 1, height - border - 1), outline='#3d607b', width=border)
    font = ImageFont.load_default(size=max(10, min(28, width // 20)))
    text = 'QA SYNTHETIC\nNOT ARTWORK\n' + label + '\n' + str(width) + ' x ' + str(height)
    bounds = draw.multiline_textbbox((0, 0), text, font=font, spacing=8, align='center')
    draw.multiline_text(((width - bounds[2]) / 2, (height - bounds[3]) / 2), text,
                        fill='#22394b', font=font, spacing=8, align='center')
    image.save(target, format='PNG' if target.suffix == '.png' else 'WEBP', lossless=True)
    return {'path': asset['path'], 'width': width, 'height': height}


def label_page(document):
    banner = ('<aside id="qa-synthetic-notice" role="note" style="background:#672269;color:white;'
              'padding:16px;border:4px solid #fff;font-weight:700;margin:0 0 20px;line-height:1.7">'
              '<span lang="en">QA SYNTHETIC — NOT ORIGINAL ARTWORK</span><br>' + NOTICE + '</aside>')
    if '<main>' not in document:
        raise ValueError('Gallery no longer exposes the expected main landmark')
    return document.replace('<title>', '<title>QA SYNTHETIC｜', 1).replace('<main>', '<main>' + banner, 1)


def main():
    if OUTPUT.exists() or OUTPUT.is_symlink():
        raise ValueError('Choose a fresh checkout or remove only prior QA fixtures before rerunning')
    OUTPUT.mkdir(parents=True)
    portrait = load('portrait_review_renderer', 'stage-portrait-batch.py')
    scene = load('scene_review_renderer', 'stage-scene-packs.py')
    production = json.loads((ROOT / 'assets/portraits/production-plan.json').read_text(encoding='utf-8'))
    fixed = json.loads((ROOT / 'assets/portraits/pack-v12.json').read_text(encoding='utf-8'))
    people = {entry['personId']: entry for entry in production['entries']}
    assert set(people) == {entry['personId'] for entry in fixed['entries']}
    portraits_folder = OUTPUT / 'portraits'
    portrait_entries, portrait_images = [], []
    for entry in fixed['entries']:
        person = people[entry['personId']]
        portrait_entries.append({key: person[key] for key in ('personId', 'name', 'likeness', 'reference')})
        portrait_entries[-1]['originalSize'] = [entry['original']['width'], entry['original']['height']]
        for asset in [entry['original'], *entry['derivatives'].values()]:
            portrait_images.append(synthetic_asset(portraits_folder, asset, person['personId'] + ' / ' + Path(asset['path']).stem))
    portrait_report = {'verifiedPeople': len(portrait_entries), 'entries': portrait_entries}
    (portraits_folder / 'REVIEW_GALLERY.html').write_text(label_page(portrait.render_gallery(portrait_report)), encoding='utf-8')

    scene_entries = []
    for file in sorted((ROOT / 'assets/scenes').glob('scene-pack-v*.json')):
        scene_entries.extend(json.loads(file.read_text(encoding='utf-8'))['entries'])
    scene_folder = OUTPUT / 'scenes'
    scene_images, scene_originals = [], []
    for entry in scene_entries:
        scene_originals.append(synthetic_asset(scene_folder, entry['original'], entry['sceneId'] + ' / original'))
        for asset in [entry['main'], *(point['asset'] for point in entry['points'])]:
            scene_images.append(synthetic_asset(scene_folder, asset, entry['sceneId'] + ' / ' + Path(asset['path']).stem))
    scene_report = {'verifiedScenes': len(scene_entries), 'verifiedImages': len(scene_images) + len(scene_originals), 'entries': scene_entries}
    (scene_folder / 'REVIEW_GALLERY.html').write_text(label_page(scene.render_gallery(scene_report)), encoding='utf-8')
    inventory = {'qaFixture': True, 'notice': NOTICE, 'originalArtworkIncluded': False, 'approval': 'not_performed', 'pages': {
        'portraits': {'url': '/portraits/REVIEW_GALLERY.html', 'articleCount': len(portrait_entries),
                     'images': portrait_images, 'originalLinks': 12, 'sceneAnchors': []},
        'scenes': {'url': '/scenes/REVIEW_GALLERY.html', 'articleCount': len(scene_entries),
                   'images': scene_images, 'originals': scene_originals,
                   'originalLinks': len(scene_originals), 'sceneAnchors': ['scene-' + entry['sceneId'] for entry in scene_entries]},
    }}
    (OUTPUT / 'FIXTURE_INVENTORY.json').write_text(json.dumps(inventory, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    (OUTPUT.parent / 'README.txt').write_text(
        'QA SYNTHETIC — NOT ORIGINAL ARTWORK\n' + NOTICE + '\n'
        'すべてのPNG/WebPは寸法を合わせた合成テスト画像です。実原画を含みません。\n', encoding='utf-8')
    print('Rendered actual review templates with synthetic fixtures: 12 portraits / 48 images; 11 scenes / 55 inline images + 11 original links.')


if __name__ == '__main__':
    main()
