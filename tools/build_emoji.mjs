// Draws the emoji stickers into planner/emoji/ and lists them, by group, in planner/emoji.json.
// Pictures from Noto Color Emoji (SIL Open Font License 1.1).
import { mkdirSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';

const { chromium } = createRequire(join(process.cwd(), 'x.js'))('playwright');
const ROOT = join(import.meta.dirname, '..');
const GROUPS = {
  Faces: '😄 😍 🥳 😎 🙂 😌 😐 😕 😴 🤒 😔 😢 😭 😡 😣 🤯 🥰 🤩 😇 🤔 😰 🤗 😋 🥱 😅 🤪 😤 🫠 😱 😬 🥺 🤓 🥵 🥶 🤧 😮 😈 🤢 👪 😶 👽 🤖 😺 🤠 🥸',
  Hearts: '💖 💜 💙 💚 💛 🧡 🤍 🖤 💕 💌 💍 💐 🫶 🙏 👏 💪 ✌️ 👍 👣 🧠 👑 💎 🏆 🥇 🎖️ ❤️ 🤎 💔 💋 💫',
  Nature: '🌸 🌹 🌷 🌻 🌼 🪻 🌿 🍀 🪴 🌵 🌾 🌴 🌲 🍁 🍂 🍄 🌱 🌊 🐚 🔥 🌈 ☁️ ☀️ 🌤️ 🌧️ ⛈️ ❄️ 🌙 ⭐ ✨ 🌟 🪐 🌍 🌅 🌕 🌑 🌓 💧 🩸 🌺 🌋 🌳 🍃 🪨 🕊️ 💨 🌗 🪷 🎋 🌞 🫧 ☄️ 🌪️ 🪹',
  Animals: '🦋 🐝 🐞 🐬 🐳 🦊 🐻 🐼 🐰 🐱 🐶 🐾 🦉 🐣 🦄 🐢 🦢 🐧 🦔 🐠 🐙 🦀 🦜 🦁 🐘 🐸 🦕 🐔 🐮 🐑 🐴 🐪 🦌 🦇 🐍 🐿️ 🦩 🦆 🦒 🦓 🐆 🦛 🦏 🐊 🐒 🦈 🐋 🪸 🦐 🦞 🦑 🐡 🦚 🐈 🐕 🐓 🦝 🦥 🐨 🐯 🦅 🐌 🦭 🐇',
  Food: '🍓 🍋 🍒 🍑 🍎 🥑 🥕 🥦 🥗 🍞 🥐 🍳 🍝 🍕 🍔 🍣 🍲 🍿 🧁 🍩 🍪 🎂 🍫 🍭 🍯 ☕ 🍵 🥤 🥛 🍽️ 🧂 🐟 🍗 🥜 🍍 🥥 🍉 🍇 🍌 🥞 🌮 🥚 🍦 🌶️ 🍅 🌽 🍚 🧃 🥄 🍬 🥧 🫖 🍰 🧇 🥨 🧀 🥩 🍤 🍜 🍙 🍡 🧄 🧅 🫐 🍐 🍊 🥭 🥟 🌯 🥒 🧈',
  Fun: '🎉 🎈 🎁 🎀 🎨 🎬 🎟️ 🎵 🎸 🎹 🎧 🎤 🎮 👾 🕹️ 🎲 🧩 📷 📸 🎞️ 💿 🪩 ⚽ 🏀 🎾 🎃 🎄 🧸 🍼 🪁 🎻 🥁 🎺 🎷 📻 📺 🎭 🎪 ♟️ 🎣 🛹 🪄 🎅 ⛄ 🧦 👻 🎆 🏅 🎼 🪅 🎠 🤡 💃 🕺 🛼 📼 🎐 🏮 🎏 🎳 🏓 🏸 🎊 🪀 🎩',
  Active: '🏃 🚶 🏋️ 🧘 🚴 🏊 🤸 🥾 🛌 🛁 🧴 💊 🩺 🦷 💄 👟 👗 🧖 ⚖️ 📏 🩹 🏄 ⛷️ 🧗 🥊 🏐 🤰 🪥 🚿 👓 👠 👜 💅 💉 👕',
  Places: '✈️ 🧭 🗺️ 🏝️ 🏔️ 🏕️ 🚗 🚆 🚢 🧳 🏠 🏡 🏙️ 🏰 🕌 🕋 ⛪ 🏫 🏢 🛕 🎡 ⛺ 🗼 🌃 🚲 🛵 🚌 ⛵ 🚁 🛸 🎢 ⛰️ 🏖️ ⚓ 🏥 🏛️ 🌇 🏞️ 🛰️ ⛲ 🗽 🌉 🛶 🚜 🚒 🏟️ 🧑‍🚀',
  Things: '📖 📚 📝 ✏️ 🖋️ 📔 📓 📎 📌 ✂️ 📅 ⏰ ⏳ 🕰️ 🔔 💡 🎯 🚀 📈 📊 💼 💻 📱 ☎️ ✉️ 📦 🔑 🔒 💰 💵 💳 🏦 🪙 🐷 🧾 🛒 🛍️ 🧹 🧺 🧼 🔧 🪛 🕯️ 📿 🔮 🧪 🔬 🎓 🧮 🌐 🗣️ 👂 👀 ✅ ❌ ❓ ❗ ➕ 🎗️ 🪞 🛋️ 🧵 🧶 👶 👧 👦 👩 👨 👵 👴 👫 👯 🤝 🚭 📵 ⚡ 💤 💬 💭 🔭 🧲 🧬 📐 📋 📣 🏷️ 🚪 🛏️ 🧽 🔨 🧱 📜 🗝️ 🛡️ 🤲 📰 🖍️ 🖌️ 🪡 🔦 🪜 🖼️ 💸 📉 ⏱️ 🪵 ♻️ 🗑️ 🔋 🔌 🔖 🎒 ⚙️ 🧢 👖 🏺 🪣 🪑 🖨️ 🖥️ ⌨️ 📮 🗂️ 🧥 🩰 🏴‍☠️ 🧰',
};
const code = (c) => [...c].map((x) => x.codePointAt(0).toString(16)).filter((x) => x !== 'fe0f').join('-');
const groups = Object.entries(GROUPS).map(([name, list]) => ({ name, chars: list.split(' ') }));
const all = groups.flatMap((g) => g.chars);
if (new Set(all).size !== all.length) throw new Error(`repeated: ${all.filter((c, i) => all.indexOf(c) !== i)}`);

mkdirSync(join(ROOT, 'planner/emoji'), { recursive: true });
const browser = await chromium.launch(), page = await browser.newPage();
const pictures = await page.evaluate(async (chars) => {
  await document.fonts.ready;
  return chars.map((c) => {
    const canvas = Object.assign(document.createElement('canvas'), { width: 144, height: 144 }), pen = canvas.getContext('2d');
    pen.font = '112px "Noto Color Emoji"'; pen.textAlign = 'center';
    const m = pen.measureText(c);
    pen.fillText(c, 72, 72 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2);
    return canvas.toDataURL('image/webp', 0.9);
  });
}, all);
await browser.close();
all.forEach((c, i) => writeFileSync(join(ROOT, `planner/emoji/${code(c)}.webp`), Buffer.from(pictures[i].split(',')[1], 'base64')));
writeFileSync(join(ROOT, 'planner/emoji.json'), `{"version":1,"groups":[\n${groups.map((g) => JSON.stringify({ name: g.name, emoji: g.chars.map(code) })).join(',\n')}\n]}\n`);
console.log(`${all.length} emoji`);
