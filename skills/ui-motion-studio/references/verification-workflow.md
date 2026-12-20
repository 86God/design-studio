# Verification workflow

Record the environment, build, viewport/device, input mode, accessibility settings, content fixture, checks, failures, and captured artifacts. Assign only the evidence grade actually proved.

- `browser-verified` proves the browser implementation; it does not prove `platform-compiled` or native interaction.
- `platform-compiled` proves compilation only.
- `platform-interaction-verified` requires the target runtime and interaction checks.
- `physical-device-verified` requires a real device and names it.
- `production-observed` requires live telemetry or observed production behavior.

For motion, check state correctness, interruption, reversal, thresholds, focus, keyboard/touch alternatives, reduced motion, high contrast, responsive layouts, realistic content, console/runtime errors, and frame-cost risk. Preserve known failures; do not promote around them.

## Corrections worth retaining

Turn a user-reported jump, incorrect anchor, or discontinuity into a check on the actual surface. Inspect the gesture in both directions and at both endpoints. Change viewport or drawer size while viewing the same item and verify its identity survives. With sticky controls, switch between long and short content and compare the control's actual screen position. When a horizontal gesture lives inside vertical scrolling, start both test drags on the same interactive content, including on the image itself when present. For a container that must hold position, inspect intermediate frames during diagonal and vertical drags and a held touch. Equal positions before and after release can hide native presentation movement.

For coupled scrolling, use one gesture and its measured progress. Preserve content proportions and verify intermediate drift, exact end alignment, reverse scrolling, and the standard scrolling path for Reduce Motion. Use mixed aspect ratios and observe deceleration into both boundaries. A nonzero numerical offset alone cannot establish visible speed separation. Record these checks in the shared task record. Generalize them into this workflow when repeated or structurally useful, keeping single-product motion recipes in their project record.
