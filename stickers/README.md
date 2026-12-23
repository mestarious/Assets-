# Picture stickers

Downloadable stickers for CatCut's sticker picker (Downloads tab).
`manifest.json` lists the categories; the app builds each address from its
own fixed base, so `baseUrl` is informational.

The `icons/` and `labels/` artwork is original, drawn for CatCut by `tools/draw_stickers.py`
with Pillow and the DejaVu Sans font (free licence, permits embedding in
images). No third-party artwork is copied. Re-run with:

    python3 tools/draw_stickers.py stickers

A redrawn sticker gets a new file name (for example `_v2`), because the app
keeps each downloaded file on the device and never re-downloads the same name.
The older files stay so older app versions keep working.

## Moving stickers

The `.webp` files are looping, transparent, 2 second animations: 480 px for
the video, plus a small `_s.webp` for the picker grid. All artwork is original
and drawn by the code in `tools/motion_stickers/`, one file per category.
Lettering uses the SIL Open Font License faces in `planner/fonts/`.
To redraw them (needs Node with Playwright, and Python with Pillow):

    node tools/motion_stickers/build.mjs /tmp/frames
    python3 tools/motion_stickers/encode.py /tmp/frames

The second command also updates `manifest.json`: it lists the moving stickers
first and leaves the still ones in place. App versions that only know PNG skip
the `.webp` entries.

## Photo-real stickers

The `real_*` folders hold pictures rendered by `tools/render_real_stickers.py`
from [Poly Haven](https://polyhaven.com) 3D models, lit with its
`brown_photostudio_02` HDRI, then compressed with `pngquant --quality 70-98`.
All Poly Haven assets are [CC0](https://polyhaven.com/license): free for any
use, no credit needed. Models showing a brand name are left out on purpose.

Models used: [Croissant](https://polyhaven.com/a/croissant), [Carrot cake](https://polyhaven.com/a/carrot_cake), [Strawberry cake](https://polyhaven.com/a/strawberry_chocolate_cake), [Apple](https://polyhaven.com/a/food_apple_01), [Bananas](https://polyhaven.com/a/bananas), [Lemon](https://polyhaven.com/a/lemon), [Lime](https://polyhaven.com/a/food_lime_01), [Pomegranate](https://polyhaven.com/a/food_pomegranate_01), [Lychee](https://polyhaven.com/a/food_lychee_01), [Kiwi](https://polyhaven.com/a/food_kiwi_01), [Avocado](https://polyhaven.com/a/food_avocado_01), [Pears](https://polyhaven.com/a/food_pears_asian_01), [Onion](https://polyhaven.com/a/yellow_onion), [Bread bun](https://polyhaven.com/a/hamburger_buns), [Teapot](https://polyhaven.com/a/tea_set_01), [Tea bowl](https://polyhaven.com/a/tea_set_01), [Ivy pot](https://polyhaven.com/a/potted_plant_01), [Leafy pot plant](https://polyhaven.com/a/potted_plant_02), [Succulent](https://polyhaven.com/a/potted_plant_04), [Periwinkle](https://polyhaven.com/a/periwinkle_plant), [Green leaves](https://polyhaven.com/a/anthurium_botany_01), [Striped leaves](https://polyhaven.com/a/calathea_orbifolia_01), [Fern](https://polyhaven.com/a/fern_02), [Tree stump](https://polyhaven.com/a/tree_stump_01), [Sea shell](https://polyhaven.com/a/lambis_shell), [Rock](https://polyhaven.com/a/moon_rock_01), [Fire pit](https://polyhaven.com/a/stone_fire_pit), [Rubber duck](https://polyhaven.com/a/rubber_duck_toy), [Garden gnome](https://polyhaven.com/a/garden_gnome), [Treasure chest](https://polyhaven.com/a/treasure_chest), [Old football](https://polyhaven.com/a/dirty_football), [Football](https://polyhaven.com/a/football), [Baseball](https://polyhaven.com/a/baseball_01), [American football](https://polyhaven.com/a/american_football), [Baseball bat](https://polyhaven.com/a/baseball_bat), [Dartboard](https://polyhaven.com/a/dartboard), [Chess set](https://polyhaven.com/a/chess_set), [Ukulele](https://polyhaven.com/a/Ukulele_01), [Megaphone](https://polyhaven.com/a/Megaphone_01), [Binoculars](https://polyhaven.com/a/binoculars), [Sun hat](https://polyhaven.com/a/fishermans_hat), [Glasses](https://polyhaven.com/a/round_spectacles), [Life jacket](https://polyhaven.com/a/life_jacket), [Lifebuoy](https://polyhaven.com/a/lifebuoy), [Sailing ship](https://polyhaven.com/a/dutch_ship_medium), [Alarm clock](https://polyhaven.com/a/alarm_clock_01), [Pocket watch](https://polyhaven.com/a/vintage_pocket_watch), [Mantel clock](https://polyhaven.com/a/mantel_clock_01), [Grandfather clock](https://polyhaven.com/a/vintage_grandfather_clock_01), [Compass](https://polyhaven.com/a/seadogs_compass), [Magnifying glass](https://polyhaven.com/a/magnifying_glass_01), [Light bulb](https://polyhaven.com/a/lightbulb_01), [Oil lantern](https://polyhaven.com/a/Lantern_01), [Wooden lantern](https://polyhaven.com/a/wooden_lantern_01), [Oil lamp](https://polyhaven.com/a/vintage_oil_lamp), [Flashlight](https://polyhaven.com/a/vintage_flashlight), [Street lamp](https://polyhaven.com/a/street_lamp_01), [Suitcase](https://polyhaven.com/a/vintage_suitcase), [Old laptop](https://polyhaven.com/a/classic_laptop), [Old TV](https://polyhaven.com/a/television_02), [Cash register](https://polyhaven.com/a/CashRegister_01), [Microscope](https://polyhaven.com/a/vintage_microscope), [Cardboard box](https://polyhaven.com/a/cardboard_box_01), [Watering can](https://polyhaven.com/a/watering_can_metal_01), [Metal bins](https://polyhaven.com/a/metal_trash_can), [Fire hydrant](https://polyhaven.com/a/fire_hydrant), [Armchair](https://polyhaven.com/a/ArmChair_01), [White sofa](https://polyhaven.com/a/Sofa_01), [Leather sofa](https://polyhaven.com/a/sofa_03), [Pillow](https://polyhaven.com/a/throw_pillows_01), [Mirror](https://polyhaven.com/a/ornate_mirror_01), [Blue vase](https://polyhaven.com/a/antique_ceramic_vase_01), [Basket](https://polyhaven.com/a/wicker_basket_01), [Barrel](https://polyhaven.com/a/wooden_barrels_01), [Goblet](https://polyhaven.com/a/brass_goblets), [Kettle](https://polyhaven.com/a/vintage_electric_kettle), [Marble bust](https://polyhaven.com/a/marble_bust_01), [Horse statue](https://polyhaven.com/a/horse_statue_01), [Cat statue](https://polyhaven.com/a/concrete_cat_statue), [Whale statue](https://polyhaven.com/a/bronze_whale_statue), [Wooden elephant](https://polyhaven.com/a/carved_wooden_elephant), [Lion head](https://polyhaven.com/a/lion_head).
