# Structure and component decisions

Use these decisions after establishing the user task and accepted visual direction.
They are a synthesis for choosing patterns, not a theme or a catalog to apply wholesale.

## Compose around the decision

Identify what the user must compare, understand or do next. Give that information
the strongest position; give supporting facts and optional detail less weight.
Change composition to fit the job: an image-led discovery page, a comparison list
and a dense operations view need different information structures. A dark palette,
glass material or a grid of cards does not establish that structure.

Use a card boundary when it groups one meaningful object or task. Several cards
may cooperate, but each needs a different job: selection, entry, result or detail.
Do not turn every field into an equally prominent panel. Preserve common alignment
and legible Chinese text before adding overlapping surfaces or display typography.

Choose the page's dominant work representation before composing controls. An
overview may emphasize one main module; conclusion-to-detail reading can use
horizontal bands; ongoing work may need a main area with supporting context.
Spatial or image work can justify a canvas with panels, task stages a board, and
time or overlap a timeline. Keep source grid counts, column widths and gaps as
example parameters; adapt them to the actual content, viewport and platform.

In a mixed-size card grid, assign the strongest area to the current decision
and size supporting cards to their job. First check whether the screen requires
comparison of equally important items, which may benefit from equal sizing.
Use shared alignment and spacing to show relationships. At a narrow width,
keep the primary path legible and allow urgent supporting facts to move earlier
when the task calls for them. For a visual comparison, render the same realistic
content in both compositions and inspect reading order, long labels and actions.

For repeated comparison cards, align corresponding labels, decision facts and
controls. Let rows accommodate the longest essential content at the current
text size. Verify the reading and action order when the row becomes a stack.

For a continuable task, name the real destination or saved position in the main
action. Keep secondary actions discoverable. If showing remaining work or an ETA,
start from current progress, state the assumption and keep the underlying value
available. Define the action for missing, stale and completed progress.

When a notification or shared link opens an object, resolve its identity and
access before showing it. Return to the source context when it exists. A cold
start needs a useful parent destination because there may be no previous screen.

On a failed form submission, preserve valid input and current editing context.
Explain which field or operation needs attention, and offer correction or retry
only when the underlying state supports that action.

## Choose by behavior

| Need | Starting point | Check before choosing |
| --- | --- | --- |
| Move among product destinations | Platform navigation with a clear current destination | Keep global actions distinct from destination selection |
| Switch views of the same collection | Tabs or a segmented control | Preserve useful scroll/selection state; distinguish filtering from navigation |
| Choose a value | Simple choice, grouped list or searchable selector according to actual options | Selection count, hierarchy, remote loading, no matches and keyboard operation |
| Inspect a little more of the current object | In-place disclosure | Move neighboring content coherently; retain a clear collapse action |
| Inspect an image or substantial detail | Source-linked detail surface | Return to the same object and useful list position |
| Perform a short contextual task | Popover or sheet according to platform and focus needs | Decide whether the background remains operable; visual dimming alone does not define modality |
| Repeatedly adjust a value | Existing stepper, slider or native picker | Bounds, units, precision, alternate input and immediate truthful feedback |
| Access secondary actions | Visible secondary entry or contextual menu | Long press and hover need discoverable non-gesture alternatives |

Creating a missing option, moving to another page after an action, or clearing a
selection are product behaviors. A reference demonstrating them does not authorize
adding those behaviors to a different product.

## Retrieve by component, state and relationship

Keep one canonical learning card per source item. Index it through several facets;
do not create another Skill or duplicate the recording for each component.

| Component family | Form decision | States and relationships to inspect |
| --- | --- | --- |
| Navigation | Destinations, views of one collection, or global actions? Can collapsed icons identify destinations? | Current destination, preserved position, collapse/reopen, source/return |
| Actions | Primary action, secondary menu, or split action? | Press acknowledgement, pending, success/failure, repeat and undo |
| Selection | Fixed options, searchable groups, multiple values, or a hierarchy? | Count, half selection, remote results, empty/error, removing a selected value |
| Input | Text, search, numeric adjustment, recording, or another actual input task? | Focus, Chinese composition, validation, suggestions, cancel, alternate input |
| Containers and lists | One meaningful object, summary/detail, or a collection? | Disclosure, sibling reflow, reordering, stable identity and reading anchor |
| Overlays | Contextual hint, short modal task, substantial detail, or another destination? | Modality, focus return, nested layers, scroll ownership, keyboard and dismissal |
| Data and feedback | Measured value, task state, comparison, or transient acknowledgement? | Real progress, stale/empty/error data, current-to-target changes and shared counts |
| Media | Browse, select, compare, play, or inspect one asset? | Source-linked expansion/return, playback/pause, neighboring items, deletion versus selection |

