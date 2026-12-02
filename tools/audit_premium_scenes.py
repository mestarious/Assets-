#!/usr/bin/env python3
"""Normalize, improve and audit all 500 premium CatCut scenes.
Run from repository root. No third-party dependencies. Idempotent.
"""
import collections
import copy
import hashlib
import json
import math
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
MANIFEST = ROOT / "library/premium-animated-manifest.json"
GROUPS = ["Social","Christmas","Eid","Ramadan","Birthday","New Year","Love","Travel","Nature","Education","Sports","Music","Gaming","Technology","Food","Pets","Business","Cinematic","Halloween","Everyday"]
HEX = set("0123456789abcdefABCDEF")

def require(ok, msg):
    if not ok:
        raise ValueError(msg)

def valid_color(c):
    return isinstance(c, str) and len(c) == 7 and c[0] == "#" and all(x in HEX for x in c[1:])

def num(v, limit=2048):
    return isinstance(v, (float,int)) and not isinstance(v,bool) and math.isfinite(v) and abs(v)<=limit

def rounded(v):
    return round(v, 3)

def path(points, c, x, y, keys, sw=None, gradient=None):
    layer = dict(type="path", d=points, c=c, x=x, y=y, s=1, keys=keys)
    if sw is not None:
        layer["sw"] = sw
    if gradient is not None:
        layer["gradient"] = gradient
    return layer

def circle(r, c, x, y, keys, sw=None):
    layer = dict(type="circle", r=r, c=c, x=x, y=y, s=1, keys=keys)
    if sw is not None:
        layer["sw"] = sw
    return layer

def star(r, tips=4):
    points=[]
    for k in range(tips*2):
        a=math.pi*k/tips-math.pi/2
        rr=r if k%2==0 else r*.32
        points.append(["M" if k==0 else "L",rounded(math.cos(a)*rr),rounded(math.sin(a)*rr)])
    return points+[["Z"]]

def accent_shape(group, r):
    # Distinct category ornament vocabulary, not a full-canvas backing.
    if group in ("Eid","Ramadan"):
        return star(r,8)
    if group in ("Christmas","Halloween","New Year"):
        return star(r,6)
    if group in ("Love","Pets"):
        return [["M",0,r],["C",-r*2,-r*.4,-r,-r*1.7,0,-r*.5],["C",r,-r*1.7,r*2,-r*.4,0,r],["Z"]]
    if group in ("Nature","Food"):
        return [["M",-r,r],["Q",-r*1.5,-r,r,-r],["Q",r*1.5,r,-r,r],["Z"]]
    if group in ("Travel","Sports","Business"):
        return [["M",-r,-r*.5],["L",r,0],["L",-r,r*.5],["L",-r*.25,0],["Z"]]
    if group in ("Music","Technology","Gaming"):
        return [["M",-r,0],["L",-r*.5,0],["L",0,-r],["L",r*.5,r],["L",r,0]]
    if group in ("Education","Cinematic"):
        return [["M",-r,-r],["L",-r,r],["L",r,r]]
    return star(r,4)

def full_backing(l):
    if l["type"] == "rect":
        return l["w"]*l["s"] >= 610 and l["h"]*l["s"] >= 610 and abs(l["x"]-320)<45 and abs(l["y"]-320)<45
    if l["type"] == "circle":
        return l["r"]*l["s"] >= 435 and abs(l["x"]-320)<45 and abs(l["y"]-320)<45
    if l["type"] == "path" and not l.get("sw"):
        pts=[(cmd[k],cmd[k+1]) for cmd in l["d"] for k in range(1,len(cmd),2)]
        if pts:
            xs,ys=zip(*pts)
            return (max(xs)-min(xs))*l["s"]>=610 and (max(ys)-min(ys))*l["s"]>=610
    return False

def validate(scene,item):
    require(scene["version"]==2 and scene["name"]==item["name"] and scene["group"]==item["group"],"metadata mismatch")
    d=scene["durationMs"]
    require(isinstance(d,int) and 100<=d<=5000 and d==item["durationMs"],"duration")
    require(len(scene["colors"])==4 and all(valid_color(c) for c in scene["colors"]),"palette")
    require(scene["colors"]==item["palette"],"raw palette differs")
    require(1<=len(scene["layers"])<=96,"layer count")
    for l in scene["layers"]:
        typ=l["type"]
        require(typ in ("path","circle","rect","text"),"layer type")
        require(isinstance(l["c"],int) and 0<=l["c"]<=3,"color index")
        require(all(num(l[k]) for k in ("x","y","s")) and 0<l["s"]<=8,"transform")
        require(not full_backing(l),"full canvas backing")
        for k in ("ox","oy","sw","w","h","r","size"):
            if k in l: require(num(l[k]),"geometry")
        if "gradient" in l: require(isinstance(l["gradient"],int) and 0<=l["gradient"]<=3,"gradient")
        if "sw" in l: require(0<l["sw"]<=100,"stroke")
        if typ=="rect": require(l["w"]>0 and l["h"]>0 and l["r"]>=0,"rectangle")
        if typ=="circle": require(l["r"]>0,"circle")
        if typ=="text":
            require(isinstance(l["text"],str) and len(l["text"])<=100 and 0<l["size"]<=120,"text")
            if "outline" in l: require(num(l["outline"]) and 0<=l["outline"]<=12,"outline")
        if typ=="path":
            require(1<=len(l["d"])<=128,"path length")
            for cmd in l["d"]:
                require(len(cmd)=={"M":3,"L":3,"Q":5,"C":7,"Z":1}.get(cmd[0]) and all(num(v) for v in cmd[1:]),"path command")
        keys=l["keys"]
        require(2<=len(keys)<=40,"track length")
        last=-1
        for k in keys:
            require(len(k)==6 and all(num(v,5000) for v in k),"key values")
            require(last<k[0]<=d and 0<k[3]<=8 and 0<=k[5]<=1,"key range")
            last=k[0]
    require(len({json.dumps(l["keys"]) for l in scene["layers"]})>=2,"independent motion")
    require(any(l["type"]=="text" for l in scene["layers"]),"missing label")

