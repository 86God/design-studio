# Motion Scenario Selection Guide

Use this guide to choose a motion pattern from product meaning. Do not begin with an admired effect and search for somewhere to place it.

## Decide in this order

1. What changed: selection, value, object location, object depth, loading state, or persisted status?
2. Must the user preserve spatial context, compare old and new values, or simply notice completion?
3. Is the interaction frequent enough that repeated motion will become tiring?
4. Can the animation be interrupted, reversed, or replaced by Reduce Motion without losing meaning?
5. Does every intermediate visual remain honest enough for the domain? Keep the final semantic and accessibility value authoritative even when the presentation layer uses anticipation or overshoot.

## Pattern routing

| Situation | Prefer | Avoid |
| --- | --- | --- |
| Short detail belongs to the current card and surrounding context still matters | Expand the same container in place; move siblings with layout continuity | Inserting a second unrelated card below it or navigating away immediately |
| One bounded object genuinely has a summary side and a compact edit/detail side | A card flip with stable identity and equivalent reverse action | Using flip for long forms, navigation, or two unrelated concepts |
| Image or long detail must become immersive | Source-linked/shared-element expansion and return to the same source | Generic bottom-sheet growth that loses the tapped source |
| Direct manipulation chooses the next real item | One-to-one drag, visible adjacent real item, threshold and velocity snap | Moving only the top decoration or opening detail after a drag |
| A scalar summary and its progress indicator are one focal reveal | One shared `0 → restrained overshoot → target` timeline | Giving the number and bar unrelated timings or replaying on every tab visit |
| Several compact digits are being revealed as an aggregate | Per-digit reels from `0` to each target digit, bounded to one short reveal | Enumerating the whole number across dozens or hundreds of intermediate values |
| Old and new numbers must be compared | Direct numeric transition, crossfade, or explicit delta | Resetting to zero, because it destroys comparison context |
| Streaming prose arrives | Sentence/semantic-line blur-to-clear with stable completed blocks | Per-character typing, reanimating finished text, or delaying truth for choreography |
| Dense summary page enters for the first time | At most three structural reveal groups | Staggering every card, cell, metric, and tab on every return |
| Destructive action needs confirmation | Standard confirmation or hold progress plus an accessible alternative and undo when possible | Making a custom long press the only deletion path |

## Radial reveal from a control

Use this when a deliberate control changes the whole palette or a completion marker leads into a ready destination. Keep the origin on the tapped segment or completion marker. Reveal the real destination through a growing mask that reaches the farthest corner; keep both layouts stationary. Apply the state once, keep the transition layer touch-transparent, clear it on interruption, and switch immediately under Reduce Motion. For entry, wait for the actual destination to be resolved before starting. Verify the origin, intermediate frames and the final unobscured state on the target platform.

## Interpret the relationship before the effect

| Relationship | Reusable decision | Boundary |
| --- | --- | --- |
| One control alternates between two meanings | Preserve recognizability through a state change | Update its accessible name and state; a morph is optional |
| One operation is acknowledged or finishes | Separate press acknowledgement, pending, success and failure | A flying icon or completed animation cannot establish server success |
| A container reveals more of the same object | Keep a recognizable anchor and a reversible path | Reflow or clip text for readability; stretching the whole screenshot is not required |
| Several controls describe the same value | Drive them from one authoritative state | Do not fabricate sensor values, progress or completion for a more dramatic reveal |
| A gesture moves an object | Separate tracking from release, cancellation and commit | Repeated playback does not prove interruption; source thresholds are scenario-specific |
| A source uses blur, typing, stagger or spring everywhere | Extract the communication goal, then choose the smallest fitting feedback | Keep completed prose stable and frequent interactions immediate; display effects are optional |

A teaching recording's cursor, subtitle, mock phone and surrounding slide are
presentation evidence. Keep them out of the product state model. A still frame
supports a visible state; it cannot establish the path between states or a native API.

## Compose a page from actual relationships

Start with the accepted direction and component/state matrix. Retrieve recordings
by component family, changed state, relationship and input; effect names are
secondary. Inspect the continuous range before calling its sequence observed.

Identify the primary object, following objects, fixed anchors and authoritative
event. Choose a scale: within one control, same-object expansion, sibling reflow,
shared-state feedback, or page navigation. Give related presentation values one
shared driver; independent controls keep their own state. Coherent orchestration
does not require identical durations or decorative movement in every component.

