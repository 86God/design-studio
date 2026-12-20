# Learning workflow

Use this pipeline for new videos, webpages, notes, screenshots, design files, or examples:

```text
source-policy check
→ authorized acquisition
→ candidate extraction
→ normalization and deduplication
→ provenance and rights validation
→ comparison with current knowledge
→ executable experiment when the claim is testable
→ explicit approval
→ atomic promotion
```

Keep candidates separate from approved records. A summary can propose a principle, but visual and temporal claims need corresponding visual or temporal evidence. If evidence is insufficient, narrow the claim instead of making it sound certain.

Start with deterministic filters, tags, bilingual synonyms, platform, surface, component, state, and task. Embeddings are optional and may be prohibited by source terms.

An approved record must say what was observed, inferred, and experimentally verified. Promotion changes the record revision and records the reviewer and reason.


For visual sources, use [reference-first/style-cards.md](reference-first/style-cards.md) to record source identity, actual inspection, observed/inferred/proposed claims, and bounded preferences. The source registry is discovery metadata, not an imported or reviewed visual library. Preserve the existing canonical reference schema when promoting a record; extended inspection notes can stay alongside it.

## Batches and continued learning

For a collection, establish the acquisition boundary first: which account or export,
which collection, the checked date, and whether enumeration reached its end.
Search results and a first page establish partial discovery, not complete coverage.
Preserve the pagination cursor or inaccessible boundary without skipping it silently.

Keep one private batch record under `UI_DESIGN_STUDIO_HOME`. A small
`library/learning-index.json` may point to batches and their topic indexes; read
only a batch matching the present task. Do not load all sources at Skill startup.
Retain canonical locators, content IDs, job IDs, source revisions, item inventories,
source times, gaps and the next action. Reuse existing records by source identity;
similar titles are only possible duplicates until identity is established.

Distinguish discovered, imported, analysis-running, source-analyzed, source-gap,
candidate, experimentally-verified and integrated. Preserve provider status and
coverage alongside these local decisions. A terminal job, a short key-point list
or a verified-item counter does not independently prove completeness. Compare the
complete item inventory with required items and gaps; a number in a title may
count tools, examples or techniques, so identify what it counts before interpreting
a mismatch. Respect rate-limit retry times and retain saved jobs without reimporting.

Route by the knowledge's primary job, with secondary tags when useful:

| Knowledge | Home |
| --- | --- |
| Hierarchy, density, typography, image role and composition | Product design references |
| Navigation, selection, disclosure and linked controls | Component decisions |
| Gestures, continuity, interruption and temporal behavior | Motion candidates |
| Loading, errors, progress, data updates and AI execution | State and feedback candidates |
| Icon libraries, tools and implementation packages | Resource leads with unresolved names/licenses flagged |

Keep source-specific records and media private. Integrate only a useful general
decision or a verified implementation into the appropriate existing reference;
avoid appending a video transcript or duplicating the same rule across Skills.
Repeated claims from related videos are not independent validation. Preserve
conflicting advice and explain which context wins before integration.

For each proposed effect record a falsifiable check and the smallest appropriate
experiment. Until it is run, keep its evidence grade `sourced` or `specified`.
Structural validation checks the Skill, not the source video's visual claim.
Honor existing enhancement authorization; do not add another approval request
for routine local integration already requested by the user.

## Keep media usable at design time

Keep source copies, ordered article images, reference frames and bounded continuous
clips in the private batch. Each card links source identity, available provider
content/item/asset IDs, revision and times, original fields and gaps, local paths, retention and
file verification. Summary-derived local cards identify themselves and do not
impersonate provider analysis items. Preserve OCR/transcript order and page inventories.

Tag material the user explicitly forwards, recommends, or selects for the
reference library as `用户精选参考` and set `user_selected: true` on the batch or
card. Keep source, checked date, platform, component, state, source time and
verified coverage on the record. Add the corresponding image next to each
reusable description. For motion, pair the named states with their frames and
record the continuous clip or original-video time range when available. Use
`待补画面` for descriptions without a frame. Mark reviewed stills, available
clip locators, watched motion and tested implementations at their actual level.
A pending import remains in the batch ledger with its existing job ID.

Separate source claims, model observations, agent-inspected stills, continuous
playback and target experiments. A saved MP4 and successful decode establish
availability, not motion or interruption review. Unshown thresholds, cancellation,
haptics and Reduce Motion remain unknown.

For a design task, read a small facet/topic index first, then filter by platform/
task, component, state and relationship.
Open roughly three to five matching cards and their actual images or clips, record
applicability and reasons to reject alternatives, then load the needed specialty.
For large facet files, filter locally first and return only matching IDs, titles
and card paths; full fields, limitations and media stay on the canonical cards.
Expand retrieval when this set cannot answer the decision. Keep author parameters
as examples, separately from measured and proposed implementation values.
