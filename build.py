#!/usr/bin/env python3
"""Fills the page in from config.json: python3 build.py  ->  dist/

{{key}} becomes the setting. <!--if key--> ... <!--end--> stays only while the
setting is filled in, and <!--if !key--> only while it is not.
"""
import html, json, re, shutil
from pathlib import Path

root = Path(__file__).resolve().parent
config = json.loads((root / "config.json").read_text())
page = (root / "src/index.html").read_text()


def block(found):
    negated, key, body = found.groups()
    return body if bool(config[key]) != bool(negated) else ""


page = re.sub(r"<!--if (!?)(\w+)-->(.*?)<!--end-->", block, page, flags=re.S)
page = re.sub(r"\{\{(\w+)\}\}", lambda found: html.escape(str(config[found[1]])), page)

shutil.copytree(root / "src", root / "dist", dirs_exist_ok=True)
(root / "dist/index.html").write_text(page)
print("Built dist/ for", config["name"])
