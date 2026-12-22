"""Cuts the National Park Service recordings into app sound assets.

Usage: python3 tools/build_nps_sounds.py <folder with the downloaded mp3s> [preview folder]
Needs ffmpeg and numpy. Each entry names its source page on nps.gov.
"""
import base64, hashlib, json, math, subprocess, sys
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parents[1]
LICENSE = 'Public domain (U.S. National Park Service)'
# Short effects: source file, name, group, style, seconds, start (None = the
# clearest stretch of the recording).
EFFECTS = [
    ('y-sounds-wolves-1', 'Wolf Pack Howling', 'Real Animals', 'Wolf', 9.5, None),
    ('g-sounds-wolf-0', 'Wolves Close Up', 'Real Animals', 'Wolf', 8, None),
    ('y-sounds-coyote-0', 'Coyote Chorus', 'Real Animals', 'Coyote', 8, None),
    ('y-sounds-coyote-2', 'Coyotes Yipping', 'Real Animals', 'Coyote', 8, None),
    ('y-sounds-redfox-0', 'Red Fox Call', 'Real Animals', 'Fox', 6, None),
    ('y-grizzlysounds-1', 'Grizzly Bear Growl', 'Real Animals', 'Bear', 8, None),
    ('g-sounds-bearcubs-0', 'Bear Cubs Crying', 'Real Animals', 'Bear', 6, None),
    ('y-sounds-bison-1', 'Bison Bellow', 'Real Animals', 'Bison', 6, None),
    ('y-sounds-elk-0', 'Elk Bugle', 'Real Animals', 'Elk', 7, None),
    ('g-sounds-elk-0', 'Elk Calling', 'Real Animals', 'Elk', 8, None),
    ('g-sounds-bighorn-ram-0', 'Rams Butting Heads', 'Real Animals', 'Sheep', 4, None),
    ('g-sounds-alligator-0', 'Alligator Growl', 'Real Animals', 'Reptile', 8, None),
    ('g-sounds-humpback-whale-0', 'Humpback Whale', 'Real Animals', 'Ocean', 7, None),
    ('g-sounds-orca-0', 'Orca Whistles', 'Real Animals', 'Ocean', 7, None),
    ('g-sounds-squirrel-0', 'Squirrel Chatter', 'Real Animals', 'Rodent', 4, None),
    ('g-sounds-ground-squirrel-0', 'Ground Squirrel', 'Real Animals', 'Rodent', 5, None),
    ('y-sounds-chorusfrogs-1', 'Chorus Frogs', 'Real Animals', 'Frog', 8, None),
    ('g-cspadefoottoad-0', 'Spadefoot Toads', 'Real Animals', 'Frog', 7, None),
    ('g-sounds-pigfrog-0', 'Pig Frog Croak', 'Real Animals', 'Frog', 2, None),
    ('g-sounds-bee-0', 'Bee Buzzing', 'Real Animals', 'Insect', 2.8, None),
    ('g-sounds-chickens-0', 'Chickens Clucking', 'Real Animals', 'Farm', 5, None),
    ('g-sounds-bald-eagle-0', 'Bald Eagle', 'Real Birds', 'Eagle', 2.4, None),
    ('g-sounds-osprey-0', 'Osprey', 'Real Birds', 'Eagle', 3.5, None),
    ('g-sounds-common-raven-0', 'Raven Croak', 'Real Birds', 'Raven', 5, None),
    ('y-magpiesounds-0', 'Magpies', 'Real Birds', 'Magpie', 7, None),
    ('g-sounds-spotted-owl-0', 'Spotted Owl Hoot', 'Real Birds', 'Owl', 5, None),
    ('g-sounds-western-gull-0', 'Sea Gull', 'Real Birds', 'Gull', 4.5, None),
    ('g-sounds-anhinga-0', 'Swamp Bird Rattle', 'Real Birds', 'Swamp', 6, None),
    ('y-sounds-sandhillcrane-0', 'Sandhill Cranes', 'Real Birds', 'Crane', 7, None),
    ('y-sounds-canadagoose-0', 'Canada Geese', 'Real Birds', 'Goose', 7, None),
    ('y-sounds-redwingedblackbird-0', 'Red-winged Blackbird', 'Real Birds', 'Songbird', 7, 8),
    ('y-sounds-savannahsparrow-0', 'Savannah Sparrow', 'Real Birds', 'Songbird', 6, None),
    ('g-sounds-hermit-thrush-0', 'Hermit Thrush', 'Real Birds', 'Songbird', 6, None),
    ('g-sounds-clarks-nutcracker-0', 'Nutcracker Caw', 'Real Birds', 'Crow', 2.8, None),
    ('g-sounds-thunder-0', 'Rolling Thunder', 'Real Nature', 'Storm', 9.5, None),
    ('y-sounds-thunder-0', 'Thunder and Rain', 'Real Nature', 'Storm', 9.5, None),
    ('g-avalanche-0', 'Avalanche', 'Real Nature', 'Snow', 6, None),
    ('y-sounds-fire-2', 'Fire Crackling', 'Real Nature', 'Fire', 8, None),
    ('y-sounds-fire-0', 'Fire Flaring Up', 'Real Nature', 'Fire', 9.5, 11),
    ('y-sounds-fire-1', 'Forest Fire Roar', 'Real Nature', 'Fire', 8, None),
    ('y-sounds-oldfaithful-3', 'Geyser Eruption', 'Real Nature', 'Water', 9, None),
    ('y-sounds-blackgrowler-1', 'Steam Vent Roar', 'Real Nature', 'Water', 7, None),
    ('y-sounds-fountainpaintpots-0', 'Bubbling Mud', 'Real Nature', 'Water', 7, None),
    ('y-sounds-berylspring-1', 'Steam Hissing', 'Real Nature', 'Water', 8, None),
    ('g-sounds-helicopter-0', 'Helicopter Flyover', 'Real Machines', 'Aircraft', 4, None),
    ('g-sounds-jet-0', 'Jet Flyby', 'Real Machines', 'Aircraft', 5.3, None),
    ('g-sounds-propeller-0', 'Propeller Plane', 'Real Machines', 'Aircraft', 7, None),
    ('g-sounds-motorcycle-0', 'Motorcycle Passing', 'Real Machines', 'Vehicle', 4, None),
    ('g-sounds-snowmobile-0', 'Snowmobiles', 'Real Machines', 'Vehicle', 7, None),
    ('g-sounds-chainsaw-0', 'Chainsaw', 'Real Machines', 'Tool', 5, None),
]
# Longer backgrounds, kept as stereo Ogg: source file, name, seconds, start.
AMBIENCES = [
    ('y-sounds-fire-0', 'Crackling Fire', 45, 0),
    ('y-sounds-chorusfrogs-1', 'Frogs at Night', 38, 1),
    ('y-sounds-birdchorus-0', 'Marsh Birds', 34, 1),
    ('y-sounds-dawnchorus-0', 'Dawn Chorus', 45, 8),
    ('y-sounds-coyote-1', 'Coyotes in the Distance', 45, 5),
    ('y-sounds-wolves-2', 'Wolves on a Windy Morning', 45, 5),
    ('y-sounds-berylspring-0', 'Steaming Hot Spring', 40, 10),
    ('y-sounds-oldfaithful-1', 'Old Faithful Geyser', 45, None),
    ('g-sounds-thunder-0', 'Rain and Thunder', 44, 1),
    ('y-sounds-thunder-0', 'Mountain Thunderstorm', 45, None),
    ('y-sounds-singinglake-0', 'Singing Lake Ice', 45, None),
    ('y-sounds-anemone-geysers-2', 'Splashing Geyser', 45, 5),
]
STEPS = [
    7,8,9,10,11,12,13,14,16,17,19,21,23,25,28,31,34,37,41,45,50,55,60,66,73,
    80,88,97,107,118,130,143,157,173,190,209,230,253,279,307,337,371,408,449,
    494,544,598,658,724,796,876,963,1060,1166,1282,1411,1552,1707,1878,2066,
    2272,2499,2749,3024,3327,3660,4026,4428,4871,5358,5894,6484,7132,7845,
    8630,9493,10442,11487,12635,13899,15289,16818,18500,20350,22385,24623,
    27086,29794,32767]
