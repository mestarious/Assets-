#!/usr/bin/env python3
"""Rasterize representative frames of every scene and audit alpha and motion.
SVG reference renderer, not a substitute for the Android renderer.
"""
import collections
import hashlib
import html
import io
import json
from pathlib import Path

import cairosvg
from PIL import Image, ImageDraw, ImageFont

ROOT=Path(__file__).resolve().parents[1]
def sample(keys,t):
    if t<=keys[0][0]: return keys[0]
    for a,b in zip(keys,keys[1:]):
        if t<b[0]:
            u=(t-a[0])/(b[0]-a[0])
            f=u*u*(3-2*u)
            return [x+(y-x)*f for x,y in zip(a,b)]
    return keys[-1]

def render(scene,t,pixels=256):
    parts=['<svg xmlns="http://www.w3.org/2000/svg" width="640" height="640" viewBox="0 0 640 640">']
    for i,l in enumerate(scene["layers"]):
        k=sample(l["keys"],t)
        if k[5]<=.001: continue
        c=scene["colors"][l["c"]]
        g=l.get("gradient")
        if g is not None:
            parts.append(f'<defs><linearGradient id="g{i}" gradientUnits="userSpaceOnUse" x1="-65" y1="-65" x2="65" y2="65"><stop stop-color="{scene["colors"][g]}"/><stop offset="1" stop-color="{c}"/></linearGradient></defs>')
            c=f'url(#g{i})'
        sw=l.get("sw",0)
        attr=f'fill="none" stroke="{c}" stroke-width="{sw}" stroke-linecap="round" stroke-linejoin="round"' if sw else f'fill="{c}"'
        parts.append(f'<g opacity="{k[5]:.5f}" transform="translate({l["x"]+k[1]},{l["y"]+k[2]}) rotate({k[4]}) scale({l["s"]*k[3]}) translate({l.get("ox",0)},{l.get("oy",0)})">')
        typ=l["type"]
        if typ=="circle":
            shape=f'<circle r="{l["r"]}" {attr}/>'
        elif typ=="rect":
            shape=f'<rect x="{-l["w"]/2}" y="{-l["h"]/2}" width="{l["w"]}" height="{l["h"]}" rx="{l["r"]}" {attr}/>'
        elif typ=="path":
            shape=f'<path d="{" ".join(" ".join(map(str,q)) for q in l["d"])}" {attr}/>'
        else:
            text=html.escape(l["text"])
            size=min(l["size"],550/max(1,len(l["text"])*.62))
            prefix=f'<text x="0" y="{size*.34}" text-anchor="middle" font-family="DejaVu Sans" font-weight="bold" font-size="{size}"'
            shape=f'{prefix} {attr}>{text}</text>'
            if l.get("outline",0)>0:
                edge="#101522" if l["c"]==2 else "#f8fafc"
                parts.append(f'{prefix} fill="none" stroke="{edge}" stroke-width="{l["outline"]}" stroke-linejoin="round">{text}</text>')
        if l.get("shadow"):
            parts.append('<g transform="translate(0,5)" opacity=".28">'+shape.replace(attr,'fill="#000000"')+'</g>')
        parts.append(shape+'</g>')
    parts.append('</svg>')
    return Image.open(io.BytesIO(cairosvg.svg2png(bytestring=''.join(parts).encode(),output_width=pixels,output_height=pixels))).convert("RGBA")

def main():
    manifest=json.loads((ROOT/"library/premium-animated-manifest.json").read_text())
    report=[]
    sheets=collections.defaultdict(list)
    for item in manifest["items"]:
        scene=json.loads((ROOT/item["file"]).read_text())
        d=scene["durationMs"]
        times=sorted({0,200,400,700,1000,d//2,d*3//4,d})
        hashes=set()
        visible=0
        poster=None
        min_transparent=1.0
        for t in times:
            frame=render(scene,t)
            a=frame.getchannel("A")
            transparent=a.histogram()[0]/(frame.width*frame.height)
            min_transparent=min(min_transparent,transparent)
            if transparent<.10:
                raise ValueError(f'{item["file"]}: insufficient transparent area at {t}ms')
            if a.getbbox():
                visible+=1
                hashes.add(hashlib.sha256(frame.tobytes()).hexdigest())
            if t==1000: poster=frame
        if visible<2 or len(hashes)<2:
            raise ValueError(f'{item["file"]}: insufficient visible motion')
        report.append(dict(file=item["file"],frames=len(times),visibleFrames=visible,distinctVisibleFrames=len(hashes),minimumFullyTransparentFraction=round(min_transparent,4)))
        sheets[item["group"]].append((item["name"],poster))
    out=ROOT/"quality-previews"
    out.mkdir(exist_ok=True)
    font=ImageFont.truetype("DejaVuSans.ttf",14)
    titlefont=ImageFont.truetype("DejaVuSans-Bold.ttf",24)
    for group,tiles in sheets.items():
        sheet=Image.new("RGB",(5*260,5*280+50),"#101722")
        draw=ImageDraw.Draw(sheet)
        draw.text((16,10),group+" | 25 animations | alpha reference preview",font=titlefont,fill="white")
        for i,(name,frame) in enumerate(tiles):
            x=i%5*260+2;y=i//5*280+50
            bg=Image.new("RGBA",(256,256),"#c8cdd4")
            b=ImageDraw.Draw(bg)
            for yy in range(0,256,16):
                for xx in range(0,256,16):
                    if (xx//16+yy//16)%2==0: b.rectangle((xx,yy,xx+15,yy+15),fill="#f0f2f5")
            bg.alpha_composite(frame)
            sheet.paste(bg.convert("RGB"),(x,y))
            draw.text((x+128,y+258),name,font=font,fill="white",anchor="mt")
        sheet.save(out/(group.lower().replace(" ","-")+".png"),optimize=True)
    result={"count":len(report),"sampledFrames":sum(r["frames"] for r in report),"minimumFullyTransparentFraction":min(r["minimumFullyTransparentFraction"] for r in report),"renderer":"SVG reference rasterizer; Android may differ","items":report}
    (ROOT/"library/premium-render-audit.json").write_text(json.dumps(result,indent=2)+"\n")
    print(f"Rendered {result['sampledFrames']} frames across {result['count']} scenes; alpha and visible motion checks passed.")

if __name__=="__main__": main()
