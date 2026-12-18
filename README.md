# Gastly Ashley in-store TV price boards

The storefront page holds only a small loader (`loader/loader.html`). Everything else is here:

- `right/prices.txt`, `left/prices.txt`: the price lists (same format as before). Edit and commit; open TVs pick it up within a few minutes, no refresh.
- `right/board.html`, `left/board.html`: built files (look + board script). Do not edit by hand; edit `src/` and run `python3 tools/build.py`.
- `src/board.js`: the board script (POS prices, saved prices, 15-min sync, check panel, backups, 6-hour refresh).
- `src/board.css`, `src/*-stage.html`, `src/*-images.js`: layout, sprites, tins image.

The heading font is stored in the storefront page block (it never changes). If GitHub is down, each TV keeps using the last good copy saved in its browser.