For the page write a compact matrix: **component and form → authoritative state →
related objects → necessary feedback → source card and unresolved checks**.
The page direction constrains every row. A page may combine a static input, a
native selector and one expressive detail transition; each component has its own job.

Retrieve by task and platform before matching an effect name. Cross-index forms
with state, input, relationship and evidence; keep tool resources, promotional
examples, photography and video-production workflows in their own lanes. Choose
forms from realistic content before specifying transitions. Static layout
comparisons establish composition, not an observed runtime animation.

Protect reading and editing: stop automatic following when a user reads earlier
content, preserve unfinished Chinese input, reserve space for changing digits and
final content, and keep bottom actions clear of scrollable content and the keyboard.
Test platform behavior instead of copying a teaching video's timing workaround.
Bind asynchronous results to the current query and request identity; late results
from superseded requests cannot overwrite newer state. Debounce intervals and
option, row or column counts remain scenario values.

For density or grid changes, preserve object identity, selection and a useful
reading anchor; provide an alternative to multi-touch. Treat adaptive foreground
color and dimmed neighbors as candidates: check contrast over actual backgrounds
and retain information needed for comparison. Decorative blur must preserve
readable content and reliable controls.

## Make connected surfaces agree

For each linked group, write down the selected entity, the authoritative values,
which values are derived, and the scope of each count. A filtered task list may
show two rows while its completion summary intentionally measures the full list;
label the scope instead of silently changing the denominator.

Selection, preview, summary and action result should refer to the same entity.
Keep independent controls independent: changing a theme need not change the
selected content. Share the event or state that drives a related number, chart
and label; their visual animations must not create separate business states.

Use an overlapping stack when the main job is browsing one active item at a
time. Keep its title and actions legible and use the exposed neighbors as
orientation. If users must compare several items, use a parallel layout. Check
that layers remain distinguishable in dark mode and when effects are reduced.

For source-backed reading, keep the takeaway, current item and evidence entry
visible at the same level. Put lengthy source records and implementation detail
behind disclosure. When an image and clip show the same source range, decide
which leads in reading and offer the other from that item. Keep the item's
identity, reading position and focus when switching between reading and evidence.
When switching sibling views temporarily, restore each view's scroll position
and expanded items on return. Drive the visible tab, accessible selected state
and displayed panel from the same selection.

Treat server acknowledgement, pending local edits and measured facts separately.
A care-log action is evidence of a recorded action, not evidence that a sensor
measurement changed. A sending animation is not confirmation of delivery.

For delegated or long-running work, distinguish prior results, present activity
and the next available action. Keep evidence and artifacts near the work they
support. Derive queued, running, waiting, failed, stopped and finished labels from
actual runtime states; expose only supported actions. Pressing stop does not mean
cancellation has completed, and waiting must not look like active progress.
Separate confirmed usage/cost receipts from estimates or unknown values.
A personal workbench can express a routine while administrative controls retain
familiar semantics and clear ownership.

This workbench guidance adapts [finesse-ui's product UI discussion](https://github.com/mouse-lin/finesse-skill/blob/c7a91448baf6e98fecf542915cdb7e3155bddc45/skills/finesse-ui/references/product-ui.md).
[MIT notice](../third_party/finesse-ui.LICENSE.txt).

## Read demonstrations as demonstrations

Separate presenter headings, decorative backgrounds, touch indicators and device
mockups from the product interface. A beautiful component inside an English
teaching slide is not a verified Chinese screen or a shipped native interaction.
Extract the useful relationship, then test it in the actual viewport and content.

For material, contrast, font weight and optical alignment, inspect the target
render. Source-specific percentages, offsets and font changes remain example
values; do not apply a blanket dark-mode weight reduction or remove every border.
Use visible focus, readable boundaries and the accepted design as constraints.

For movement and interruption use the existing motion contract. For appearance,
inspect the full screen and one complete flow; an isolated polished control does
not establish that the whole page is coherent.
