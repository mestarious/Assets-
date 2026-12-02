# Premium motion collection

500 layered vector scenes, 25 per category. Six custom Social signature sequences and 494 original scenes generated using category-specific vector motifs, eight composition systems, coordinated palettes and independently timed elements. Transparent backgrounds. Version 1 remains for older clients; the new app uses this catalog exclusively.

## Color refresh
The catalog's `palette` array is the authoritative four-color override for each scene. Updated CatCut applies it when previewing or inserting a downloaded scene, including previously cached scene files. Vector scenes have no full-canvas background. To export standalone JSON with resolved colors, run `python3 tools/export_premium_scenes.py output-directory` from the repository root. Raw scene files retain their original fallback colors for older clients.
