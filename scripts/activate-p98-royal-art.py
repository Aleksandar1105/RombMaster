"""Import the reviewed Royal Gold artwork from its Codemagic ZIP or staging folder."""
import argparse
import hashlib
import io
import json
from contextlib import ExitStack
from pathlib import Path
from zipfile import ZipFile

from PIL import Image

STAGE = Path("artifacts/p98-royal-review")
PUBLIC = Path("src/public/assets/themes/royal/p98")
URL = "/assets/themes/royal/p98/"
CRESTS = {"victory": "victory-royal", "defeat": "royal-defeat", "draw": "royal-draw"}


def require(condition, message):
    if not condition:
        raise ValueError(message)


def import_review(source):
    lock = json.loads(Path("design/p98-royal-reviewed-hashes.json").read_text())
    hashes = lock["sha256"]
    require(lock["status"] == "candidate-reviewed" and len(hashes) == 21, "Invalid review lock")
    images = {}
    manifest = {}

    with ExitStack() as resources:
        if source.is_dir():
            read = lambda name: (source / name).read_bytes()
            members = [p.name for p in source.glob("*.webp")]
        else:
            archive = resources.enter_context(ZipFile(source))
            prefix = STAGE.as_posix() + "/"
            read = lambda name: archive.read(prefix + name)
            members = [p[len(prefix):] for p in archive.namelist() if p.startswith(prefix) and p.endswith(".webp")]

        require(sorted(members) == sorted(key + ".webp" for key in hashes), "Unexpected review files")
        require(read("source-commit.txt").decode().strip() == lock["reviewSource"], "Wrong review revision")
        report = json.loads(read("report.json"))
        require(report["status"] == "PASS" and not report["failures"], "Review did not pass")
        require(set(report["assets"]) == set(hashes), "Review manifest mismatch")
        for key, digest in hashes.items():
            data = read(key + ".webp")
            entry = report["assets"][key]
            require(hashlib.sha256(data).hexdigest() == entry["sha256"] == digest, f"{key}: hash mismatch")
            require(len(data) == entry["bytes"], f"{key}: size mismatch")
            with Image.open(io.BytesIO(data)) as image:
                image.load()
                require(image.format == "WEBP" and "A" in image.getbands(), f"{key}: expected WebP with alpha")
                low, high = image.getchannel("A").getextrema()
                limit = 192 if key.startswith("icon-") else 1024
                require(low == 0 and high > 0 and max(image.size) <= limit, f"{key}: invalid artwork")
            name = CRESTS.get(key, key) + ".webp"
            images[name] = data
            manifest[name] = {"sourceKey": key, "sha256": digest, "bytes": len(data)}

    total = sum(map(len, images.values()))
    require(total == report["total_webp_bytes"] == lock["totalBytes"], "Total bytes differ from review")
    contract_path = Path("design/theme-p96-asset-contract.json")
    contract = json.loads(contract_path.read_text())
    pack = contract["packs"]["royal"]
    pack["p98Artwork"] = {
        "status": lock["status"],
        "reviewSource": lock["reviewSource"],
        "files": manifest,
        "crests": {key: URL + name + ".webp" for key, name in CRESTS.items()},
    }
    require(not PUBLIC.exists() or {p.name for p in PUBLIC.iterdir()} <= set(images), "Unexpected existing file")
    PUBLIC.mkdir(parents=True, exist_ok=True)
    for name, data in images.items():
        (PUBLIC / name).write_bytes(data)
    contract_path.write_text(json.dumps(contract, indent=2) + "\n")
    print(f"P98_ROYAL_HASH_LOCK: PASS ({len(images)}/21, {total} bytes)")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", type=Path, nargs="?", default=STAGE)
    import_review(parser.parse_args().source)
