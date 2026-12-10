#!/usr/bin/env python3
"""Build an offline portrait-review HTML from a trusted, validated ZIP."""
import argparse, base64, hashlib, html, json, re, runpy
from pathlib import Path
ROOT = Path(__file__).resolve().parents[1]
IMPORTER = ROOT / 'scripts/import-portrait-pack.py'

def digest(raw):
    return hashlib.sha256(raw).hexdigest()

def esc(text):
    return html.escape(str(text), quote=True)

def build(plan, files):
    # Render text and assets separately. Never replace version strings in completed HTML.
    cards = []
    expected = []
    for entry in plan['entries']:
        pid = entry['personId']
        name = esc(entry['name'])
        meta = json.loads(files[pid]['meta.json'])
        kind = meta.get('likeness')
        label = 'AIによる想像図（正確な容貌は不明）・未承認' if kind == 'uncertain_likeness' else 'AIによる再構成イラスト・未承認'
        figures = []
        for variant in ('main', 'thumb', 'card'):
            asset = entry['derivatives'][variant]
            data = files[pid][Path(asset['path']).name]
            if digest(data) != asset['sha256']:
                raise ValueError('Derivative hash mismatch')
            expected.append(asset['sha256'])
            encoded = base64.b64encode(data).decode('ascii')
            figures.append(f'<figure class="{variant}"><img src="data:image/webp;base64,{encoded}" width="{asset["width"]}" height="{asset["height"]}" alt="{name}の試作画" loading="lazy"></figure>')
        refs = []
        for ref in meta.get('references', []):
            url = ref.get('url', '')
            if isinstance(url, str) and url.startswith('https://'):
                refs.append(f'<li><a href="{esc(url)}" target="_blank" rel="noopener noreferrer">{esc(ref.get("name", url))}</a></li>')
        note = esc(meta.get('reviewNotes', '史料写真ではありません。正式確認は未完了です。'))
        cards.append(f'<article>{"".join(figures)}<h2>{name}</h2><p class="muted">{label}</p><details><summary>参考資料・確認事項</summary><p>{note}</p><ul>{"".join(refs)}</ul></details></article>')
    version = esc(plan['pack'])
    n = len(cards)
    css = '*{box-sizing:border-box}body{margin:0;background:#f4efe4;color:#24344d;font:16px/1.65 "BIZ UDPGothic","Yu Gothic",sans-serif}main{max-width:1250px;margin:auto;padding:24px 16px 48px}h1{font-size:clamp(24px,5vw,36px);margin:0}h2{font-size:20px}.muted{font-size:14px;color:#64594a}.notice{background:#fff7e6;padding:12px;border:1px solid #b6a27d;border-radius:12px}.tabs{display:flex;gap:8px;flex-wrap:wrap;margin:20px 0}.tabs button{min-height:48px;padding:10px 16px;background:#fffdf8;color:#24344d;border:1px solid #92784b;border-radius:10px;font:inherit;cursor:pointer}.tabs button[aria-pressed=true]{background:#24344d;color:#fff}button:focus-visible,a:focus-visible,summary:focus-visible{outline:3px solid #946400;outline-offset:3px}.gallery{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,210px),1fr));gap:14px}article{background:#fffdf8;border:1px solid #cab99a;border-radius:14px;padding:12px;min-width:0}figure{margin:0;display:none}body[data-mode=main] .main,body[data-mode=thumb] .thumb,body[data-mode=card] .card{display:block}img{display:block;width:100%;height:auto;border-radius:9px;margin:auto}.thumb img{width:min(100%,100px)}.card img{width:min(100%,180px)}details{margin-top:10px}summary{cursor:pointer;min-height:48px;padding:8px 0;font-weight:bold}a{color:#244974;overflow-wrap:anywhere}ul{padding-left:20px}@media(max-width:500px){main{padding:15px 12px}.gallery{grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}article{padding:8px}h2{font-size:16px}}@media(max-width:350px){.gallery{grid-template-columns:1fr}}@media print{.tabs{display:none}article{break-inside:avoid}}'
    script = "document.querySelectorAll('.tabs button').forEach(b=>b.addEventListener('click',()=>{document.body.dataset.mode=b.dataset.mode;document.querySelectorAll('.tabs button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));}));"
    document = f'<!doctype html><html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>肖像画レビュー {version}</title><style>{css}</style></head><body data-mode="main"><main><h1>偉人エピソード図鑑　肖像画レビュー</h1><p>{n}人分｜{version}</p><p class="notice">試作・公開未承認。史料写真ではありません。衣装・小物には演出を含みます。</p><div class="tabs" role="group" aria-label="表示サイズ"><button type="button" data-mode="main" aria-pressed="true">詳細</button><button type="button" data-mode="thumb" aria-pressed="false">一覧</button><button type="button" data-mode="card" aria-pressed="false">比較</button></div><div class="gallery">{"".join(cards)}</div><p class="muted">画像はHTML内に保存され、外部送信しません。参考資料リンクには通信が必要です。</p></main><script>{script}</script></body></html>'
    embedded = re.findall(r'data:image/webp;base64,([A-Za-z0-9+/=]+)', document)
    actual = [digest(base64.b64decode(x, validate=True)) for x in embedded]
    if sorted(actual) != sorted(expected) or len(actual) != n*3:
        raise ValueError('Embedded images do not match trusted ZIP')
    return document

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('zip', type=Path)
    parser.add_argument('output', type=Path)
    args = parser.parse_args()
    if args.output.suffix.lower() != '.html' or args.output.exists():
        raise ValueError('Choose a new HTML output path')
    importer = runpy.run_path(str(IMPORTER))
    plan = importer['load_plan'](args.zip)
    files = importer['verify'](args.zip, plan)
    document = build(plan, files)
    args.output.write_text(document, encoding='utf-8')
    print(f'{len(plan["entries"])} portraits / {3*len(plan["entries"])} verified embedded WebP files')
if __name__ == '__main__':
    main()