def upgrade(scene,item,i):
    scene=copy.deepcopy(scene)
    scene["colors"]=item["palette"]
    scene.pop("background",None)
    scene["layers"]=[l for l in scene["layers"] if not full_backing(l)]
    if scene.get("qualityRevision")==3:
        return scene
    signature=item.get("style")=="Signature Motion"
    # Preserve the approved six custom sequences; do not add decorative clutter.
    if not signature:
        for l in scene["layers"]:
            if l["type"]=="text":
                l["shadow"]=True
                l["outline"]=rounded(min(5,max(2.2,l["size"]*.065)))
        # A distinct, restrained accent choreography for each item.
        # Keep the central artwork and title clear. No opaque background.
        g=item["group"]
        gi=GROUPS.index(g)
        d=scene["durationMs"]
        phase=(i*137+gi*31)%360
        count=3+(i%3)
        for j in range(count):
            a=math.radians(phase+j*360/count)
            # Outer accents occupy the safe side/top margins.
            x=rounded(320+math.cos(a)*(205+(i%4)*7))
            y=rounded(250+math.sin(a)*125)
            start=130+j*85+(i%5)*30
            end=min(d-150,start+980+(i%4)*95)
            keys=[[start,0,0,.3,-18,0],[start+200,0,0,1.12,8,.85],
                  [start+430,rounded(math.cos(a)*12),rounded(math.sin(a)*12),.9,0,.7],
                  [end,rounded(math.cos(a)*32),rounded(math.sin(a)*32),.45,25,0]]
            r=7+(i+j)%6
            shape=accent_shape(g,r)
            scene["layers"].append(path(shape,1 if j%2==0 else 0,x,y,keys,sw=2.5 if g in ("Music","Technology","Gaming","Education","Cinematic") else None))
        # A small animated highlight follows the motif rather than a static badge.
        # The stagger and position are different for each asset.
        x=110+(i*43)%420
        y=135+(i*19)%120
        t=460+(i%7)*70
        scene["layers"].append(circle(3+(i%4),2,x,y,[[t,0,0,.3,0,0],[t+160,0,0,1.4,0,.85],[t+520,0,-12,.4,0,0]]))
    scene["qualityRevision"]=3
    return scene

def main():
    catalog=json.loads(MANIFEST.read_text())
    items=catalog["items"]
    require(len(items)==500,"catalog count")
    require(collections.Counter(i["group"] for i in items)=={g:25 for g in GROUPS},"category counts")
    require(len({i["file"] for i in items})==500,"duplicate path")
    require(len({tuple(i["palette"]) for i in items})==500,"duplicate palette")
    pending=[]
    report=[]
    for i,item in enumerate(items):
        f=ROOT/item["file"]
        original=json.loads(f.read_text())
        scene=upgrade(original,item,i%25)
        validate(scene,item)
        data=(json.dumps(scene,ensure_ascii=False,separators=(",",":"))+"\n").encode()
        item["bytes"]=len(data)
        item["color"]=scene["colors"][0]
        item["qualityRevision"]=3
        pending.append((f,data))
        report.append({"name":item["name"],"group":item["group"],"file":item["file"],"layers":len(scene["layers"]),"palette":scene["colors"],"sha256":hashlib.sha256(data).hexdigest(),"fullCanvasBacking":False,"signaturePreserved":item.get("style")=="Signature Motion"})
    require(len({r["sha256"] for r in report})==500,"duplicate scene")
    for f,data in pending:
        f.write_bytes(data)
    MANIFEST.write_text(json.dumps(catalog,ensure_ascii=False,separators=(",",":"))+"\n",encoding="utf-8")
    (ROOT/"library/premium-quality-audit.json").write_text(json.dumps({"revision":3,"count":500,"groups":dict(collections.Counter(r["group"] for r in report)),"uniquePalettes":500,"structuralValidation":"passed","visualReview":"not a manual review of every frame","items":report},ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
    print("Validated 500 scenes, 20 categories, 500 distinct palettes; all raw files normalized. Structural transparency checks passed.")

if __name__=="__main__":
    main()
