# Motion description workflow

Use this workflow when extracting motion from a recording or turning an accepted interaction into an implementation brief. The goal is a falsifiable state-transition description, not decorative prose.

## Evidence labels

Classify every claim as one of these:

- **Observed** — directly visible in the supplied temporal evidence or explicitly stated by the source.
- **Inferred** — a bounded interpretation that explains the observation but is not directly proved.
- **Unknown** — not demonstrated by the evidence. Keep exact duration, easing, interruption, accessibility, and platform behavior unknown unless they were actually shown or measured.

Do not convert an implementation candidate into an observed fact. A likely CSS transform, spring, shared-element transition, gesture recognizer, or native API remains a candidate until the implementation is inspected.

## Professional description contract

Describe each interaction in this order:

1. **Purpose and context** — the user goal, surface, and why motion clarifies the change.
2. **Trigger** — tap, press, hold, drag, scroll, release, system completion, or another precise event.
3. **Before state** — location, size, hierarchy, visibility, selection, and relevant content before the trigger.
4. **Changed objects** — name the product elements that change; exclude presenter overlays, touch indicators, captions, and editing annotations unless they are part of the product.
5. **Property trajectory** — for each changed object, state the observable path of position, scale, rotation, opacity, clipping, blur, color, content, or z-order. Use ordered phases when changes overlap.
6. **After state** — the stable result and the information or action now available.
7. **Timing evidence** — record measured timing only when frame or timestamp evidence supports it. Otherwise use bounded language such as immediate, continuous with the gesture, settles after release, or sequenced after completion.
8. **Interruption, cancellation, reversal, and recovery** — say what happens if the gesture stops, reverses, crosses a threshold, fails, or is repeated. Mark each missing behavior Unknown.
9. **Continuity anchor** — identify the element or spatial relationship that must remain recognizable across states.
10. **Accessibility and performance boundary** — specify a reduced-motion alternative, information available without motion or color, focus behavior where relevant, and the properties that may be animated without making business state depend on animation completion.
11. **Implementation candidates** — list one or more possible mechanisms separately from the observed behavior, including constraints and tradeoffs.

## Language rules

- Prefer product language: “the selected card moves from its grid position to the centered detail surface” is stronger than “the card flies beautifully.”
- Separate gesture-following motion from settling motion. For direct manipulation, describe mapping, bounds, thresholds, velocity projection, snap points, and release behavior only when visible.
- Describe concurrency explicitly: which properties start together, which wait, and which settle last.
- Avoid exact cubic-bezier values, spring constants, durations, platform APIs, and physical claims unless measured or inspected.
- If recognition text conflicts with the visible product, the visible temporal evidence wins and the conflict stays in the evidence notes.
- A still image can prove before or after appearance, but not the property trajectory, timing, interruption, or reversal.

## Acceptance check

A professional description lets another designer or engineer answer all of these without guessing:

- What event starts the interaction?
- What is stable before and after it?
- Which product objects change, in what order, and along which property trajectory?
- What is continuous with the user's input and what happens after release?
- What happens on interruption, reversal, cancellation, failure, or repeated input?
- Which statements are Observed, Inferred, Unknown, or merely an implementation candidate?
- What remains understandable with reduced-motion enabled?

If a required answer is absent from the source, record Unknown rather than filling it with a familiar pattern.
