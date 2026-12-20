# Foundation principles

Use this reference for `plan` and `audit`. The machine-readable source registry is in `catalog/canon-sources.json`; principles are in `catalog/principles.json`.

## Apply the foundation

- Start with product intent, user frequency, risk, and platform before choosing visual treatment.
- Use motion to acknowledge input, explain causality, preserve orientation, communicate progress, or confirm completion.
- Prefer transforms and opacity for animated browser prototypes. Measure layout to set targets; do not animate layout properties every frame.
- Keep common actions fast, interruptible, and visually quiet. Reserve expressive sequences for rare, meaningful moments.
- Preserve identity across container and shared-element transitions only when it clarifies where content came from and where it returns.
- Support reduced motion by removing large displacement, parallax, continuous looping, and unnecessary overshoot while retaining visible state change.
- Never make drag, swipe, hover, color, or animation the only way to understand or complete an action.
- Treat layout, accessibility, rendering performance, and motion as one system. A polished transition over an unusable state is a defect.

## Review questions

1. What user decision or state change does the motion explain?
2. Can it be interrupted and reversed without jumping?
3. What happens with reduced motion, keyboard input, touch, and assistive technology?
4. Does the effect survive realistic content, narrow width, large text, and slow work?
5. What evidence grade has actually been demonstrated?
