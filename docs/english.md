# Design Studio

[Album selection tutorial · standalone ZIP](https://github.com/86God/design-studio/releases/download/album-v1/design-studio-album-v1.zip) · [Template catalog](../templates/)

Run `npm start` inside the extracted practice kit or `npm run template -- album` in a repository checkout. Open the printed loopback URL. Requires Node.js 20.11+ and no package installation.

**Compare working drafts, mix individual controls, and give the approved combination to your coding assistant.**

![The original album and three alternate layouts](media/directions.jpg)

Run `npm start` in the extracted folder and open [the comparison board](http://127.0.0.1:4182/studio/?example=travel&view=directions). Pick the bottom sheet from B and the simple save button from C. Open A to try both on a paper album. Use [the overview](http://127.0.0.1:4182/studio/?example=travel) to change the shared colors, heading type, spacing and corners across all three screens. Use `npm run demo` for an isolated data directory.

![Three screens with one editable theme](media/overview.jpg)

Try an existing screen using the booking exercise included in this package.

```sh
npm run draft -- --project skills/ui-design-studio --source preview/app.mjs --before skills/ui-design-studio/studio/originals/booking.jpg --spec skills/ui-design-studio/examples/drafts/booking.json
```

The source reader extracts static UI hints from a specified file. Provide a screenshot for visual comparison. No app code runs during inspection. The browser uses local presets and ranks candidates using task cues and references. For project-specific alternatives, the current agent authors the plan and adds `--wait` to receive an explicit decision on stdout. You can also copy the implementation prompt or export JSON manually. Review the included project text before sharing. See [the agent workflow](../skills/ui-design-studio/references/interactive-drafts.md).

Two Codex skills for interface design and interaction motion, paired with a local workbench. The demos and workbench labels are in Chinese. The skill instructions are available in English.

![Interactive travel journal](media/advanced.gif)

Open the root `index.html` after extracting the archive to try the travel journal, portrait lens, meal editor, workout menu, gallery, music player and weekly chart. Both sides share state. The comparisons are authored teaching examples. The four new scenes use generated imagery and simulated data. [Watch the walkthrough](media/interactions.mp4). The music is synthesized in the browser.

With Node.js 20.11 or newer, run `npm start` from the repository root. No dependency installation, login or API key is required. Use the printed URL or `npm start -- --port 0` to pick a free port. Open `/` to save project references, `/motion/` to interact with 23 motion entries (11 focused interactions across four scenes plus 12 standalone exercises) and `/preview/` to try the booking exercise.

Run `npm run setup -- --dry-run` to check the destination. Run `npm run setup` to copy both skills into `~/.agents/skills/`. The installer stops if either directory already exists. To install elsewhere, use `node scripts/install.mjs --dir "/path/to/.agents/skills"`. Open a new session.

- `$ui-design-studio` Compare two working versions of my event list at the same size. Make dates and seats readable. Keep the original version for comparison.
- `$ui-motion-studio` Keep the chosen layout. Verify an early return, repeated input, keyboard operation and reduced motion on my actual card transition.

The server binds to loopback. Use `UI_DESIGN_STUDIO_HOME` and `UI_MOTION_STUDIO_HOME` to set separate private data directories outside your repository. No personal reference libraries are included. External links and connected AI services are optional. See [the tour](tour.md) and [MIT license](../LICENSE).
