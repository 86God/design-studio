"""Gesture and continuity checks on the bundled samples, with an empty profile."""

from pathlib import Path
import tempfile, subprocess, os
from playwright.sync_api import sync_playwright, expect

home = Path(__file__).resolve().parents[1]
profile = tempfile.mkdtemp(prefix="studio-motion-")
server = subprocess.Popen(
    ["node", "scripts/studio.mjs", "--port", "0"],
    cwd=home,
    env={**os.environ, "UI_DESIGN_STUDIO_HOME": profile},
    stdout=subprocess.PIPE,
    text=True,
)
try:
    base = server.stdout.readline().split()[-1].removesuffix("/showcase/")
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel=os.getenv("STUDIO_BROWSER") or None)
        p = browser.new_page(viewport={"width": 1320, "height": 940}, has_touch=True)
        p.set_default_timeout(3100)
        errors = []
        p.on("pageerror", lambda e: errors.append(str(e)))
        p.on(
            "console",
            lambda m: errors.append(m.text[:250]) if m.type == "error" else None,
        )
        f = p.locator
        wait = p.wait_for_timeout

        def point(sel):
            r = f(sel).bounding_box()
            return (r["x"] + r["width"] / 2, r["y"] + r["height"] / 2)

        def drag(sel, x=0, y=0, back=False, hold=0):
            a, b = point(sel)
            p.mouse.move(a, b)
            p.mouse.down()
            wait(hold)
            p.mouse.move(a + x, b + y, steps=13)
            if back:
                p.mouse.move(a, b, steps=10)
            p.mouse.up()

        def scene(i):
            p.goto(base + "/showcase/?case=" + str(i))
            f("#after .field").wait_for()
            wait(120)

        scene(3)
        drag(".east .shot", -186, -11, True)
        wait(370)
        expect(f("#after .pager")).to_have_text("1 – 2 / 4")
        drag(".east .shot", -176, -16)
        wait(650)
        expect(f("#after .pager")).to_have_text("3 – 4 / 4")
        drag(".east .shot", -12, -124)
        wait(550)
        expect(f("#after .pager")).to_have_text("4 / 4")
        assert abs(point(".east")[0] - point(".book-space")[0]) < 2
        f(".east .shot").click()
        expect(f(".zoom .t7")).to_be_visible()
        wait(120)
        p.keyboard.press("Escape")
        expect(f(".zoom")).to_have_count(0)
        f("#after .spread").click()
        wait(570)
        expect(f("#after .pager")).to_have_text("3 – 4 / 4")
        scene(4)
        start = point(".lens")
        drag(".lens", 68, -52)
        assert point(".lens")[0] > start[0] + 60
        drag("#after .look0", 201, 0)
        expect(f("#after .look2")).to_have_attribute("aria-pressed", "true")
        f("#after .scheme2").click()
        wait(80)
        assert f(".theme-old").count() == 1
        f(".portrait:not(.theme-old) .scheme1").click()
        expect(f(".theme-old")).to_have_count(0)
        assert not f(".night").count()
        scene(5)
        drag(".m0 .food-photo", -119, 9, True)
        wait(430)
        expect(f(".m0 .edit-meal b")).to_have_text("牛油果吐司")
        drag(".m0 .food-photo", -101, 6)
        wait(460)
        expect(f(".m0 .edit-meal b")).to_have_text("莓果酸奶")
        f(".m0 .food-photo").click()
        expect(f(".zoom .t3")).to_be_visible()
        wait(480)
        f(".zoom").click()
        expect(f(".zoom")).to_have_count(0)
        for action in (".discard", ".confirm"):
            f(".m0 .edit-meal").click()
            wait(610)
            f(".more").click()
            f(action).click()
            wait(610)
            expect(f(".m0 .edit-meal strong")).to_contain_text(
                "210" if action == ".discard" else "315"
            )
        scene(6)
        drag(".add", 44, -115, hold=520)
        expect(f("#before .total")).to_have_text("48 / 60 分钟")
        wait(820)
        expect(f(".reading")).to_have_attribute("aria-label", "48分钟")
        drag(".hold", hold=350)
        assert f("#after .undo").count() == 0
        drag(".hold", hold=1050)
        expect(f("#before .total")).to_have_text("38 / 60 分钟")
        f("#after .undo").click()
        expect(f("#before .total")).to_have_text("48 / 60 分钟")
        f(".hold").press("Enter")
        f(".no").press("Enter")
        p.emulate_media(reduced_motion="reduce")
        for w in (360, 390, 768, 1366):
            p.set_viewport_size({"width": w, "height": 890})
            for i in (3, 4, 5, 6):
                scene(i)
                assert p.evaluate("document.documentElement.scrollWidth<=innerWidth"), (
                    w,
                    i,
                )
                assert f(".baseline").evaluate("e=>e.scrollHeight<=e.clientHeight+1"), (
                    w,
                    i,
                    "overflow",
                )
                if i == 3:
                    f("#after .forward").click()
                    expect(f("#after .pager")).to_have_text("3 – 4 / 4")
                elif i == 4:
                    f("#after .scheme2").click()
                    assert not f(".theme-old").count()
                elif i == 5:
                    f(".m0 .edit-meal").press("Enter")
                    f(".discard").press("Enter")
                else:
                    f(".add").press("Enter")
                    f(".p1").press("Enter")
                    expect(f(".reading")).to_have_attribute("aria-label", "53分钟")
        p.goto((home / "index.html").as_uri())
        expect(f(".east .shot")).to_be_visible()
        p.goto(base + "/motion/?pattern=paper-turn")
        expect(f(".book")).to_be_visible()
        p.emulate_media(reduced_motion="no-preference")
        p.set_viewport_size({"width": 390, "height": 844})
        labs = p.evaluate("StudioScenes.labs.map(entry=>entry[0])")
        assert len(labs) == 11
        for pattern in labs:
            p.goto(base + "/motion/?pattern=" + pattern)
            replay = f(".demo-replay")
            replay.wait_for()
            assert p.evaluate(
                "document.documentElement.scrollWidth<=innerWidth"
            ), pattern
            replay.click()
            expect(replay).to_have_attribute("data-playing", "true")
            if pattern == "hold-undo":
                wait(1100)
                expect(f(".playground .undo")).to_be_visible()
            expect(replay).to_have_text("▶ 演示动作", timeout=4100)
            if pattern == "hold-undo":
                expect(f(".playground .reading")).to_have_attribute(
                    "aria-label", "38分钟"
                )
            if pattern == "flip-editor":
                expect(f(".m0 .edit-meal strong")).to_contain_text("578")
        for i in (3, 4, 5, 6):
            scene(i)
            f("#run").click()
            expect(f("#run")).to_have_text("▶ 演示一遍", timeout=6200)
            if i == 6:
                expect(f(".reading")).to_have_attribute("aria-label", "53分钟")
        scene(6)
        f("#run").click()
        wait(2400)
        f(".add").click()
        wait(1100)
        expect(f(".reading")).to_have_attribute("aria-label", "53分钟")
        expect(f("#after .undo")).to_have_count(0)
        p.emulate_media(reduced_motion="no-preference")
        p.set_viewport_size({"width": 390, "height": 844})
        cdp = p.context.new_cdp_session(p)

        def swipe(selector, dx, dy, hold=100, cancel=False):
            f(selector).scroll_into_view_if_needed()
            x, y = point(selector)

            def emit(event, ratio):
                points = (
                    [{"x": x + ratio * dx, "y": y + ratio * dy}]
                    if event in ("touchStart", "touchMove")
                    else []
                )
                cdp.send(
                    "Input.dispatchTouchEvent", {"type": event, "touchPoints": points}
                )

            emit("touchStart", 0)
            wait(hold)
            for j in range(1, 13):
                emit("touchMove", j / 12)
            emit("touchCancel" if cancel else "touchEnd", 1)

        scene(3)
        swipe(".east .shot", -134, -10, cancel=True)
        wait(400)
        expect(f("#after .pager")).to_have_text("1 – 2 / 4")
        swipe(".east .shot", -134, -10)
        wait(710)
        swipe(".east .shot", 5, -120)
        wait(590)
        expect(f("#after .pager")).to_have_text("4 / 4")
        scene(4)
        swipe("#after .look0", 159, 3)
        expect(f("#after .look2")).to_have_attribute("aria-pressed", "true")
        scene(5)
        swipe(".m0 .food-photo", -125, 6)
        expect(f(".m0 .edit-meal b")).to_have_text("莓果酸奶")
        scene(6)
        swipe(".add", 44, -115, hold=590)
        expect(f("#before .total")).to_have_text("48 / 60 分钟")
        cdp.detach()
        assert not errors, errors
        print(
            "PASS advanced gallery, lighting, meals, training, keyboard, reduced motion, resize, offline entry, replays and emulated touch"
        )
        browser.close()
finally:
    server.terminate()
    server.wait(timeout=5)