INDEX = [-1, -1, -1, -1, 2, 4, 6, 8]


def read(path, rate, channels):
    raw = subprocess.run(
        ['ffmpeg', '-v', 'error', '-i', str(path), '-af', 'highpass=f=45',
         '-ar', str(rate), '-ac', '2', '-f', 'f32le', '-'],
        capture_output=True, check=True).stdout
    sound = np.frombuffer(raw, np.float32).reshape(-1, 2).astype(float)
    # One side for mono: mixing both cancels part of a stereo recording.
    return sound[:, :channels]


def cut(sound, rate, seconds, start):
    """The asked stretch, or the one with the most sound, faded and levelled."""
    want = min(int(seconds * rate), len(sound))
    if start is None:
        hop = rate // 20
        power = (sound ** 2).mean(1)
        power = np.add.reduceat(power, np.arange(0, len(power), hop))
        width = max(1, want // hop)
        # Square root, so one click does not win over a sustained call.
        score = np.convolve(np.sqrt(power), np.ones(width), 'valid')
        begin = min(int(score.argmax()) * hop, len(sound) - want)
    else:
        begin = min(int(start * rate), len(sound) - want)
    part = sound[begin:begin + want].copy()
    fade_in, fade_out = int(.03 * rate), int(min(.6, seconds * .12) * rate)
    part[:fade_in] *= np.linspace(0, 1, fade_in)[:, None]
    part[-fade_out:] *= np.linspace(1, 0, fade_out)[:, None] ** 2
    # Even loudness across the pack, but never clipped or over-amplified.
    blocks = [np.sqrt((b ** 2).mean()) for b in np.array_split(part, max(1, want // (rate // 5)))]
    loud = np.percentile(blocks, 90)
    peak = np.percentile(np.abs(part), 99.97)
    part *= min(.16 / max(loud, 1e-6), .7 / max(peak, 1e-6), 12)
    # A few stray pops are rounded off instead of holding the rest down.
    over = np.abs(part) > .6
    part[over] = np.sign(part[over]) * (.6 + .25 * np.tanh((np.abs(part[over]) - .6) / .25))
    return part, begin / rate


def adpcm(samples):
    out, predictor, index = bytearray(), 0, 0
    codes = []
    for value in samples:
        step = STEPS[index]
        diff = value - predictor
        code = 8 if diff < 0 else 0
        diff = abs(diff)
        delta = step >> 3
        for bit, size in ((4, step), (2, step >> 1), (1, step >> 2)):
            if diff >= size:
                code |= bit
                diff -= size
                delta += size
        predictor = max(-32768, min(32767, predictor + (-delta if code & 8 else delta)))
        index = max(0, min(88, index + INDEX[code & 7]))
        codes.append(code)
    if len(codes) & 1:
        codes.append(0)
    for low, high in zip(codes[::2], codes[1::2]):
        out.append(low | high << 4)
    return bytes(out)


def slug(name):
    return '-'.join(''.join(c if c.isalnum() else ' ' for c in name.lower()).split())


def publish(manifest_name, category, prefix, items):
    path = ROOT / 'library' / manifest_name
    text = path.read_text()
    manifest = json.loads(text)
    keep = [i for i in manifest['items'] if not i['file'].startswith(prefix)]
    manifest['items'] = keep + items
    indent = 2 if text.startswith('{\n  "') else None
    path.write_text(json.dumps(manifest, indent=indent, ensure_ascii=False,
                               separators=None if indent else (',', ':')) + '\n')


def entry(file, data, **fields):
    target = ROOT / file
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_bytes(data)
    return {**fields, 'file': file, 'bytes': len(data), 'license': LICENSE,
            'sha256': hashlib.sha256(data).hexdigest()}


def main():
    source = Path(sys.argv[1])
    preview = Path(sys.argv[2]) if len(sys.argv) > 2 else None
    rate = 24000
    effects, ambiences = [], []
    for key, name, group, style, seconds, start in EFFECTS:
        part, begin = cut(read(source / f'{key}.mp3', rate, 1), rate, seconds, start)
        samples = np.round(part[:, 0] * 32767).astype(int).tolist()
        body = json.dumps({'version': 1, 'rate': rate, 'samples': len(samples),
                           'adpcm': base64.b64encode(adpcm(samples)).decode()},
                          separators=(',', ':')).encode()
        effects.append(entry(
            f'audio/sfx/real/{slug(name)}.json', body, name=name, category='sfx',
            group=group, style=style, durationMs=round(len(samples) * 1000 / rate),
            samples=len(samples)))
        if preview:
            np.asarray(samples, '<i2').tofile(preview / f'{slug(name)}.s16')
        print(f'{name:26} from {begin:6.1f}s {len(body) >> 10:4} KB')
    for key, name, seconds, start in AMBIENCES:
        part, begin = cut(read(source / f'{key}.mp3', 44100, 2), 44100, seconds, start)
        ogg = subprocess.run(
            ['ffmpeg', '-v', 'error', '-f', 'f32le', '-ar', '44100', '-ac', '2', '-i', '-',
             '-c:a', 'libvorbis', '-q:a', '5', '-bitexact', '-f', 'ogg', '-'],
            input=part.astype('<f4').tobytes(), capture_output=True, check=True).stdout
        ambiences.append(entry(
            f'audio/nature/{slug(name)}.ogg', ogg, id=slug(name), name=name, category='audio',
            group='Nature ambience', durationMs=round(len(part) / 44.1)))
        print(f'{name:26} from {begin:6.1f}s {len(ogg) >> 10:4} KB')
    publish('sfx-manifest.json', 'sfx', 'audio/sfx/real/', effects)
    publish('manifest.json', 'audio', 'audio/nature/', ambiences)


main()
