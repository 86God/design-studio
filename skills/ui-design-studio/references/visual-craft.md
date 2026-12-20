# Visual craft workflow

## Establish the job and look at the source

State the primary user task, audience, platform and strongest content. Inspect the
existing implementation and accepted screenshots. For new directions, actually
view a few strong same-platform, same-task references; record what to borrow and
what not to borrow. Separate external shipped UI, platform resources, project
renders and generated concepts. A provider list, link or unread image is not a
reviewed visual reference. Use existing authorized images and public official
examples when a paid provider is unavailable; mark missing evidence explicitly.

## Compose a real screen

Choose emphasis from the page's job. A brand page may lead with one distinctive
visual idea; reading, comparison and administration need clear content and
dependable controls. A personal daily workspace can express character while
keeping repeated tasks quick. A configuration flow needs understandable choices
and a visible result. Different jobs can coexist without identical compositions.
Phone-only interaction and responsive Web are different constraints: check safe
areas, keyboard clearance, scrolling and reachability on the actual target.
A mock phone or imitation status bar is not evidence of native implementation.

Use [component-decisions.md](component-decisions.md) when the unresolved problem
is information grouping, control choice or state coordination rather than styling.

Decide what leads attention, the primary action, supporting information and what
can wait. Do not assign every feature an equally prominent card. Choose density,
type hierarchy, spacing rhythm, image roles and navigation together. Align related
text, units, controls and numeric columns. Test Chinese headings, line breaks,
long labels and realistic data at the target size, not only English thumbnails.
Use platform typography and semantic colors as a starting point for native apps.
Choose custom fonts, glass, gradients, illustration or generous whitespace only
when they support this product; neither forbid nor force them universally.
Verify material quality: attractive food needs believable food imagery, an empty
image placeholder is not a finished hero, and source photos are not app assets
without the needed rights. Avoid decoration used to disguise weak hierarchy.

Make image decisions with layout. For each meaningful slot, choose a photograph,
illustration, diagram, product evidence or deliberate absence; record the subject,
crop/focal point, permission and readable fallback. Keep placeholders provisional.
Data-first screens may need no decorative image. Check muted-text legibility,
inset and nested corners, and whether borders/shadows explain grouping at actual
size. Derive these choices from content and existing tokens, not mandatory texture
or a universal list of banned colors, materials and fonts.

For progressive images, reserve the final media box and associate the preview
and full image with the same content identity. Swap in the full image only when
that request succeeds. Verify slow loads, late responses after the user switches
objects, and a clear failure or retry state.

For glass, compare a solid or blurred treatment with refraction on the same
content before making a material decision. Refraction can clarify a lens edge
or active control. Keep essential text and focus rings legible over changing
backgrounds. When sampling the background, align the inside and outside crop
at the rest position and after resize, then check dark and light content,
reduced transparency and the fallback that keeps all actions available.
To check moving refraction, hold the backdrop still and move the glass across a
strong letter edge or grid line. Compare the edge inside and outside the glass
at several positions. Keep the distortion local to the decorative surface and
keep reading text, video and source evidence undistorted.

Give accent colors explicit roles for selection, status and primary actions.
Keep state legible through a label, shape, position or accessible semantics.
Check a grayscale rendering and focus contrast before using a saturated palette.

When several options need to remain comparable, keep their visible labels, key
facts and controls aligned. If the decision calls for a recommended option,
try a restrained border, light or tone on that option after the base layout is
legible. Compare the full screen with and without the accent, and check focus
and contrast over the actual surfaces.

## Establish direction before scaling

When uncertain, build two bounded runnable directions with the same content and
device size. They must differ in composition or hierarchy, not just color. Show
the home and one key subsequent state before expanding to the whole application.
Reuse an accepted direction for small refinements. If autonomous delivery is
authorized, explain the chosen direction and proceed within that authorization.
Keep the brief, references, choice and evidence in one existing task record when
practical; do not create six documents for a small correction.

For unresolved directions, describe palette roles, type relationships, dominant
composition, image/material roles and motion character. Compare the same realistic
screen at full size and as a small overview. If only tint or ornament differs,
revisit hierarchy or composition. Preserve familiar interaction semantics and an
established product's identity; novelty is not a reason to rotate its theme.

## Design state changes

Connect the main flow and applicable empty/loading/error/recovery states. Then
use motion to explain state, source and destination. High-frequency controls
respond immediately; do not wait for animation before accepting another action.
Use the appropriate native mechanism for gestures and springs. Preserve current
position/velocity when interrupted; define reversal and restrained replay.
Synchronize elements that represent the same event. Keep authoritative business
values true and readable. Numbers need not roll from zero; streaming text need
not blur or type character by character. Provide reduced-motion and accessible
alternatives. Do not force Web CSS rules or a universal duration onto native UI.

## Review the implementation

Open actual full-size rendered screens next to the accepted reference. Inspect
hierarchy, density, Chinese typography, alignment, images, controls and consistency.
Name the concrete defects that most damage the result, correct them, and inspect
the new render. Review one full key flow, not only the best isolated component.
Check applicable narrow/large-text, empty/error and theme variants. Operate or
watch motion at normal speed; test repeated actions, interruption, return and
Reduce Motion. Record actual environment and snapshot. Keep functional, visual,
motion and device results separate. A linter, compilation, arbitrary score or
self-awarded PASS cannot prove beauty. Leave unavailable checks NOT_RUN/BLOCKED.

Save explicit user choices with their reasons, scope and approved visual examples;
retrieve relevant choices at the next task. Do not treat one preference as a
universal theme, or claim these records train the model's weights.

Method notes adapted from [finesse-ui's design references](https://github.com/mouse-lin/finesse-skill/tree/c7a91448baf6e98fecf542915cdb7e3155bddc45/skills/finesse-ui/references),
with contextual scope and existing authorization preserved.
[MIT notice](../third_party/finesse-ui.LICENSE.txt).
