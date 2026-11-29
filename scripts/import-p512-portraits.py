#!/usr/bin/env python3
"""Import P5.12 profile-only alpha portraits, retaining all master artwork."""
import hashlib, io, json, re, tempfile, urllib.request
from pathlib import Path
from PIL import Image
ROOT = Path(__file__).resolve().parents[1]
SOURCES = json.loads((ROOT/"scripts/p512-portrait-sources.json").read_text())
DEST = ROOT/"src/public/assets/premium/profile-alpha"
CSS = ROOT/"src/neon-p512-alpha-generated.css"
LIMIT = 8*1024*1024
class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self,*args,**kwargs):
        raise ValueError("Unexpected redirect")
def sha(data):
    return hashlib.sha256(data).hexdigest()
def validate(im, label):
    if im.mode != "RGBA" or im.width != im.height or not 300 <= im.width <= 2048:
        raise ValueError(label+": invalid square RGBA image")
    a=im.getchannel("A")
    hist=a.histogram()
    pixels=im.width*im.height
    if hist[0]<pixels*.02 or sum(hist[230:])<pixels*.08 or a.getextrema()!=(0,255):
        raise ValueError(label+": unusable alpha coverage")
    return round(hist[0]/pixels,4)
def main():
    assert len(SOURCES)==25
    selector=':root[data-skin="neon"][data-edition="core"] #view-menu:has(#menu-page:not([hidden]) > #player-settings:not([hidden])) #menu-page:not([hidden]):has(> #player-settings:not([hidden])) > #player-settings:not([hidden])'
    rules=["/* Generated P5.12b: Profile-only validated cutouts. */","@layer neonControls {"]
    report={}
    with tempfile.TemporaryDirectory() as tmp:
        work=Path(tmp)
        for ident,url in SOURCES.items():
            assert re.fullmatch(r"[a-z0-9-]+",ident)
            assert re.fullmatch(r"https://gcdn\.picsart\.com/cloud-storage/[0-9a-f-]{36}\.png",url)
            original=ROOT/f"src/public/assets/premium/master/avatar-{ident}-master.webp"
            assert original.is_file()
            with urllib.request.build_opener(NoRedirect()).open(url,timeout=45) as response:
                data=response.read(LIMIT+1)
            if len(data)>LIMIT: raise ValueError(ident+": input exceeds limit")
            with Image.open(io.BytesIO(data)) as src:
                if src.format!="PNG": raise ValueError(ident+": expected PNG")
                if src.width*src.height>2048**2: raise ValueError(ident+": excessive dimensions")
                src.load()
                im=src.convert("RGBA")
                validate(im,ident)
                im.thumbnail((768,768),Image.Resampling.LANCZOS)
                # Retain the original canvas and placement; no crop or enlargement.
                path=work/f"{ident}.webp"
                for quality in (88,82,76):
                    im.save(path,"WEBP",quality=quality,method=6,alpha_quality=100)
                    if path.stat().st_size<=256*1024: break
                if path.stat().st_size>256*1024: raise ValueError(ident+": output exceeds budget")
                with Image.open(path) as check:
                    check.load()
                    coverage=validate(check,ident)
                    if check.format!="WEBP" or check.size!=im.size: raise ValueError(ident+": invalid output")
                report[ident]={"sha256":sha(path.read_bytes()),"sourceSha256":sha(data),"originalSha256":sha(original.read_bytes()),"bytes":path.stat().st_size,"transparentFraction":coverage,"size":list(im.size)}
                targets=f':is(#identity-art,#profile-avatar-preview,#new-local-player-avatar-art,.avatar-choice .avatar-art)[data-avatar="{ident}"]'
                # Match prior important selectors in the same cascade layer.
                for scope in (selector+':has(#profile-section-players:checked)',selector+':has(#profile-section-players:checked)[data-creating="true"]',selector+':has(#profile-section-avatar:checked) [data-profile-pane="avatar"]'):
                    rules.append(f'{scope} {targets} {{background-image:url("/assets/premium/profile-alpha/{ident}.webp")!important; background-size:contain!important; background-color:transparent!important; mask-image:none!important; -webkit-mask-image:none!important;}}')
                print(f"{ident}: alpha={coverage}, {path.stat().st_size} bytes")
        if sum(v["bytes"] for v in report.values())>6*1024*1024: raise ValueError("Collection exceeds budget")
        rules.append("}")
        DEST.mkdir(parents=True,exist_ok=True)
        if DEST.resolve()!=DEST.absolute() or CSS.is_symlink(): raise ValueError("Symlink refused")
        for path in work.iterdir():
            if (DEST/path.name).is_symlink(): raise ValueError("Symlink refused")
        if (DEST/"manifest.json").is_symlink(): raise ValueError("Symlink refused")
        for path in work.iterdir(): (DEST/path.name).write_bytes(path.read_bytes())
        (DEST/"manifest.json").write_text(json.dumps(report,indent=2)+"\n")
        CSS.write_text("\n".join(rules)+"\n")
    print("PROFILE ALPHA CONVERSION: PASS (25/25)")
if __name__=="__main__": main()
