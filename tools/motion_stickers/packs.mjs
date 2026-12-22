import hearts from './hearts.mjs';
import flowers from './flowers.mjs';
import ribbons from './ribbons.mjs';
import sparkles from './sparkles.mjs';
import glow from './glow.mjs';
import brush from './brush.mjs';
import music from './music.mjs';
import buttons from './buttons.mjs';
import social from './social.mjs';
import arrows from './arrows.mjs';
import frames from './frames.mjs';
import covers from './covers.mjs';
import emojis from './emojis.mjs';
import animals from './animals.mjs';
import bubbles from './bubbles.mjs';
import objects from './objects.mjs';
import summer from './summer.mjs';
import christmas from './christmas.mjs';
import labels from './labels.mjs';
import { at } from './lib.mjs';

/** Wide art shrunk a little, so its movement stays inside the picture. */
const shrink = {
  mark_burst: .92, mark_target: .94, xmas_wreath: .94, cover_dog: .93, frame_polaroid: .95, frame_torn_paper: .95, glow_rainbow: .9,
  heart_arrow: .84, heart_burning: .86, heart_wings: .92, label_thank_you: .92, object_clapper: .9, social_like_sub_bell: .92,
  social_tap: .92, summer_popsicle: .92, bubble_bam: .92, bubble_boom: .92, bubble_omg: .92, bubble_pow: .92, bubble_wow: .92,
  bubble_shout: .92, bubble_thanks: .94, butterfly_blue: .88, butterfly_gold: .88, butterfly_monarch: .88, butterfly_neon_blue: .88,
  butterfly_neon_pink: .88, butterfly_purple: .88, butterfly_vintage: .88, butterfly_white: .88,
};
const fit = ([pack, label, list]) => [pack, label, list.map(([id, name, art]) =>
  [id, name, shrink[id] ? t => at(256, 256, { s: shrink[id] }, at(-256, -256, {}, art(t))) : art])];

export const packs = [hearts, flowers, ribbons, sparkles, glow, brush, music, buttons, social, arrows, frames, covers, emojis, animals, bubbles, labels, objects, summer, christmas].map(fit);
/** Shown first in the app; points at files of the packs above. */
export const trending = `glow_soft_round flower_white_hibiscus heart_glossy_red music_wave_white brush_bar bow_black_satin
butterfly_blue spark_flare_cross spark_crescent object_film_countdown cover_mosaic_square cat_orange_shy emoji_blue_king_shush
arrow_red_hand frame_heart_string social_like_sub_bell button_phone social_comment_dots social_live social_love_mail heart_neon_duo
glow_smoke_white music_player_glass summer_palm_island xmas_tree object_fire bubble_wow emoji_heart_eyes`.split(/\s+/);
