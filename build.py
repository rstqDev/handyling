#!/usr/bin/env python3
"""Fills the page in from config.json: python3 build.py  ->  dist/

{{key}} becomes the setting. <!--if key--> ... <!--end--> stays only while the
setting is filled in, and <!--if !key--> only while it is not.
"""
import html, json, re, shutil
from datetime import date
from pathlib import Path

root = Path(__file__).resolve().parent
config = json.loads((root / "config.json").read_text())
page = (root / "src/index.html").read_text()

# The last day of the opening price. Until it is set, the page says "for the first two weeks".
last = config["saleEnds"] and date.fromisoformat(config["saleEnds"])
config["saleUntil"] = f"until {last.day} {last:%B}" if last else "for the first two weeks"


def block(found):
    negated, key, body = found.groups()
    return body if bool(config[key]) != bool(negated) else ""


page = re.sub(r"<!--if (!?)(\w+)-->(.*?)<!--end-->", block, page, flags=re.S)
page = re.sub(r"\{\{(\w+)\}\}", lambda found: html.escape(str(config[found[1]])), page)

shutil.copytree(root / "src", root / "dist", dirs_exist_ok=True)
(root / "dist/index.html").write_text(page)
print("Built dist/ for", config["name"])
