"""Optional integration checks. Requires Python 3.10+, Playwright and Chromium."""
import os
from pathlib import Path
import subprocess
import tempfile
from playwright.sync_api import sync_playwright, expect

root = Path(__file__).resolve().parents[1]
profile = tempfile.mkdtemp(prefix="design-studio-")
server = subprocess.Popen(["node", "scripts/studio.mjs", "--port", "0"],
    cwd=root, env={**os.environ, "UI_DESIGN_STUDIO_HOME": profile},
    stdout=subprocess.PIPE, text=True)
try:
    base = server.stdout.readline().split()[-1].removesuffix("/showcase/")
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel=os.getenv("STUDIO_BROWSER") or None)
        p = browser.new_page()
        p.set_default_timeout(4000)
        errors = []
        p.on("pageerror", lambda err: errors.append(str(err)))
        p.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
        p.on("request", lambda req: errors.append(req.url) if req.url.startswith("http") and not req.url.startswith(base+"/") else None)
        find = p.locator
        def drag(sel, delta, steps=15, cancel=False):
            r = find(sel).bounding_box()
            x, y = r["x"]+r["width"]/2, r["y"]+r["height"]/2
            p.mouse.move(x,y)
            p.mouse.down()
            p.mouse.move(x+delta,y,steps=steps)
            if cancel:
                p.keyboard.press("Escape")
            p.mouse.up()
        for width in (360,390,430,768,1366):
            p.set_viewport_size({"width": width, "height": 890})
            for route in ["/showcase/", "/motion/", "/", "/preview/"]:
                p.goto(base+route)
                if route == "/showcase/":
                    for i in (1,2,3):
                        find(f".switch button:nth-child({i})").click()
                        assert find(".frame").first.evaluate("e=>e.scrollHeight<=e.clientHeight+1"),(width,i)
                if route == "/motion/":
                    find(".snap-knob").wait_for()
                assert p.evaluate("document.documentElement.scrollWidth <= innerWidth"), (width,route)
        p.goto(base+"/showcase/?case=0")
        drag(".art",-240)
        expect(find(".caption h3")).to_have_text("远山初雪")
        drag(".art",260)
        expect(find(".caption h3")).to_have_text("暮色入湖")
        find("#after .star").click()
        expect(find("#before .star")).to_have_text("已收藏")
        find(".switch button").nth(1).click()
        find("#after .play").click()
        expect(find("#before .play")).to_have_text("暂停")
        find("#before .play").click()
        assert find(".vinyl").evaluate("e=>e.getAnimations()[0].playState")=="paused"
        find(".switch button").nth(2).click()
        find("#after .week").click()
        expect(find(".report strong")).to_have_text("22.9")
        find(".chart button").nth(3).click()
        expect(find(".report strong")).to_have_text("41.2")
        find("#show").click()
        expect(find("dialog")).to_be_visible()
        p.keyboard.press("Escape")
        p.emulate_media(reduced_motion="reduce")
        expect(find("#motion")).to_have_attribute("aria-pressed","true")
        find(".switch button").first.click()
        find("#after .next").click()
        assert find(".art").evaluate("e=>e.getAnimations({subtree:true}).length===0")
        p.goto(base+"/preview/")
        find('[data-section="interaction"]').press("Enter")
        find("[data-session]").first.press("Enter")
        find("#contact-name").fill("演示访客")
        find('[data-action="submit"]').press("Enter")
        expect(find('[data-action="simulate-failure"]')).to_be_focused()
        # Explicit focus on retry must survive the frame after a failed request.
        assert p.evaluate("""async () => {
            document.querySelector('[data-action="simulate-failure"]').click()
            const retry=document.querySelector('[data-action="retry"]')
            retry.focus()
            await new Promise(resolve=>requestAnimationFrame(resolve))
            return document.activeElement===retry
        }""")
        p.keyboard.press("Enter")
        for action in ("simulate-failure","retry","simulate-success"):
            find(f'[data-action="{action}"]').press("Enter")
        expect(find("[data-result-focus]")).to_be_focused()
        expect(find(".result-panel")).to_contain_text("演示访客")
        find('[data-action="change-selection"]').click()
        p.emulate_media(reduced_motion="no-preference")
        p.goto(base+"/motion/")
        knob=find(".snap-knob")
        knob.scroll_into_view_if_needed()
        drag(".snap-knob",120,cancel=True)
        expect(knob).to_have_attribute("aria-valuenow","2")
        p.wait_for_timeout(420)
        drag(".snap-knob",125)
        expect(knob).to_have_attribute("aria-valuenow","3")
        knob.press("ArrowLeft")
        expect(knob).to_have_attribute("aria-valuenow","2")
        knob.press("Home")
        expect(knob).to_have_attribute("aria-valuenow","1")
        find('[data-id="interactive-chart"]').click()
        line=find(".chart polyline")
        first=line.get_attribute("points")
        find(".demo-button").click()
        assert line.get_attribute("points") != first
        find('[data-id="undo-timer"]').click()
        find(".demo-button").click()
        expect(find(".demo-status")).to_contain_text("撤销时间已过", timeout=10000)
        p.goto(base+"/")
        find(".card-open").first.click()
        expect(find("#case-dialog")).to_be_visible()
        p.keyboard.press("Escape")
        find(".kind-tabs button").nth(3).click()
        find(".card-open").first.click()
        expect(p.frame_locator(".case-demo").locator(".demo-frame")).to_be_visible()
        assert not errors,errors
        p.goto((root/"index.html").as_uri())
        expect(find(".book")).to_be_visible()
        assert not errors,errors
        browser.close()
        print("PASS offline and integrated browser flows")
finally:
    server.terminate()
    server.wait(timeout=5)