| Event | Motion contract | Required boundary |
| --- | --- | --- |
| Drag or scrub | Track input, then settle, cancel or commit from the current position | Specify distance and velocity separately; check thresholds on the actual surface |
| Scroll or resize | Derive related progress from actual scroll/size and preserve the reading anchor | Keep content and controls readable; check reversal, rapid input and reduced motion |
| Sheet changes height or nesting | Preserve identity, useful background context and return path | Decide modality, focus/scroll ownership, keyboard behavior and one-layer dismissal |
| Selection changes content | Keep selected identity, content and count consistent | Rapid re-selection interrupts from the visible state; avoid artificial blank intervals |
| Operation sent or finished | Immediate acknowledgement, then real pending/success/error | Cosmetic flight, stagger or a checkmark cannot commit the operation; preserve supported recovery |
| List, toast or banner changes layout | Move affected siblings and preserve the reading/editing anchor | Keep essential content and actions reachable; avoid decorative replay |
| Detail returns to its source | Restore entity and useful position | Define fallback when the source is offscreen, filtered away or deleted |

Model **trigger → tracking/transition → release/response → settle → commit or
cancel → reentry/return**. New input continues from the current presentation and
latest real state. Commit timing belongs to the product operation. Record a
non-motion alternative with the same information and controls.

When a single gesture drives a reveal, use one normalized interaction progress
for its panel, background and affected controls. Map each layer to the portion
of progress in which it should change. Reverse those mappings as the gesture
reverses. Use a separate settle phase on release, and verify that re-grabbing
from midflight preserves order, focus and the current visible state.
Use a stable background as an anchor when foreground layers change roles.
Review forward and canceled releases against the same anchor and check that each
lands at a clear endpoint before reviewing timing.

For a small action such as copy, keep the control and surrounding content in
place. Put the success state at the action once the operation succeeds, with
readable or announced text and an optional icon change. Test failure and rapid
repetition so an earlier dismissal cannot clear a newer result. A progress fill
used as part of a card should share the same measured state as its label. Check
contrast on both sides of the moving boundary, including when progress reverses.

Keep hover previews on a path the user can dismiss, revisit with the keyboard,
or open on touch. Preserve the entry control and focus while inspecting adjacent
preview content. For scroll-linked reveals, drive the presentation from actual
scroll position in both directions. Keep ordinary scrolling and offer readable
static endpoints under Reduce Motion.

For dismissal or deletion, identify what actually leaves: an overlay, a list
row, or stored data. Close an overlay without moving the underlying reading
anchor. If reversible deletion reflows the list, Undo should return the same
item to its useful position. Verify focus, repeated actions and expiry against
the real persistence model, with or without animation. Irreversible deletion
needs scope-appropriate safeguards that do not rely on a transient Undo.

For competing pan actions, decide direction and gesture ownership before tracking,
then keep small off-axis movement from switching actions. A predicted landing
indicator must follow current input and agree with the committed result; its
thresholds and boundary resistance need target-surface checks.
When similar release positions can lead to different destinations, test both
release speeds and an explicit cancel path from the same starting state. Keep
tutorial formulas and measured target-device behavior in distinct records.

For drags and sheets, check handoff as well as endpoints. Direct tracking must not
inherit a settling tween that adds lag. Re-grabbing stops the old controller at
the visible position, preserves grab offset and carries velocity when supported.
One controller owns each property; obsolete callbacks cannot overwrite it.

A same-object morph can use different response curves for width and height.
If one axis overshoots, check that both axes settle to their target bounds and
that the extra travel only affects decorative geometry. Keep the origin,
destination and hit target clear. Retarget from the visible
shape, preserving velocity where supported. Keep optional refraction, color
fringes and merged silhouettes in the presentation layer. Validate at relevant
pixel ratios, with cheaper effects disabled, and with touch and keyboard paths.

A moving tab indicator may stretch in the direction of travel and rest inside
the selected tab's bounds. Keep the labels and hit areas steady while it moves.
Check fast repeated switches and keyboard selection so the mark settles under
the current tab even when it is redirected before settling.

Estimate release velocity from recent signed samples with a positive time span;
a tiny isolated event interval or whole-drag mean can misrepresent the release.
Match API units explicitly, including px/ms versus px/s, and avoid dividing by
zero remaining distance. Check slow placement and short fast releases separately;
calibrate destinations, distance, velocity and overscroll on the actual surface.

On Web, define pointer capture, scroll-axis ownership, `touch-action`, capture loss
and `pointercancel`. Cancellation settles or restores safely; it is not a confirmed
release and cannot commit a destructive operation. Keep a keyboard/button
alternative. Use native gesture/animation mechanisms for native targets; a browser
recipe or spring-looking easing does not prove native behavior or continuous
velocity at interruption.

