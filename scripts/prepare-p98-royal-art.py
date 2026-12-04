"""P9.8A.4: stage candidate Royal artwork for review; never edit runtime assets."""
import hashlib
import io
import json
import sys
import urllib.request
from pathlib import Path
from PIL import Image, ImageDraw, ImageOps

OUT = Path("artifacts/p98-royal-review")
OUT.mkdir(parents=True, exist_ok=True)
BASE = "https://gcdn.picsart.com/pipeline-output/"
SOURCES = {
    "logo": ("0a98b3b2-a3d6-4d14-be33-309034922a97.png", (2496,1664)),
    "rhombus": ("c16cd293-0707-42ca-84a9-28ec3cdbe908.png", (2048,2048)),
    "victory": ("8320ddf2-3cec-45ee-a49d-a3c850c7cf72.png", (2048,2048)),
    "defeat": ("19b90349-2602-483a-9d19-be5347378d15.png", (2048,2048)),
    "draw": ("5a56d566-0bb5-48ef-b442-5d2e6754ef50.png", (2048,2048)),
    "icons": ("6329463c-c70d-4b60-b269-f82233e938b5.png", (2048,2048)),
}
ICONS = ["quick-play","continue","daily","career","profile","settings","store","infinity",
         "levels","mission","rivals","help","coins","gems","xp","stars"]
report = {"sources": {}, "assets": {}, "failures": [], "visual_review_required": True}
tiles = []

def digest(data):
    return hashlib.sha256(data).hexdigest()

def load(name):
    file, expected = SOURCES[name]
    url = BASE + file
    req = urllib.request.Request(url, headers={"User-Agent":"RombMaster-asset-review/1.0"})
    with urllib.request.urlopen(req, timeout=60) as response:
        data = response.read(20_000_001)
    if len(data) > 20_000_000:
        raise ValueError("source exceeds 20 MB")
    with Image.open(io.BytesIO(data)) as original:
        if original.format != "PNG" or original.size != expected:
            raise ValueError(f"unexpected format/size {original.format} {original.size}, expected PNG {expected}")
        if "A" not in original.getbands() and "transparency" not in original.info:
            raise ValueError("no source alpha channel")
        image = original.convert("RGBA")
    alpha = image.getchannel("A")
    transparent = sum(alpha.histogram()[:9]) / (image.width * image.height)
    report["sources"][name] = {"url":url,"sha256":digest(data),"bytes":len(data),
                              "size":list(image.size),"transparent_fraction":round(transparent,5)}
    # Retain a flattened inspection copy even if the alpha/edge gate fails.
    thumb = ImageOps.contain(image,(800,800),Image.Resampling.LANCZOS)
    thumb.save(OUT / f"source-{name}.png")
    if transparent < .01 or alpha.getextrema()[1] < 128:
        raise ValueError("insufficient genuine alpha or no visible subject")
    return image

def prepare(name, image, maximum, icon=False):
    alpha = image.getchannel("A")
    mask = alpha.point(lambda x: 255 if x > 16 else 0)
    bbox = mask.getbbox()
    if not bbox:
        raise ValueError("empty subject")
    x0,y0,x1,y1 = bbox
    w,h = image.size
    if min(x0,y0,w-x1,h-y1) < (3 if icon else 2):
        raise ValueError(f"visible subject touches cell/source edge: {bbox}")
    if icon and ((x1-x0)<32 or (y1-y0)<32):
        raise ValueError("icon too small")
    # Include all alpha pixels, including subtle shadows, then pad consistently.
    outer = alpha.getbbox()
    crop = image.crop(outer)
    pad = max(2, round(max(crop.size)*.045))
    canvas = Image.new("RGBA",(crop.width+2*pad,crop.height+2*pad))
    canvas.paste(crop,(pad,pad))
    canvas.thumbnail((maximum,maximum),Image.Resampling.LANCZOS)
    dest = OUT / (name + ".webp")
    canvas.save(dest,"WEBP",quality=88,method=6,exact=True)
    with Image.open(dest) as checked:
        checked.load()
        if "A" not in checked.getbands() or checked.getchannel("A").getextrema()[0] != 0:
            raise ValueError("output alpha check failed")
        size = list(checked.size)
    data = dest.read_bytes()
    report["assets"][name] = {"size":size,"bytes":len(data),"sha256":digest(data),"source_bbox":list(bbox)}
    tiles.append((name,canvas.copy()))

for name in SOURCES:
    try:
        img = load(name)
        if name == "icons":
            for i,key in enumerate(ICONS):
                row,col = divmod(i,4)
                try:
                    prepare("icon-"+key,img.crop((col*512,row*512,(col+1)*512,(row+1)*512)),192,True)
                except Exception as exc:
                    report["failures"].append(f"icon-{key}: {exc}")
        else:
            prepare(name,img,1024)
    except Exception as exc:
        report["failures"].append(f"{name}: {exc}")

if tiles:
    # Actual small-icon samples on a dark panel and large art on a light panel.
    sheet = Image.new("RGB",(960,((len(tiles)+3)//4)*190),"#211b14")
    draw = ImageDraw.Draw(sheet)
    for i,(name,image) in enumerate(tiles):
        row,col = divmod(i,4)
        left,top = col*240,row*190
        thumb = ImageOps.contain(image,(100,100) if name.startswith("icon-") else (212,145),Image.Resampling.LANCZOS)
        sheet.paste(thumb,(left+(240-thumb.width)//2,top+(150-thumb.height)//2),thumb)
        draw.text((left+8,top+158),name,fill="#fff5da")
    sheet.save(OUT/"contact-sheet.jpg",quality=94)

report["total_webp_bytes"] = sum(x["bytes"] for x in report["assets"].values())
report["status"] = "PASS" if not report["failures"] and len(report["assets"])==21 else "FAIL"
(OUT/"report.json").write_text(json.dumps(report,indent=2)+"\n")
print(json.dumps(report,indent=2))
print("P98_ROYAL_STAGE: "+report["status"])
sys.exit(0 if report["status"]=="PASS" else 1)
