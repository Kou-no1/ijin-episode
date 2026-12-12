#!/usr/bin/env python3
"""Read offline review HTML and recover only exact, fixed-plan WebP bytes.

No HTML execution, network requests, original reconstruction, repo installation,
metadata approval or manifest changes. Requires Pillow.
"""
import argparse
import base64
import csv
import hashlib
import io
import json
import re
import shutil
import tempfile
from pathlib import Path, PurePosixPath

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
PATTERN = re.compile(rb"data:image/webp;base64,([A-Za-z0-9+/=]+)")
SAFE_PATH = re.compile(r"assets/(?:portraits/(?:[0-9]{3}|[A-Z][0-9]{2})/portrait-(?:main|thumb|card)|scenes/(?:[0-9]{3}|[A-Z][0-9]{2})-[0-9]{2}/(?:scene-main|crop-[a-z][a-z0-9-]{0,31}))\.webp")
MAX_HTML = 25 * 1024 * 1024
MAX_IMAGE = 20 * 1024 * 1024

def sha(data):
    return hashlib.sha256(data).hexdigest()

def load_fixed(root=ROOT):
    portrait = json.loads((root / "assets/portraits/pack-v12.json").read_text(encoding="utf-8"))
    plans = sorted((root / "assets/scenes").glob("scene-pack-v*.json"))
    assets = [a for e in portrait["entries"] for a in e["derivatives"].values()]
    for p in plans:
        data = json.loads(p.read_text(encoding="utf-8"))
        for e in data["entries"]:
            assets.extend([e["main"], *(x["asset"] for x in e["points"])])
    return validate_fixed(assets)

def validate_fixed(assets):
    result = {}
    paths = set()
    for a in assets:
        if (not SAFE_PATH.fullmatch(a.get("path", "")) or
            not re.fullmatch(r"[a-f0-9]{64}", a.get("sha256", "")) or
            any(type(a.get(k)) is not int or a[k] < 1 for k in ("width", "height", "bytes")) or
            a["bytes"] > MAX_IMAGE or a["width"] * a["height"] > 20_000_000):
            raise ValueError("Invalid fixed WebP record")
        if a["path"] in paths or a["sha256"] in result:
            raise ValueError("Duplicate fixed path or hash")
        paths.add(a["path"])
        result[a["sha256"]] = dict(a)
    if not result:
        raise ValueError("No fixed WebP records")
    return result

def fingerprint(rows):
    return sha("".join(
        "|".join(str(a[k]) for k in ("path", "sha256", "width", "height", "bytes")) + "\n"
        for a in sorted(rows, key=lambda x: x["path"])
    ).encode("ascii"))

def recover(inputs, fixed):
    found = {}
    unknown = []
    duplicates = 0
    for p in inputs:
        p = Path(p)
        if p.is_symlink() or not p.is_file() or p.suffix.lower() not in (".html", ".htm") or p.stat().st_size > MAX_HTML:
            raise ValueError("Not a safe local review HTML: " + str(p))
        for i, match in enumerate(PATTERN.finditer(p.read_bytes()), 1):
            encoded = match.group(1)
            if len(encoded) > (MAX_IMAGE + 2) // 3 * 4:
                raise ValueError("Oversized embedded WebP")
            raw = base64.b64decode(encoded, validate=True)
            digest = sha(raw)
            a = fixed.get(digest)
            if a is None:
                unknown.append({"source": p.name, "embedded_index": i, "sha256": digest})
                continue
            if len(raw) != a["bytes"]:
                raise ValueError("Byte count mismatch: " + a["path"])
            with Image.open(io.BytesIO(raw)) as im:
                if im.format != "WEBP" or im.size != (a["width"], a["height"]) or im.n_frames != 1:
                    raise ValueError("Invalid WebP dimensions or format: " + a["path"])
                im.load()
            if digest in found:
                duplicates += 1
                continue
            found[digest] = (dict(a, source_html=p.name, embedded_index=i, review="pending"), raw)
    return found, unknown, duplicates

def write_recovery(inputs, fixed, output, require_complete=False, root=ROOT):
    output = Path(output)
    if output.exists() or output.is_symlink():
        raise ValueError("Choose a new output directory")
    if output.resolve().is_relative_to(root.resolve()):
        raise ValueError("Recovery output must be outside the repository")
    found, unknown, duplicates = recover(inputs, fixed)
    missing = sorted(a["path"] for h, a in fixed.items() if h not in found)
    if require_complete and missing:
        raise ValueError("Missing " + str(len(missing)) + " fixed WebP files; no output written")
    if not found:
        raise ValueError("No matching WebP files; no output written")
    rows = sorted((a for a, _ in found.values()), key=lambda x: x["path"])
    report = {
        "purpose": "review_only_not_importable",
        "planned_webp": len(fixed),
        "recovered_webp": len(rows),
        "catalog_sha256": fingerprint(fixed.values()),
        "recovered_sha256": fingerprint(rows),
        "duplicates_ignored": duplicates,
        "unmatched_images_excluded": unknown,
        "missing_paths": missing,
        "originals_recovered": 0,
        "approval_performed": False,
        "assets": rows,
    }
    output.parent.mkdir(parents=True, exist_ok=True)
    temp = Path(tempfile.mkdtemp(prefix=".ijin-recovery-", dir=output.parent))
    try:
        for a, raw in found.values():
            dest = temp / "recovered" / Path(*PurePosixPath(a["path"]).parts[1:])
            dest.parent.mkdir(parents=True, exist_ok=True)
            dest.write_bytes(raw)
        (temp / "recovery.json").write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        with (temp / "recovery.csv").open("w", encoding="utf-8-sig", newline="") as f:
            fields = ["path", "sha256", "width", "height", "bytes", "source_html", "embedded_index", "review"]
            writer = csv.DictWriter(f, fieldnames=fields, extrasaction="ignore")
            writer.writeheader()
            for a in rows:
                safe = dict(a)
                # Filename from an input file is data, not a spreadsheet formula.
                if safe["source_html"].lstrip().startswith(("=", "+", "-", "@")):
                    safe["source_html"] = "'" + safe["source_html"]
                writer.writerow(safe)
        (temp / "README.txt").write_text(
            "レビュー専用の回収WebPです。原本PNG・完全登録ZIP・承認記録ではありません。\n"
            "公開manifest、原本、学習記録、リポジトリを変更しません。既存インポーターに直接投入しないでください。\n",
            encoding="utf-8")
        if output.exists() or output.is_symlink():
            raise ValueError("Output directory appeared during recovery")
        temp.rename(output)
    finally:
        if temp.exists():
            shutil.rmtree(temp)
    return report

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("html", nargs="+", type=Path)
    parser.add_argument("--output", required=True, type=Path)
    parser.add_argument("--require-complete", action="store_true")
    args = parser.parse_args()
    result = write_recovery(args.html, load_fixed(), args.output, args.require_complete)
    print(f"{result['recovered_webp']}/{result['planned_webp']} fixed WebP files recovered; originals and approvals unchanged.")

if __name__ == "__main__":
    main()