These checks adapt [finesse-ui's interaction discussion](https://github.com/mouse-lin/finesse-skill/blob/c7a91448baf6e98fecf542915cdb7e3155bddc45/skills/finesse-ui/references/interaction-motion.md)
without its fixed example thresholds. [MIT notice](../third_party/finesse-ui.LICENSE.txt).

Choose timing by phase: direct tracking follows input; release/settling, arrival,
departure and in-page movement can need different curves. Linear, ease-in,
ease-out, ease-in-out and custom Bézier examples are candidates, not routing laws.
Check response and velocity continuity over the actual distance and interruption;
a curve diagram or copied control points cannot establish the rendered result.

Keep prose readable, precision controls accurate and frequent navigation immediate.
Source typing, stagger, blur, particles, neighbor vibration and numerical overshoot
remain optional studies. Touch, keyboard and assistive-technology paths must not
depend on a pointer-only demonstration.

## Shared energy pulse

Use this only when a scalar and its progress bar are perceived as one aggregate loading or revision event.

- Drive the number, bar, and any restrained scale/translation from one normalized timeline.
- A useful lab candidate is 650–900 ms total: a short initial hold, fast travel to a small overshoot near 70–75% of the timeline, then a slower settle.
- Keep overshoot restrained: roughly 2–3% for a displayed scalar and 6–8% of the target span for a progress fill. Clamp at the visual range boundary.
- The domain model, copyable value, accessibility value, calculations, and persisted state must be the final target throughout. Overshoot belongs only to the visual presentation.
- Trigger once when the aggregate first becomes ready or receives a meaningful revision. Do not replay for tab returns, scrolling, view reconstruction, or history playback.
- Do not use visible numeric overshoot for medical alerts, medication, finance, countdowns, or any value where a transient false reading could cause action. Use transform-only emphasis there.

## Per-digit reveal

Use per-digit reels for compact aggregate metrics when the purpose is lively arrival, not numerical history.

- Give every digit its own fixed-width clipped column. Keep the unit and surrounding layout stationary.
- On a reveal, each column may enumerate `0...targetDigit`; never enumerate the entire multi-digit number. This bounds a column to at most nine transitions.
- Vary duration slightly by target digit and column so the digits settle independently but within one shared budget. A useful lab range is about 520–850 ms with an ease-out curve.
- Finish on the target through the animation itself. Never animate back to the source and replace the target with a timer-driven hard cut.
- Do not remove a leading column before the rest of the motion has established the new value. Reserve target width before movement begins.
- For an update where comparison matters, start from the current digit or use a direct numeric transition instead of resetting all columns to zero.

## Failure patterns learned from prototypes

- **Whole-number odometer bloat:** walking a large value through many valid intermediate numbers is logically coherent but visually comic and heavy. Use a bounded per-digit reveal unless the product is actually showing accumulation over time.
- **Reversed decreasing reel:** a reel whose first visual frame is the target and last frame is the source appears to do nothing, then snaps to the target. Verify source and target at the rendered endpoints, not only the DOM order.
- **Premature leading-digit removal:** fading the first digit before the other columns move produces malformed intermediate values such as a four-digit value suddenly becoming a padded three-digit value.
- **Unsynchronized facts:** a progress bar that settles before its headline number, or two unrelated easing curves, makes one event feel like multiple updates. Use a shared driver when the values describe one event.
- **Unlimited decorative replay:** entry effects on every tab return turn high-frequency health, finance, or productivity surfaces into demonstrations rather than tools.

## Required validation

For each selected pattern record trigger, initial state, in-progress state, completion, cancellation/interruption, replay policy, Reduce Motion behavior, accessibility semantics, performance risks, and evidence grade.

Check normal speed and slow motion. For numbers, verify initial visible glyphs, maximum intermediate count, final rendered glyphs, width changes, quick repeated revisions, and no timer-driven snap. For progress-linked numbers, sample the same normalized points and prove that both settle on the same frame. Browser verification does not prove native timing, haptics, frame rate, or device interaction.

## Recipe applicability

The reveal, reel, overshoot, flip and blur recipes in this guide are optional experiments.
Default to stable truthful values and current-to-target updates, preserve completed
streamed text, and skip decorative replay in frequent tasks. Use a recipe only
when the accepted design and user task justify it. Lab duration ranges are starting
points for that example, not universal timing targets or observed native results.
