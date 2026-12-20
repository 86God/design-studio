# Verification workflow

## Evidence grades

- `specified`: recorded intent or contract only.
- `lab_implemented`: implemented in an isolated example.
- `browser_verified`: exercised in the named browser and viewport.
- `framework_compiled`: compiled in the target framework.
- `platform_interaction_verified`: exercised in the required simulator or platform runtime.
- `physical_device_verified`: exercised on the named physical device.
- `production_observed`: observed in the live production path.

Higher grades are not implied by lower ones.

## Rendered review

Capture the actual implementation at narrow, intermediate, and wide viewports with representative Chinese content, long labels, empty and error states, applicable themes, zoom/reflow, and normal/reduced motion. Record browser, OS, viewport, locale, font environment, fixture version, and implementation digest.

Screenshot comparison detects change; it does not decide whether the design is good. Inspect hierarchy, typography, rhythm, content, affordance, density, emotional fit, and fidelity to the accepted direction.

## Interaction and motion

Exercise keyboard-only completion, visible focus, focus restoration, repeated actions, cancellation, retained input after errors, late asynchronous completion, reversal during transition, and reduced-motion behavior. No business operation may depend solely on an animation-completion callback.

Use `PASS`, `FAIL`, `BLOCKED`, `NOT_RUN`, and `NOT_APPLICABLE`. Attach evidence to each pass and keep unavailable visual or native checks unresolved.


For reference-driven redesign, read [reference-first/acceptance.md](reference-first/acceptance.md) and compare the running result with the task reference lock. Record static appearance and temporal behavior separately, and leave an inaccessible visual or motion check unresolved.
