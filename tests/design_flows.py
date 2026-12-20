"""End-to-end checks for private source review, mixing and multi-screen handoff."""

import json, os, re, subprocess, tempfile
from contextlib import contextmanager
from pathlib import Path
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright, expect

root = Path(__file__).resolve().parents[1]
design = root / "skills" / "ui-design-studio"
script = design / "scripts" / "draft.mjs"
photo = design / "studio" / "originals" / "journal.jpg"


@contextmanager
def serve(env, *args):
    server = subprocess.Popen(
        ["node", *args], cwd=root, env=env, stdout=subprocess.PIPE, text=True
    )
    try:
        url = server.stdout.readline().strip().split()[-1]
        yield url.removesuffix("/showcase/").removesuffix("/studio/"), server
    finally:
        if server.poll() is None:
            server.terminate()
            server.wait(timeout=6)


with tempfile.TemporaryDirectory(
    prefix="studio-projects-"
) as tmp, sync_playwright() as pw:
    folder = Path(tmp)
    profile = folder / "profile"
    target = folder / "demo"
    target.mkdir()
    file = target / "Page.tsx"
    file.write_text(
        '<h1>城市回访</h1><input placeholder="主题"><textarea placeholder="说明"></textarea><button>提交意见</button><script>let confidentialFixture=1234</script>',
        encoding="utf-8",
    )
    env = {**os.environ, "UI_DESIGN_STUDIO_HOME": str(profile)}
    b = pw.chromium.launch(channel=os.environ.get("STUDIO_BROWSER") or None)
    errors = []
    p = b.new_page(
        viewport={"width": 1440, "height": 935},
        permissions=["clipboard-read", "clipboard-write"],
    )
    p.set_default_timeout(5500)
    f = p.locator
    p.on("pageerror", lambda e: errors.append(str(e)))
    p.on(
        "response",
        lambda r: errors.append((r.status, r.url)) if r.status >= 400 else None,
    )
    p.on(
        "request",
        lambda req: (
            errors.append(req.url)
            if urlsplit(req.url).hostname not in (None, "127.0.0.1")
            else None
        ),
    )

    def click(sel):
        f(sel).first.click()

    def part(k, v):
        click(f'[data-part="{k}"]')
        click(f'[data-option="{v}"]')

    def mode(k):
        click(f'[data-view="{k}"]')

    def sheet(i):
        return p.frame_locator("#overview iframe").nth(i)

    def check_layout():
        assert p.evaluate("document.documentElement.scrollWidth<=innerWidth")
        assert p.evaluate(
            "Array.from(document.querySelectorAll('.desk>*,#preview,.project-bar')).every(x=>x.clientWidth===0||x.scrollWidth <= x.clientWidth+1)"
        )

    with serve(env, "scripts/studio.mjs", "--port", "0") as (host, process):
        base = host + "/studio/"
        p.goto(base + "?example=travel&view=directions")
        expect(f(".first-frame img")).to_be_visible()
        expect(sheet(0).locator(".book")).to_be_visible()
        expect(sheet(1).locator(".strip")).to_be_visible()
        expect(sheet(2).locator(".grid")).to_be_visible()
        click('.sheet-wrap:has([data-sheet="1"]) [data-mix="menu"]')
        click('.sheet-wrap:has([data-sheet="2"]) [data-mix="layout"]')
        expect(sheet(0).locator(".grid")).to_be_visible()
        click("#undo")
        expect(sheet(0).locator(".book")).to_be_visible()
        click('[data-sheet="0"]')
        click(".trigger")
        expect(f(".sheet .options")).to_be_visible()
        p.keyboard.press("Escape")
        expect(f(".sheet")).to_have_count(0)
        click("#preview .forward")
        expect(f("#preview .pager")).to_have_text("3 – 4 / 4")
        click('[data-page="detail"]')
        part("layout", "postcard")
        click(".postcard-flip")
        expect(f(".postcard-flip")).to_have_attribute("aria-pressed", "true")
        click('[data-page="preferences"]')
        click(".pref-toggle")
        expect(f(".pref-toggle").first).to_have_attribute("aria-checked", "false")
        part("input", "check")
        click('[data-page="album"]')
        expect(f("#preview .pager")).to_have_text("3 – 4 / 4")
        mode("overview")
        expect(f(".sheet-card")).to_have_count(3)
        click('[data-palette="clay"]')
        click('[data-token="density-compact"]')
        click('[data-token="radius-square"]')
        click('[data-token="type-sans"]')
        for i in range(3):
            preview = sheet(i).locator("#preview")
            expect(preview).to_have_attribute("data-type", "sans")
            expect(preview).to_have_attribute("data-density", "compact")
            expect(preview).to_have_attribute("data-radius", "square")
            expect(preview).to_have_attribute("style", re.compile("#8d402d"))
        expect(sheet(2).locator(".pref-check").first).to_have_attribute(
            "aria-checked", "false"
        )
        click('[data-sheet="preferences"]')
        expect(f(".pref-check").first).to_have_attribute("aria-checked", "false")
        click("#save")
        click("#done")
        expect(f("#selectedPages>div")).to_have_count(3)
        expect(f("#spec")).to_contain_text("底部面板")
        expect(f("#spec")).to_contain_text("旅行明信片")
        with p.expect_download() as event:
            click("#export")
        path = folder / "saved.json"
        event.value.save_as(path)
        proposal = json.loads(path.read_text(encoding="utf-8"))
        assert len(proposal["pages"]) == 3 and proposal["shared"]["radius"] == "square"
        assert "data:image" not in path.read_text(encoding="utf-8")
        click("#deliver")
        expect(f("#result")).to_contain_text("已保存定稿")
        receipt = f("#result").inner_text().split()[-1]
        p.goto(base + "?id=" + receipt)
        expect(f(".pref-check").first).to_be_visible()
        click("#managePage")
        click("[data-edit=clone]")
        expect(f("#pages button")).to_have_count(4)
        click("#managePage")
        click("[data-edit=left]")
        expect(f("#pages button").nth(2)).to_contain_text("副本")
        click("#managePage")
        click("[data-edit=drop]")
        expect(f("#pages button")).to_have_count(3)
        click("#addPage")
        f("#pageName").fill("新的预约页")
        f("#pageGoal").fill("按日期选择场次，完成预约。")
        click("#editSubmit")
        expect(f(".tickets")).to_be_visible()
        f("#jsonFile").set_input_files(path)
        expect(f("#pages button")).to_have_count(3)
        expect(sheet(1).locator(".postcard-flip")).to_be_visible()
        for width in (320, 375, 390, 768, 970, 1024, 1280, 1440):
            p.set_viewport_size(dict(width=width, height=850))
            for view in ("overview", "directions", "compare", "single"):
                mode(view)
                check_layout()
        print(
            "PASS original and three directions, mixing, undo, page state, shared theme, editing, export/import and widths",
            flush=True,
        )
        p.goto(base + "?example=booking")
        click('[data-session="sat-1430"]')
        f(".sample-form input").fill("Test reader")
        click(".sample-primary")
        p.get_by_text("模拟失败", exact=True).click()
        click('[data-direction="1"]')
        expect(f(".sample-primary")).to_have_text("重试预约")
        expect(f(".sample-form input")).to_have_value("Test reader")
        expect(f('[data-session="sat-1430"]')).to_have_attribute("aria-pressed", "true")
        click('[data-palette="paper"]')
        click(".sample-primary")
        p.get_by_text("模拟成功", exact=True).click()
        expect(f(".sample-response")).to_contain_text("14:30")
        click(".sample-response button")
        expect(f(".sample-form input")).to_have_value("Test reader")
        click("#done")
        click("#deliver")
        expect(f("#result")).to_contain_text("已保存定稿")
        rid = f("#result").inner_text().split()[-1]
        assert "Test reader" not in (profile / "drafts" / f"{rid}.json").read_text(
            encoding="utf-8"
        )
        p.goto(base)
        click("[data-mode=redesign]")
        f("#shotFile").set_input_files(photo)
        expect(f("#original img")).to_be_visible()
        f("#sourceFile").set_input_files(file)
        expect(f("#original")).to_contain_text("城市回访")
        click(".generate")
        expect(f(".fields")).to_be_visible()
        f(".draft-fields input").first.fill("保留这个示例值")
        click('[data-direction="1"]')
        expect(f(".wizard input")).to_have_value("保留这个示例值")
        click(".sample-primary")
        click(".step-back")
        expect(f(".wizard input")).to_have_value("保留这个示例值")
        click("#done")
        expect(f("#spec")).to_contain_text("城市回访")
        click("#close")
        print(
            "PASS local screenshot upload, source inspection, running forms, failure and retry, no demo inputs in saved JSON",
            flush=True,
        )
        p.goto(base + "?brief=批量粘贴链接导入内容")
        batch = f(".link-editor textarea")
        first = "https://example.org/first"
        second = "https://example.org/second"
        batch.fill(first)
        part("layout", "composer")
        expect(batch).to_have_value("")
        batch.fill(second)
        part("layout", "queue")
        expect(batch).to_have_value(first)
        part("layout", "composer")
        expect(batch).to_have_value(second)
        click(".link-add")
        part("layout", "inbox")
        expect(batch).to_have_value(first + "\n" + second)
        click(".sample-primary")
        p.get_by_text("模拟失败", exact=True).click()
        part("layout", "queue")
        expect(f(".link-line b")).to_have_text(["已完成", "待重试"])
        click(".sample-primary")
        expect(f(".link-line b")).to_have_text(["已完成", "重试中"])
        p.get_by_text("模拟成功", exact=True).click()
        expect(f(".link-line b")).to_have_text(["已完成", "已完成"])
        click("#done")
        expect(f("#spec")).not_to_contain_text(first)
        click("#close")
        print(
            "PASS queued links, unfinished composer text and single-item retry across variants",
            flush=True,
        )
        p.goto(base)
        f("#brief").fill(
            "做一个旅行相册首页、照片详情页和偏好设置，统一用米纸、大圆角和黑体"
        )
        click(".generate")
        expect(f("#overview .sheet-card")).to_have_count(3)
        for i in range(3):
            panel = sheet(i).locator("#preview")
            expect(panel).to_have_attribute("data-type", "sans")
            expect(panel).to_have_attribute("data-radius", "round")
            expect(panel).to_have_attribute("style", re.compile("#f3eddb"))
        click('[data-sheet="album"]')
        click('[data-direction="1"]')
        f("#brief").fill("相册支持单手操作，改用暮紫配色")
        click(".generate")
        expect(f('[data-direction="1"]')).to_have_attribute("aria-pressed", "true")
        expect(f(".strip")).to_be_visible()
        expect(f('[data-palette="violet"]')).to_have_attribute("aria-pressed", "true")
        click("#copy")
        copied = p.evaluate("navigator.clipboard.readText()")
        assert "胶片横滑" in copied and "照片详情" not in copied and "暮紫" in copied
        print(
            "PASS sentence to three themed screens, authored directions after brief change and single-page clipboard",
            flush=True,
        )
        p.goto(base + "?brief=海风相册支持单手操作")
        click("[data-part=menu]")
        expect(f("#choices button").first).to_have_attribute("data-option", "sheet")
        click("#recommend")
        expect(f("#matches .idea").first).to_be_visible()
        p.evaluate(
            """async()=>{const r=await fetch('/api/references',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({title:'海风相册单手操作的底部筛选面板',url:'https://example.org/entry',component:'选择'})});if(!r.ok)throw Error('fixture')}"""
        )
        click("#refresh")
        expect(f("#matches")).to_contain_text("海风相册单手操作")
        f(".idea").filter(has_text="海风相册单手操作").locator("[data-pin]").click()
        click("#useSet")
        expect(f("#directions button[data-direction]")).to_have_count(3)
        click("#done")
        expect(f("#spec")).to_contain_text("海风相册单手操作的底部筛选面板")
        click("#close")
        print(
            "PASS live library refresh, cause, selection and new combination",
            flush=True,
        )
        touch = b.new_page(
            viewport={"width": 375, "height": 817},
            has_touch=True,
            is_mobile=True,
            reduced_motion="reduce",
        )
        touch.set_default_timeout(5300)
        touch.on("pageerror", lambda e: errors.append(str(e)))
        touch.on(
            "response",
            lambda r: errors.append((r.status, r.url)) if r.status >= 400 else None,
        )
        touch.goto(base + "?example=travel&view=directions")
        tf = touch.locator
        tf('.sheet-wrap:has([data-sheet="1"]) [data-mix="menu"]').tap()
        tf('[data-sheet="0"]').tap()
        tf("#preview .trigger").tap()
        tf("#preview .sheet button").nth(2).tap()
        expect(tf("#preview .trigger")).to_contain_text("樱花季")
        tf("#preview .forward").tap()
        expect(tf("#preview .pager")).to_have_text("3 – 4 / 4")
        tf('[data-page="preferences"]').tap()
        tf(".pref-toggle").first.tap()
        tf('[data-page="album"]').tap()
        expect(tf("#preview .pager")).to_have_text("3 – 4 / 4")
        expect(tf("#preview .trigger")).to_contain_text("樱花季")
        assert touch.evaluate("document.documentElement.scrollWidth<=innerWidth")
        touch.close()
        print(
            "PASS narrow emulated touch taps with reduced motion and cross-page return",
            flush=True,
        )
    with serve(
        env,
        script,
        "--project",
        design,
        "--source",
        "preview/app.mjs",
        "--before",
        design / "studio" / "originals" / "booking.jpg",
        "--spec",
        design / "examples" / "drafts" / "booking.json",
    ) as (host, process):
        p.goto(host + "/studio/?view=directions")
        expect(f(".first-frame img")).to_be_visible()
        expect(f(".sheet-card")).to_have_count(3)
        for i, name in enumerate(["tickets", "agenda", "spotlight"]):
            expect(sheet(i).locator("." + name)).to_be_visible()
        click('[data-sheet="0"]')
        mode("compare")
        expect(f("#original")).to_contain_text("preview/app.mjs")
        expect(f("#preview")).to_contain_text("周末体验")
        expect(f('[data-session="sat-1430"]')).to_be_visible()
        print(
            "PASS documented booking command, source, original and three runnable approaches",
            flush=True,
        )
    with serve(
        env,
        script,
        "--brief",
        "帮我做导入页、列表页和设置页，使用墨蓝色、大圆角、黑体",
        "--wait",
    ) as (host, process):
        p.goto(host + "/studio/")
        expect(f("#overview .sheet-card")).to_have_count(3)
        for i, name in enumerate(["inbox", "records", "groups"]):
            expect(sheet(i).locator("." + name)).to_be_visible()
        click("#done")
        click("#deliver")
        expect(f("#result")).to_contain_text("已交给当前")
        output, _ = process.communicate(timeout=8)
        selection = json.loads(output.split("DESIGN_SELECTED ")[1])["proposal"]
        assert len(selection["pages"]) == 3
        assert (
            selection["shared"]["type"] == "sans"
            and selection["shared"]["radius"] == "round"
            and selection["shared"]["palette"] == "ink"
        )
        print(
            "PASS single-sentence CLI to multi-page output in the waiting process",
            flush=True,
        )
    spec = folder / "pages.json"
    spec.write_text(
        json.dumps(
            {
                "pages": [
                    {"brief": "重构现有意见表单", "source": file.name},
                    {
                        "name": "偏好",
                        "layout": "groups",
                        "brief": "设置偏好",
                        "reference": "motion:continuous-tabs",
                    },
                ]
            }
        )
    )
    with serve(
        env, script, "--project", target, "--spec", spec, "--before", photo, "--wait"
    ) as (host, process):
        p.goto(host + "/studio/")
        expect(f("#original img")).to_be_visible()
        expect(f("#original")).to_contain_text("Page.tsx")
        click('[data-direction="1"]')
        click("#pages button:nth-child(2)")
        part("input", "check")
        click('[data-palette="violet"]')
        click("#done")
        click("#deliver")
        expect(f("#result")).to_contain_text("已交给当前")
        output, _ = process.communicate(timeout=8)
        doc = json.loads(output.split("DESIGN_SELECTED ")[1])
        assert Path(doc["project"]).resolve() == target.resolve()
        assert (
            len(doc["proposal"]["pages"]) == 2
            and doc["proposal"]["shared"]["palette"] == "violet"
        )
        first, second = doc["proposal"]["pages"]
        assert second["reference"]["id"] == "motion:continuous-tabs"
        assert first["reference"] is None
        assert (
            first["direction"] == "逐项填写"
            and first["original"]["source"]["file"] == "Page.tsx"
        )
        assert second["choices"]["parts"][-1]["id"] == "check"
        assert "confidentialFixture" not in output and "base64," not in output
        again = json.loads(
            subprocess.check_output(
                ["node", script, "--read", doc["id"]], cwd=root, env=env
            )
        )
        assert again == doc
        print(
            "PASS real waiting process receives one two-page decision with source evidence and readable receipt",
            flush=True,
        )
    assert not errors, errors[:5]
    b.close()
