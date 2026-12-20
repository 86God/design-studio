"""Build one tutorial from the tagged Studio tree. Never walk a working directory."""

import argparse
import hashlib
import io
import json
import os
import re
import subprocess
import tarfile
import tempfile
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
CATALOG = ROOT / "templates" / "catalog.json"


def require(cond, msg):
    if not cond:
        raise ValueError(msg)


def git(*args):
    return subprocess.check_output(["git", *args], cwd=ROOT)


def studio_files(version, tree):
    require(re.fullmatch(r"\d+\.\d+\.\d+", version), "Invalid Studio version")
    require(re.fullmatch(r"[0-9a-f]{40}", tree), "Invalid Studio tree")
    # Build from the exact reviewed release. No ignored files or local configuration.
    tag = "refs/tags/v" + version
    actual = git("rev-parse", "--verify", tag + "^{tree}").decode().strip()
    require(actual == tree, "Unexpected base release, check the tag")
    source = git("archive", "--format=tar", actual)
    entries = {}
    with tarfile.open(fileobj=io.BytesIO(source), mode="r:") as archive:
        for f in archive:
            if f.isdir():
                continue
            name = Path(f.name)
            require(
                f.isfile() and not name.is_absolute() and ".." not in name.parts,
                "Bad git entry",
            )
            require(
                name.parts[0] in ("skills", "tests", "scripts", "templates", "docs")
                or str(name)
                in (".gitignore", "README.md", "index.html", "LICENSE", "package.json"),
                "Unexpected base path " + str(name),
            )
            entries[f.name] = archive.extractfile(f).read()
    require(
        json.loads(entries["package.json"])["version"] == version, "Wrong base version"
    )
    return entries


def make(slug, draft=False):
    require(re.fullmatch(r"[a-z][a-z0-9-]{0,39}", slug), "Invalid template name")
    data = json.loads(CATALOG.read_bytes())
    matches = [row for row in data["templates"] if row["id"] == slug]
    require(len(matches) == 1, "Unknown or duplicate template")
    item = matches[0]
    require(type(item["edition"]) is int and item["edition"] > 0, "Invalid edition")
    version = item["studio"]
    files = studio_files(version, item["studioTree"])
    studio = "design-studio-" + version
    pkg = "design-studio-" + slug
    base = ROOT / "templates" / slug
    require(not base.is_symlink() and not base.parent.is_symlink(), "Invalid source")

    def read(filename):
        path = base / filename
        require(not path.is_symlink() and path.is_file(), "Regular input required")
        return path.read_bytes()

    guide = read("guide.md").decode().replace("](../../", "](" + studio + "/")
    starter = (ROOT / "scripts/kit/start.mjs.txt").read_text(encoding="utf-8")
    starter = starter.replace("@SLUG@", slug).replace("@STUDIO@", version)
    manifest = {
        "name": pkg,
        "version": version,
        "description": item["description"],
        "license": "MIT",
        "private": True,
        "engines": {"node": ">=20.11"},
        "scripts": {
            "start": "node start.mjs",
            "wait": "node start.mjs --wait",
            "install:preview": "node " + studio + "/scripts/install.mjs --dry-run",
        },
    }
    extras = {
        "LICENSE": files["LICENSE"],
        "package.json": (
            json.dumps(manifest, ensure_ascii=False, indent=2) + "\n"
        ).encode(),
        ".gitignore": (f".{slug}-practice/\nnode_modules/\n.DS_Store\n").encode(),
        "README.md": guide.encode(),
        "start.mjs": starter.encode(),
        slug + ".json": read(slug + ".json"),
        "before.jpg": read("before.jpg"),
    }
    require(extras["before.jpg"].startswith(b"\xff\xd8\xff"), "Expected a JPEG")
    for name, body in extras.items():
        if name == "before.jpg":
            continue
        require(
            not re.search(
                rb"/(?:Users|home)/[^/\s]+/|[A-Za-z]:\\Users\\|gh[pousr]_[a-zA-Z0-9]{20}|BEGIN [A-Z ]*PRIVATE KEY",
                body,
            ),
            "Review " + name,
        )
    entries = {studio + "/" + name: content for name, content in files.items()}
    entries.update(extras)
    buf = io.BytesIO()
    with zipfile.ZipFile(buf, "w") as bundle:
        for name, content in sorted(entries.items()):
            info = zipfile.ZipInfo(pkg + "/" + name, date_time=(2026, 12, 20, 12, 0, 0))
            info.external_attr = 0o100644 << 16
            bundle.writestr(
                info, content, compress_type=zipfile.ZIP_DEFLATED, compresslevel=6
            )
    data = buf.getvalue()
    digest = hashlib.sha256(data).hexdigest()
    output = (
        ROOT
        / "dist"
        / (pkg + "-v" + str(item["edition"]) + (".preview" if draft else "") + ".zip")
    )
    if not draft:
        require(
            digest == item["sha256"],
            "Archive differs from the pinned release. Use --preview to inspect.",
        )
    with zipfile.ZipFile(io.BytesIO(data)) as z:
        require(
            z.testzip() is None and len(z.infolist()) == len(entries), "Corrupt ZIP"
        )
    output.parent.mkdir(exist_ok=True)
    for dest, body in (
        (output, data),
        (
            output.with_suffix(".zip.sha256"),
            (digest + "  " + output.name + "\n").encode(),
        ),
    ):
        if dest.exists() and not draft:
            require(dest.read_bytes() == body, "Refusing to overwrite existing release")
            continue
        with tempfile.NamedTemporaryFile(dir=output.parent, delete=False) as tmp:
            tmp.write(body)
        os.replace(tmp.name, dest)
    print(digest, output.name, len(entries), "files")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("slug")
    parser.add_argument("--preview", action="store_true")
    args = parser.parse_args()
    make(args.slug, args.preview)
