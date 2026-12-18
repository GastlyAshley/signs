#!/usr/bin/env python3
"""Builds right/board.html and left/board.html from src/. Run from the repo root: python3 tools/build.py
The price lists (right/prices.txt, left/prices.txt) are NOT built: edit them directly."""
for side in ("right", "left"):
    css = open("src/board.css").read()
    stage = open(f"src/{side}-stage.html").read()
    images = open(f"src/{side}-images.js").read()
    js = open("src/board.js").read().strip()
    out = (f"<style>{css}</style>\n{stage}\n"
           f"<script>\nvar IMAGES = {images};\n{js}\n</script>\n")
    open(f"{side}/board.html", "w").write(out)
    print(side, len(out))
