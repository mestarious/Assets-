# Picture stickers

Downloadable PNG stickers for CatCut's sticker picker (Downloads tab).
`manifest.json` lists the categories; the app builds each address from its
own fixed base, so `baseUrl` is informational.

All artwork here is original, drawn for CatCut by `tools/draw_stickers.py`
with Pillow and the DejaVu Sans font (free licence, permits embedding in
images). No third-party artwork is copied. Re-run with:

    python3 tools/draw_stickers.py stickers

A redrawn sticker gets a new file name (for example `_v2`), because the app
keeps each downloaded file on the device and never re-downloads the same name.
The older files stay so older app versions keep working.
