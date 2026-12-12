#!/usr/bin/env python3
"""Synthetic fixtures only; these are not portraits or approval records."""
import base64
import io
import json
import runpy
import tempfile
import unittest
from pathlib import Path
from PIL import Image

api = runpy.run_path(str(Path(__file__).with_name("recover-review-webp.py")))

def sample(color):
    b = io.BytesIO()
    Image.new("RGB", (16, 20), color).save(b, "WEBP", lossless=True)
    return b.getvalue()

class RecoveryTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.base = Path(self.tmp.name)
        self.root = self.base / "repo"
        self.root.mkdir()
        self.out = self.base / "recovered-output"
        self.raw = sample("red")
        self.other = sample("blue")
        self.a = {"path": "assets/portraits/032/portrait-card.webp", "sha256": api["sha"](self.raw), "width": 16, "height": 20, "bytes": len(self.raw)}
        self.b = {"path": "assets/scenes/032-02/scene-main.webp", "sha256": api["sha"](self.other), "width": 16, "height": 20, "bytes": len(self.other)}
        self.fixed = api["validate_fixed"]([self.a, self.b])

    def html(self, *images):
        p = self.base / "review.html"
        p.write_text("".join('<img src="data:image/webp;base64,' + base64.b64encode(x).decode() + '">' for x in images), encoding="utf-8")
        return p

    def recover(self, p, require=True):
        return api["write_recovery"]([p], self.fixed, self.out, require, self.root)

    def test_exact_complete_and_duplicate(self):
        r = self.recover(self.html(self.raw, self.other, self.raw))
        self.assertEqual(r["recovered_webp"], 2)
        self.assertEqual(r["duplicates_ignored"], 1)
        self.assertEqual(r["catalog_sha256"], r["recovered_sha256"])
        self.assertEqual(r["originals_recovered"], 0)
        self.assertFalse(r["approval_performed"])
        self.assertEqual((self.out / "recovered/portraits/032/portrait-card.webp").read_bytes(), self.raw)
        self.assertEqual(json.loads((self.out / "recovery.json").read_text()), r)
        self.assertEqual(list(self.root.iterdir()), [])

    def test_modified_or_unknown_excluded(self):
        r = self.recover(self.html(self.raw, sample("green")), False)
        self.assertEqual(r["recovered_webp"], 1)
        self.assertEqual(len(r["unmatched_images_excluded"]), 1)
        self.assertEqual(r["missing_paths"], [self.b["path"]])

    def test_require_complete_no_partial_output(self):
        with self.assertRaises(ValueError):
            self.recover(self.html(self.raw))
        self.assertFalse(self.out.exists())

    def test_existing_output_unchanged(self):
        self.out.mkdir()
        sentinel = self.out / "sentinel"
        sentinel.write_text("keep")
        with self.assertRaises(ValueError):
            self.recover(self.html(self.raw, self.other))
        self.assertEqual(sentinel.read_text(), "keep")

    def test_repo_output_refused(self):
        with self.assertRaises(ValueError):
            api["write_recovery"]([self.html(self.raw)], self.fixed, self.root / "unsafe", False, self.root)
        self.assertFalse((self.root / "unsafe").exists())

    def test_invalid_fixed_path_and_duplicate_rejected(self):
        for records in [[dict(self.a, path="../outside.webp")], [self.a, self.a]]:
            with self.assertRaises(ValueError):
                api["validate_fixed"](records)

    def test_hash_matching_but_dimensions_invalid(self):
        self.fixed = api["validate_fixed"]([dict(self.a, height=19)])
        with self.assertRaises(ValueError):
            self.recover(self.html(self.raw))
        self.assertFalse(self.out.exists())

    def test_actual_fixed_plan_inventory(self):
        fixed = api["load_fixed"]()
        self.assertEqual(len(fixed), 91)
        self.assertEqual(api["fingerprint"](fixed.values()), "5f6ac0dc865a73acb566e079d161faaeae52e1a23d92fac53430e601d86845a3")

if __name__ == "__main__":
    unittest.main()
