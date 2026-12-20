# Existing-product audit workflow

Audit is read-only unless implementation is separately requested.

1. Inspect the existing design system, product intent, code patterns, screenshots, real content, platform, breakpoints, and known constraints before proposing a replacement.
2. Walk primary and recovery journeys. Capture evidence for each finding rather than relying on taste.
3. Classify findings as correctness, usability, accessibility, performance, or craft.
4. Rank by severity, user frequency, confidence, implementation risk, and dependency order.
5. For each finding record: location, current behavior, evidence, affected users, recommended change, verification method, and evidence boundary.
6. Preserve working product identity. Separate quick corrections from system changes and optional expressive polish.
7. End with a phased upgrade path and the smallest prototype that resolves the riskiest disagreement.
