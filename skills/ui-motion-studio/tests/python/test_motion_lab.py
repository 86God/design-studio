import socket
import subprocess
import time
import unittest
import os
from pathlib import Path

from playwright.sync_api import expect, sync_playwright


ROOT = Path(__file__).resolve().parents[2]
EVIDENCE = Path(os.environ.get("UI_MOTION_STUDIO_HOME", Path.home() / ".codex" / "motion-studio-public")) / "evidence" / "browser"


class MotionLabTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        with socket.socket() as sock:
            sock.bind(("127.0.0.1", 0))
            cls.port = sock.getsockname()[1]
        cls.server = subprocess.Popen(
            ["node", str(ROOT / "scripts" / "preview.mjs"), "--port", str(cls.port)],
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE,
            text=True,
        )
        cls.playwright = sync_playwright().start()
        chrome = Path("/Applications/Google Chrome.app/Contents/MacOS/Google Chrome")
        cls.browser = cls.playwright.chromium.launch(executable_path=str(chrome) if chrome.exists() else None)
        for _ in range(50):
            try:
                import urllib.request
                urllib.request.urlopen(f"http://127.0.0.1:{cls.port}/", timeout=0.2)
                break
            except Exception:
                time.sleep(0.1)
        else:
            raise RuntimeError("Motion Lab server did not start")

    @classmethod
    def tearDownClass(cls):
        cls.browser.close()
        cls.playwright.stop()
        cls.server.terminate()
        cls.server.wait(timeout=5)

    def open_page(self, width):
        page = self.browser.new_page(viewport={"width": width, "height": 900})
        errors = []
        page.on("console", lambda msg: errors.append(msg.text) if msg.type == "error" else None)
        page.goto(f"http://127.0.0.1:{self.port}/")
        page.wait_for_selector('[data-testid="pattern-item"]')
        return page, errors

    def test_catalog_filter_and_reduced_motion(self):
        page, errors = self.open_page(1440)
        self.assertEqual(page.locator('[data-testid="pattern-item"]').count(), 23)
        page.get_by_label("搜索动效").fill("智能体")
        self.assertEqual(page.locator('[data-testid="pattern-item"]').count(), 1)
        page.get_by_label("动效偏好").select_option("reduced")
        self.assertEqual(page.locator("html").get_attribute("data-motion"), "reduced")
        self.assertFalse(errors)
        page.close()

    def test_every_control_has_an_accessible_name_and_keyboard_path(self):
        page, errors = self.open_page(768)
        unnamed = page.locator("button, input, select, textarea").evaluate_all(
            "els => els.filter(el => !el.getAttribute('aria-label') && !el.innerText.trim() && !document.querySelector(`label[for=\"${el.id}\"]`)).length"
        )
        self.assertEqual(unnamed, 0)
        page.keyboard.press("Tab")
        self.assertTrue(page.evaluate("document.activeElement !== document.body"))
        self.assertFalse(errors)
        page.close()

    def test_review_choice_exports_private_json(self):
        page, errors = self.open_page(1440)
        page.locator('[data-id="press-feedback"]').click()
        expect(page.locator("#demo-stage h3")).to_have_text("按压反馈")
        page.get_by_label("评审结论").select_option("keep")
        page.get_by_label("评审备注").fill("保留状态模型，调整视觉表现。")
        with page.expect_download() as download_info:
            page.get_by_role("button", name="导出评审记录").click()
        self.assertEqual(download_info.value.suggested_filename, "press-feedback-review.json")
        self.assertFalse(errors)
        page.close()

    def test_all_registered_propositions_load_as_runnable_demos(self):
        page, errors = self.open_page(1440)
        names = page.locator('[data-testid="pattern-item"] strong').all_text_contents()
        self.assertEqual(len(names), 23)
        for name in names:
            page.get_by_role("button", name=name, exact=False).first.click()
            expect(page.locator("#demo-stage h3")).to_have_text(name)
            self.assertGreater(page.locator("#demo-stage button, #demo-stage input").count(), 0, name)
            self.assertIn("验证边界", page.locator("#evidence").inner_text())
        self.assertFalse(errors)
        page.close()

    def test_responsive_layouts_do_not_overflow(self):
        for width in (390, 768, 1440):
            with self.subTest(width=width):
                page, errors = self.open_page(width)
                self.assertLessEqual(page.evaluate("document.documentElement.scrollWidth"), width)
                self.assertEqual(page.locator("main").get_attribute("data-viewport"), "phone" if width < 600 else "tablet" if width < 1100 else "desktop")
                EVIDENCE.mkdir(parents=True, exist_ok=True)
                page.screenshot(path=str(EVIDENCE / f"motion-lab-{width}.png"), full_page=True)
                self.assertFalse(errors)
                page.close()


if __name__ == "__main__":
    unittest.main()
