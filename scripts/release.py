"""Build a source distribution without git history, workstation state or dependencies."""

from hashlib import sha256
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
import json
import re

root = Path(__file__).resolve().parents[1]
version = json.loads((root / "package.json").read_text(encoding="utf-8"))["version"]
assert re.fullmatch(r"[0-9]+\.[0-9]+\.[0-9]+", version)
prefix = "design-studio-" + version
output = root / "dist"
output.mkdir(exist_ok=True)
archive = output / (prefix + ".zip")
files = [
    root / name
    for name in ["LICENSE", "README.md", "package.json", "index.html", ".gitignore"]
]
for directory in ("skills", "scripts", "tests", "docs"):
    for path in (root / directory).rglob("*"):
        if path.is_symlink():
            raise ValueError(f"Unexpected link: {path}")
        if path.is_dir() or path.name == ".DS_Store" or "__pycache__" in path.parts:
            continue
        files.append(path)
templates = root / "templates"
catalog = json.loads((templates / "catalog.json").read_bytes())
files.extend((templates / "catalog.json", templates / "README.md"))
template_media = set()
for entry in catalog["templates"]:
    slug = entry["id"]
    if not re.fullmatch(r"[a-z][a-z0-9-]{0,39}", slug):
        raise ValueError("Invalid template id")
    folder = templates / slug
    if templates.is_symlink() or folder.is_symlink():
        raise ValueError("Template directory must be local")
    for name in (
        "README.md",
        "guide.md",
        slug + ".json",
        "before.jpg",
        "workbench.jpg",
    ):
        path = folder / name
        if not path.is_file() or path.is_symlink():
            raise ValueError("Invalid template file: " + name)
        files.append(path)
        if path.suffix == ".jpg":
            template_media.add(path.relative_to(root).as_posix())
private = re.compile(
    r"/(?:Users|home)/[a-zA-Z0-9_-]+/|[A-Za-z]:\\Users\\|\bgh[pousr]_[A-Za-z0-9]{20,}|\bsk-[A-Za-z0-9_-]{12,}|BEGIN (?:RSA |EC )?PRIVATE KEY|https?://[^/ ]+/content/[a-f0-9-]{36}"
)
images = {
    "01-editorial.jpg",
    "02-dark.jpg",
    "03-data.jpg",
    "04-journal.jpg",
    "05-portrait.jpg",
    "06-meals.jpg",
    "07-training.jpg",
}
media = {
    "docs/media/" + name
    for name in images
    | {
        "lab.jpg",
        "workbench.jpg",
        "preview.jpg",
        "directions.jpg",
        "overview.jpg",
        "recommendation.jpg",
        "lab.gif",
        "gallery.gif",
        "studio-tour.mp4",
        "advanced.gif",
        "training.gif",
        "interactions.mp4",
    }
}
media.update(template_media)
media.update(
    "skills/ui-motion-studio/assets/motion-lab/scenes/" + name
    for name in ("atlas.jpg", "studies.jpg")
)
media.update("skills/ui-design-studio/specimens/web/" + name for name in images)
media.update("docs/media/workstation." + ext for ext in ("jpg", "gif", "mp4"))
media.update(
    "skills/ui-design-studio/studio/originals/" + s + ".jpg"
    for s in ("journal", "booking")
)
specimens = "skills/ui-design-studio/specimens/"
styles = json.loads((root / specimens / "styles.json").read_text(encoding="utf-8"))
patterns = json.loads(
    (root / "skills/ui-motion-studio/catalog/patterns.json").read_text(encoding="utf-8")
)
assert len({row["file"] for row in styles}) == 92
assert len({row["id"] for row in patterns}) == 23
for row in styles:
    assert re.fullmatch(
        r"huashu/(?:app|web|east|info|ppt|paradigm)/[a-z0-9-]+\.jpg", row["file"]
    )
    media.add(specimens + row["file"])
for row in patterns:
    assert re.fullmatch(r"[a-z0-9-]+", row["id"])
    media.add(specimens + "motion/" + row["id"] + ".jpg")
media.update(specimens + f"films/{i}.mp4" for i in range(4))
media.update(
    "skills/ui-design-studio/studio/mini/" + name + ".jpg"
    for name in (
        "stack",
        "strip",
        "grid",
        "list",
        "cover",
        "spread",
        "postcard",
        "inbox",
        "queue",
        "composer",
        "groups",
        "inline",
        "fold",
        "tickets",
        "agenda",
        "spotlight",
        "fields",
        "wizard",
        "review",
        "records",
        "timeline",
        "tiles",
    )
)
for path in files:
    name = path.relative_to(root).as_posix()
    if (
        path.is_symlink()
        or any(
            x in path.parts
            for x in ("plans", "node_modules", ".git", "workbench-assets")
        )
        or path.name.startswith("workbench-state")
    ):
        raise ValueError(name)
    if name in media:
        continue
    if path.suffix not in {
        ".md",
        ".txt",
        ".html",
        ".json",
        ".yaml",
        ".js",
        ".mjs",
        ".css",
        ".py",
    } and path.name not in {"LICENSE", ".gitignore", "preview"}:
        raise ValueError(name)
    if private.search(path.read_text(encoding="utf-8")):
        raise ValueError("Review private data in " + name)
assert media <= {path.relative_to(root).as_posix() for path in files}
with ZipFile(archive, "w", ZIP_DEFLATED, compresslevel=8) as bundle:
    for path in sorted(files):
        bundle.write(path, prefix + "/" + path.relative_to(root).as_posix())
with ZipFile(archive) as bundle:
    assert bundle.testzip() is None
    for path in files:
        assert (
            bundle.read(prefix + "/" + path.relative_to(root).as_posix())
            == path.read_bytes()
        )
checksum = sha256(archive.read_bytes()).hexdigest()
archive.with_suffix(".zip.sha256").write_text(checksum + "  " + archive.name + "\n")
print(archive.name, len(files), "files", checksum)
