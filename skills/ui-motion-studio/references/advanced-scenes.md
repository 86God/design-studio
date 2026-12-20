# Advanced interaction studies

Run `node scripts/preview.mjs` from this Skill directory. Add `?pattern=paper-turn` or another ID below to the printed URL. Use “演示动作” for the isolated motion, then take control. Each replay resets the sample. Four scenes share [the interaction code](../assets/motion-lab/scenes/scenes.js) and [styles](../assets/motion-lab/scenes/scenes.css).

## Carry the right state into the next view

| Need | Pattern IDs | Constraint worth transferring | Try to break it |
| --- | --- | --- | --- |
| Browse ordered images | `paper-turn`, `expand-spread`, `origin-photo` | Keep the photo identity separate from the start index of a spread. Lock the drag axis before updating the page or expansion. Preserve the spine and map the source rectangle to the expanded image. | Start on the right photo. Drag diagonally, reverse, then expand it vertically. Dismiss during expansion. Check selection, page number, focus and duplicate images. |
| Inspect an image while changing an effect | `glass-lens`, `drop-tabs`, `radial-reveal` | Share crop and filter between the image and both lens layers. Move the indicator independently of the labels. Reveal the theme at the trigger center and discard stale layers. | Drag the lens to an edge, switch themes twice quickly and resize. Check alignment and the final selected controls. |
| Browse and edit one item | `meal-stack`, `flip-editor` | Expose separate image and edit targets. Keep a temporary draft, commit only on save and disable the hidden face. | Drag partway back, open the photo, return, change the draft and cancel. Save once. Check the item, list and focus after each step. |
| Record a frequent action with one hand | `radial-actions`, `count-progress`, `hold-undo` | Provide tap and keyboard alternatives. Derive the counter and ring from the same records. Keep true totals above the goal. Make the destructive threshold explicit and restore the exact record on undo. | Release in empty space, add twice quickly, then release early during removal. Verify no duplicate writes. Complete removal and restore once. |

## Adapt deliberately

- Prefer a grid for scanning many images or a plain list for comparing quantities. Use the richer interaction when it helps someone stay oriented, inspect a detail or finish a repeated action.
- Use the sample's 900 ms hold only as a starting point. Provide a visible alternative and cancel on lost input. Keep real updates, permissions, errors and recoverability in the host app.
- With reduced motion, preserve selection, timing of deliberate holds and the final values. Remove the spatial journey and provide direct controls.
- These are browser studies. Validate native gesture arbitration, screen reader focus, frame pacing and one-handed reach on the target device before claiming parity.
