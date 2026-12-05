"""Activate ONLY the exact reviewed P9.8 Royal artwork; run in disposable candidate CI."""
import hashlib
import json
from pathlib import Path
from PIL import Image

stage = Path("artifacts/p98-royal-review")
lock = json.loads(Path("design/p98-royal-reviewed-hashes.json").read_text())
report = json.loads((stage/"report.json").read_text())
expected = lock["sha256"]
assert lock["status"] == "candidate-reviewed"
assert report["status"] == "PASS" and not report["failures"]
assert len(expected) == 21 and set(expected) == set(report["assets"])
assert set(p.stem for p in stage.glob("*.webp")) == set(expected)
assert report["total_webp_bytes"] == lock["totalBytes"]
aliases = {"victory":"victory-royal","defeat":"royal-defeat","draw":"royal-draw"}
data = {}
manifest = {}
for name, sha in expected.items():
    source = stage/(name+".webp")
    b = source.read_bytes()
    assert hashlib.sha256(b).hexdigest() == sha, "Reviewed hash mismatch: "+name
    assert report["assets"][name]["sha256"] == sha
    assert len(b) == report["assets"][name]["bytes"]
    with Image.open(source) as im:
        im.load()
        assert im.format == "WEBP" and "A" in im.getbands()
        assert im.getchannel("A").getextrema()[0] == 0
        assert max(im.size) <= (192 if name.startswith("icon-") else 1024)
    dest = aliases.get(name,name)+".webp"
    data[dest] = b
    manifest[dest] = {"sourceKey":name,"sha256":sha,"bytes":len(b)}
assert sum(map(len,data.values())) == lock["totalBytes"]
base = "/assets/themes/royal/p98/"
css = Path("design/p98-royal-artwork.css").read_text()
assert all(base+name in css for name in data), "Missing CSS asset route"
contract_path = Path("design/theme-p96-asset-contract.json")
contract = json.loads(contract_path.read_text())
royal = contract["packs"]["royal"]
assert all(slot["approved"] is None for slot in royal["slots"].values())
pack = {"status":"candidate-reviewed","reviewSource":lock["reviewSource"],
        "files":manifest,"crests":{k:base+v+".webp" for k,v in aliases.items()}}
assert "p98Artwork" not in royal or royal["p98Artwork"] == pack
main_path = Path("src/main.js")
main = main_path.read_text()
anchor = "import './theme-p96-layout.css';"
style = "import './theme-p98-royal-artwork.css';"
old = "/assets/themes/royal/crests/victory-royal.svg"
new = pack["crests"]["victory"]
assert main.count(anchor)==1
if style not in main:
    assert main.count(old)==1 and new not in main
    main = main.replace(anchor,anchor+"\n"+style).replace(old,new)
else:
    assert main.count(style)==1 and main.count(new)==1
assert "CORE_READY_SKINS=Object.freeze(['neon'])" in Path("src/skins.js").read_text()
# Preserve old vector crest contract and files; P9.8 is a separate candidate pack.
royal["p98Artwork"] = pack
target = Path("src/public"+base)
target.mkdir(parents=True,exist_ok=True)
assert not (set(p.name for p in target.iterdir())-set(data)), "Unexpected existing artwork"
for name,b in data.items():
    (target/name).write_bytes(b)
Path("src/theme-p98-royal-artwork.css").write_text(css)
main_path.write_text(main)
contract_path.write_text(json.dumps(contract,indent=2)+"\n")
print("P98_ROYAL_HASH_LOCK: PASS (21/21; "+str(lock["totalBytes"])+" bytes)")
