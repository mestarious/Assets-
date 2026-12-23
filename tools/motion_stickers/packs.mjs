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
import titles from './titles.mjs';
import hands from './hands.mjs';
import shop from './shop.mjs';
import food from './food.mjs';
import sweets from './sweets.mjs';
import travel from './travel.mjs';
import nature from './nature.mjs';
import sports from './sports.mjs';
import gaming from './gaming.mjs';
import beauty from './beauty.mjs';
import sea from './sea.mjs';
import words from './words.mjs';
import festivals from './festivals.mjs';
import events from './events.mjs';
import icons from './icons.mjs';
import { at } from './lib.mjs';

/** Wide art shrunk a little, so its movement stays inside the picture. */
const shrink = {
  mark_burst: .92, mark_target: .94, xmas_wreath: .94, cover_dog: .93, frame_polaroid: .95, frame_torn_paper: .95, glow_rainbow: .9,
  heart_arrow: .84, heart_burning: .86, heart_wings: .92, label_thank_you: .92, object_clapper: .9, social_like_sub_bell: .92,
  social_tap: .92, summer_popsicle: .92, bubble_bam: .92, bubble_boom: .92, bubble_omg: .92, bubble_pow: .92, bubble_wow: .92,
  bubble_shout: .92, bubble_thanks: .94, butterfly_blue: .88, butterfly_gold: .88, butterfly_monarch: .88, butterfly_neon_blue: .88,
  event_stage_lights: .9, event_cake_slice: .9, event_happy_birthday: .9, event_just_married: .9, event_pram: .92,
  fest_trick_treat: .92, fest_eid_mubarak: .94, fest_midnight: .94, icon_bell: .9, icon_camera: .92, icon_magnet: .92, icon_pencil: .92, icon_target: .92, icon_unlock: .92,
  social_bell_toggle: .92, social_combo: .9, social_double_tap: .94, social_gift_rose: .86, social_paper_plane: .86, fest_bats: .88, fest_happy_holi: .9, fest_holi: .74, icon_pin: .84, icon_trash: .82, icon_bulb: .92, social_phone_feed: .94, social_phone_live: .94,
  beauty_hairdryer: .9, food_egg: .84, food_pizza: .84, food_noodle_box: .92, game_pixel_sword: .88, hand_fist: .92, hand_point_up: .92, hand_thumb_up: .92, hand_magic: .92, hand_wave_hi: .92, sea_dolphin: .76, sea_whale: .84,
  shop_coupon: .92, sport_badminton: .84, sport_bowling: .86, sport_boxing: .92, sport_muscle: .92, sport_ping_pong: .92, sport_skateboard: .88, sweet_beer: .9, sweet_cocktail: .94, sweet_iced_coffee: .94,
  title_morning_routine: .92, title_travel_vlog: .92, travel_helicopter: .92, travel_hot_air_balloon: .9, word_big_news: .94,
  butterfly_neon_pink: .88, butterfly_purple: .88, butterfly_vintage: .88, butterfly_white: .88,
};
const fit = ([pack, label, list]) => [pack, label, list.map(([id, name, art]) =>
  [id, name, shrink[id] ? t => at(256, 256, { s: shrink[id] }, at(-256, -256, {}, art(t))) : art])];

export const packs = [social, icons, events, festivals, words, titles, hands, shop, food, sweets, travel, nature, sports, gaming, beauty, sea, hearts, flowers, ribbons, sparkles, glow, brush, music, buttons, arrows, frames, covers, emojis, animals, bubbles, labels, objects, summer, christmas].map(fit);
/** Shown first in the app; points at files of the packs above. */
export const trending = `glow_soft_round flower_white_hibiscus heart_glossy_red music_wave_white brush_bar bow_black_satin
butterfly_blue spark_flare_cross spark_crescent object_film_countdown cover_mosaic_square cat_orange_shy emoji_blue_king_shush
arrow_red_hand frame_heart_string social_like_sub_bell button_phone social_comment_dots social_live social_love_mail heart_neon_duo
glow_smoke_white music_player_glass summer_palm_island xmas_tree object_fire bubble_wow emoji_heart_eyes
fest_new_year_2027 event_happy_birthday social_followers icon_camera fest_eid_mubarak event_party_time
word_slay food_burger hand_heart_hands sweet_boba wild_unicorn sport_goal travel_lets_travel beauty_lips_gloss social_phone_feed icon_bell`.split(/\s+/);
