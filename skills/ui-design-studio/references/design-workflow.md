# Design workflow

## One shared task record

For a new direction or substantial redesign, use [reference-first/workflow.md](reference-first/workflow.md).
Reuse an existing task record for the brief, reference lock and decisions. Separate
JSON files are needed only when an existing tool consumes them, not for every UI edit.
Record only what this task changes:

- Audience, primary user job, target platform, real content and preserved behavior.
- Inspected references and source identity; borrowed and rejected characteristics.
- Concrete hierarchy, Chinese typography, density, spacing, image roles and navigation.
- Selected direction, rationale and whether the user or an authorized agent chose it.
- Applicable states, recovery, focus, cancellation and motion contract.
- Implementation snapshot, full-size renders, observed defects, fixes and evidence limits.

Existing brief.json, direction.md, tokens.json, interactions.json, motion.json and
evidence.json remain usable. Reuse approved examples for small refinements.
Specialists receive this record; they do not create a competing direction process.

## Gates

1. **G0 — Brief and source readiness:** task, constraints, existing behavior and source permissions are known.
2. **G1 — Direction and structure:** preserve an accepted direction. When unresolved, compare two structurally different runnable candidates with the same realistic content and viewport. Honor an explicit request for a different count. With autonomous authorization, record the choice and continue; wait only for an actually required user decision.
3. **G2 — Functional prototype:** home and one key subsequent state work with applicable loading, empty, error and recovery states before scaling.
4. **G3 — UI quality:** inspect full-size target renders against the reference. Name the most damaging hierarchy, typography, density or asset defects, fix them, and inspect again. Operate motion at normal speed, including interruption, return and reduced motion.
5. **G4 — Target verification:** record framework, platform, device and production evidence separately.

An unavailable check limits the claim, not independent authorized work. Use
NOT_RUN or BLOCKED for missing evidence. Tests, document existence and AI scores
do not establish visual quality or user approval.

## Feedback from delivered designs

Treat explicit corrections during a design iteration as inputs to the same task record. Record the surface, the exact failing state, the user's preferred outcome, and the rendered check needed to verify it. Mark requests to try a treatment as experiments until the user accepts the result. Record later corrections against the earlier decision so it cannot silently regain priority.

Check the viewport in each requested mode and with real content. Judge media by occupied image area, legibility and usable controls rather than container dimensions alone. For drawers, verify both detents and return to the same content. For category switches, reserve stable control space and check the longest-to-shortest list after scrolling.

Promote a correction into the existing skill when it exposes a reusable decision or verification gap. Keep visual preferences and source assets in the project record or authorized memory. During later revisions, apply this review without a separate reminder and make the smallest relevant skill update when warranted.
