#!/usr/bin/env python3
"""Verify and optionally import a prepared portrait ZIP without approving publication."""
import argparse, hashlib, io, json, shutil, tempfile, zipfile
from pathlib import Path
from PIL import Image
ROOT=Path(__file__).resolve().parents[1]
PLAN=ROOT/"assets/portraits/batch-01.json"
def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("zip",type=Path)
    mode=parser.add_mutually_exclusive_group()
    mode.add_argument("--import",dest="do_import",action="store_true",help="Copy reviewed-pending assets; never update the public manifest")
    mode.add_argument("--verify-installed",action="store_true",help="Check installed files against the validated ZIP without changing them")
    args=parser.parse_args()
    plan=json.loads(PLAN.read_text(encoding="utf-8"))
    expected=set()
    validated={}
    with zipfile.ZipFile(args.zip) as z:
        names=z.namelist()
        if len(names)!=len(set(names)): raise ValueError("Duplicate ZIP entries")
        for e in plan["entries"]:
            id=e["personId"]
            if not id.isalnum(): raise ValueError("Invalid person ID")
            folder=f"assets/portraits/{id}/"
            mpath=folder+"meta.json"
            meta=json.loads(z.read(mpath))
            if (meta.get("personId"),meta.get("name"),meta.get("generator"),meta.get("status"),meta.get("rightsStatus"))!=(id,e["name"],"GPT Images","review_pending","pending_review"):
                raise ValueError("Invalid metadata "+id)
            files={mpath:z.read(mpath)}
            for item in [e["original"],*e["derivatives"].values()]:
                path=item["path"]
                if not path.startswith(folder) or "/" in path[len(folder):]: raise ValueError("Invalid path")
                info=z.getinfo(path)
                if info.file_size>20_000_000: raise ValueError("Oversized asset "+path)
                data=z.read(path)
                if hashlib.sha256(data).hexdigest()!=item["sha256"]: raise ValueError("Hash mismatch "+path)
                if "bytes" in item and len(data)!=item["bytes"]: raise ValueError("Size mismatch "+path)
                with Image.open(io.BytesIO(data)) as im:
                    if im.size!=(item["width"],item["height"]): raise ValueError("Dimensions "+path)
                    im.verify()
                files[path]=data
            for field in ("original","derivatives"):
                if meta[field]!=e[field]: raise ValueError("Metadata mismatch "+field+" "+id)
            expected.update(files)
            validated[id]=files
        # Only the manifest and README may appear outside the two approved ID folders.
        allowed=expected|{"PORTRAIT_BATCH_01_README.md","PORTRAIT_BATCH_01_MANIFEST.json"}
        if set(names)!=allowed: raise ValueError("Unexpected or missing entries")
    targets=[ROOT/"assets/portraits"/id for id in validated]
    if args.verify_installed:
        for id,files in validated.items():
            for path,data in files.items():
                actual=ROOT/path
                if not actual.is_file() or actual.read_bytes()!=data:
                    raise ValueError("Installed file differs: "+path)
        print("Verified 10 installed review files; no changes.")
        return
    if args.do_import:
        if any(p.exists() for p in targets): raise ValueError("Existing person folder: no overwrite")
        base=ROOT/"assets/portraits"
        with tempfile.TemporaryDirectory(prefix=".portrait-batch-",dir=base) as td:
            staging=Path(td)
            for id,files in validated.items():
                p=staging/id;p.mkdir()
                for path,data in files.items():
                    (p/Path(path).name).write_bytes(data)
            installed=[]
            try:
                for target in targets:
                    if target.exists(): raise ValueError("Existing person folder")
                    (staging/target.name).rename(target)
                    installed.append(target)
            except Exception:
                for target in installed: shutil.rmtree(target)
                raise
        print("Imported 2 draft portraits; public manifest unchanged.")
    else:
        print("Verified 2 originals, 6 derivatives, 2 metadata files. No changes.")
if __name__=="__main__":
    main()
