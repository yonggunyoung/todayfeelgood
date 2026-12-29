"""Package only the four local HTML releases and their guides. No credentials or web deployment."""
import argparse
import hashlib
import re
from pathlib import Path
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED

APPS = {
    "fridge": ("Naengbiseo-Offline.html", "사용안내.txt"),
    "geulkkumi": ("geulkkumi-offline.html", "README.txt"),
    "gwangclick": ("gwangclick-offline.html", "README.txt"),
    "mood": ("mood-offline.html", "README.txt"),
}


def package(root):
    output = root / "downloads"
    output.mkdir(exist_ok=True)
    sums = []
    for app, files in APPS.items():
        artifact = output / f"ddukkit-{app}-offline.zip"
        with ZipFile(artifact, "w") as archive:
            for name in files:
                data = (root / app / name).read_bytes()
                text = data.decode("utf-8-sig")
                if not text.strip() or re.search(
                    r"-----BEGIN [\w ]*PRIVATE KEY|AIza[\w-]{35}|gh[pousr]_\w{25}|"
                    r"file:/{2,3}[a-z]:|[a-z]:[\\/]Users[\\/]|<script[^>]*\bsrc\s*=|<iframe|"
                    r"(?:https?:)?//(?:www\.)?(?:firebaseio|gstatic|googleapis|ytimg)\.", text, re.I
                ):
                    raise ValueError(f"Review standalone content of {name}")
                if name.endswith(".html") and "content-security-policy" not in text.lower():
                    raise ValueError(f"Missing standalone CSP in {name}")
                archive.writestr(ZipInfo(name), data, ZIP_DEFLATED, compresslevel=9)
        with ZipFile(artifact) as check:
            if check.testzip() or tuple(check.namelist()) != files:
                raise ValueError(artifact)
        sums.append(f"{hashlib.sha256(artifact.read_bytes()).hexdigest()}  {artifact.name}")
    (output / "SHA256SUMS.txt").write_bytes(("\n".join(sums) + "\n").encode("ascii"))
    print("\n".join(sums))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("root", type=Path)
    package(parser.parse_args().root)
