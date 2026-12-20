"""Acceptance in an isolated profile. No model, network, or real project required."""

import json, os, subprocess, tempfile
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

root = Path(__file__).resolve().parents[1]
profile = tempfile.mkdtemp(prefix="studio-isolated-")
env = {**os.environ, "UI_DESIGN_STUDIO_HOME": profile}


def start(*args):
    return subprocess.Popen(
        ["node", *args], cwd=root, env=env, stdout=subprocess.PIPE, text=True
    )


with sync_playwright() as pw:
    b = pw.chromium.launch(channel=os.getenv("STUDIO_BROWSER") or None)
    p = b.new_page(
        viewport={"width": 1380, "height": 940},
        permissions=["clipboard-read", "clipboard-write"],
    )
    p.set_default_timeout(4700)
    errors = []
    p.on("pageerror", lambda e: errors.append(str(e)))
    p.on("response", lambda r: errors.append(r.url) if r.status >= 400 else None)
    p.on(
        "request",
        lambda r: (
            errors.append(r.url)
            if r.url.startswith("http") and not r.url.startswith("http://127.0.0.1:")
            else None
        ),
    )
    f = p.locator

    def click(sel):
        f(sel).first.click()

    def part(k, v):
        click(f'[data-part="{k}"]')
        click(f'[data-option="{v}"]')

    server = start("scripts/studio.mjs", "--port", "0")
    try:
        base = server.stdout.readline().split()[-1].removesuffix("/showcase/")
        for width in (360, 390, 768, 1024, 1366):
            p.set_viewport_size({"width": width, "height": 880})
            for url, sel in [
                ("/studio/", ".book"),
                ("/?kind=letter", ".artwork"),
                ("/?kind=logo", ".artwork"),
                ("/?kind=motion", ".thumb img"),
                ("/?kind=video", ".thumb img"),
                ("/?kind=method", ".artwork"),
            ]:
                p.goto(base + url)
                f(sel).first.wait_for()
                assert p.evaluate(
                    "document.documentElement.scrollWidth <= innerWidth"
                ), (url, width)
        p.goto(base + "/?kind=logo")
        click(".card-open")
        click(".art-bar button:last-child")
        assert f(".artwork.large svg").bounding_box()["width"] == 32
        p.goto(base + "/?kind=letter")
        click(".card-open")
        f(".art-bar input").fill("日落")
        expect(f(".artwork.large strong")).to_have_text("日落")
        p.goto(base + "/?kind=method")
        click(".card-open")
        expect(f(".readable h3").first).to_be_visible()
        p.goto(base + "/?kind=video")
        click(".card-open")
        f("video").first.evaluate("v=>v.play()")
        p.wait_for_function('document.querySelector("video").currentTime>0')
        p.goto(base + "/")
        f("#search").fill("翻页")
        click('[aria-label="查看 书页翻动"]')
        click('#case-dialog a[href^="/studio/"]')
        expect(f(".book")).to_be_visible()
        click(".trigger")
        click(".options button:nth-child(2)")
        expect(f(".west b")).to_have_text("沿海公路")
        click(".west .shot")
        expect(f(".zoom .t1")).to_be_visible()
        p.keyboard.press("Escape")
        for name in ("sheet", "segments", "native", "popover"):
            part("menu", name)
            if name == "sheet":
                click(".trigger")
                click(".sheet button:last-child")
                expect(f(".west b")).to_have_text("风的形状")
        for name in ("stack", "strip", "grid", "list", "book"):
            part("layout", name)
            expect(f("." + name)).to_be_visible()
        part("menu", "sheet")
        part("heading", "plain")
        part("action", "hold")
        click('[data-palette="clay"]')
        click("#undo")
        expect(f("[data-palette=pine]")).to_have_attribute("aria-pressed", "true")
        click("#redo")
        click("#save")
        click("#done")
        expect(f("#spec")).to_contain_text("底部面板")
        expect(f("#spec")).to_contain_text("陶土")
        click("#deliver")
        expect(f("#result")).to_contain_text("已保存定稿")
        rid = f("#result").inner_text().split()[-1]
        msg = p.evaluate("navigator.clipboard.readText()")
        assert rid in msg
        p.goto(base + "/studio/?id=" + rid)
        expect(f("#hex")).to_have_text("#8D402D")
        click("#saves summary")
        click("#saved button")
        f("#brief").fill("重构我的餐食日记")
        click(".generate")
        expect(f(".deck")).to_be_visible()
        p.goto(base + "/motion/?pattern=paper-turn")
        click("#trial-links button")
        assert p.evaluate("navigator.clipboard.readText()") == "书页翻动"
        click("#trial-links a")
        expect(f(".book")).to_be_visible()
        print("PASS gallery, copy, assembly, saved choices, mobile layouts", flush=True)
    finally:
        server.terminate()
        server.wait(timeout=5)
    for spec in ("events", "custom"):
        script = "skills/ui-design-studio/scripts/draft.mjs"
        session = start(
            script,
            "--spec",
            f"skills/ui-design-studio/examples/drafts/{spec}.json",
            "--wait",
        )
        try:
            p.goto(session.stdout.readline().strip())
            f("iframe").first.wait_for()
            part("block0", "1")
            if spec == "custom":
                expect(f("#content")).to_be_hidden()
                expect(
                    p.frame_locator("iframe").first.locator("progress")
                ).to_be_visible()
                part("block2", "1")
            else:
                click("#custom iframe")
            click("#done")
            click("#deliver")
            expect(f("#result")).to_contain_text("已交给当前")
            out, _ = session.communicate(timeout=8)
            doc = json.loads(out.split("DESIGN_SELECTED ")[1])
            assert doc["proposal"]["state"]["block0"] == "1"
            again = json.loads(
                subprocess.check_output(
                    ["node", script, "--read", doc["id"]], env=env, cwd=root
                )
            )
            assert again == doc
            print("PASS selected and received", spec, flush=True)
        finally:
            if session.poll() is None:
                session.terminate()
                session.wait()
    assert not errors, errors[:12]
    b.close()
