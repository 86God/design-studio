# Motion planning within an accepted design

1. Read the shared task record, accepted visual direction, user journey and existing authorization. Product structure, typography, density, colors and navigation belong to ui-design-studio; inherit them instead of proposing three new product directions.
2. Inspect the relevant states, real values, action frequency, platform and existing motion. Select only transitions that explain feedback, causality, orientation or continuity; zero added animation is a valid outcome.
3. For each selected transition specify trigger, object, initial/current/target state, affected properties, continuity anchor, interruption, reversal and replay policy. Preserve completed streaming text and authoritative business values.
4. Define immediate input feedback, reduced motion, non-gesture alternatives and a platform-appropriate performance check. Prefer existing tokens and native mechanisms; recipe durations are tunable examples.
5. Prototype only unresolved motion questions, outside the target repository. Reuse an accepted solution; compare bounded variants when needed. Follow existing autonomous authorization rather than requiring another selection round.
6. View normal-speed operation, repeated actions, interruption and return. Record browser, native interaction, physical-device and production evidence separately in the shared task record.

For existing consumers of the planning example, audience, journeys, directions,
foundations and components refer to the inherited product decisions. states,
motion_semantics, accessibility, performance, prototype_decisions and
implementation_gates describe this motion pass. Do not recreate product foundations
or another set of task documents to populate these fields.

## Separate presentation from direct manipulation

Identify what drives a change. Entry or scroll-led storytelling follows a composed
sequence; dragging follows live input until release or cancel. A tap may need only
immediate acknowledgement. Combine these while keeping independent controls
independent and frequent work visually quiet.

For an expressive page, add a small sequence table to the shared record: region,
user purpose, trigger/driver, moving subject, resting state, interruption/return
and reduced-motion composition. Include quiet regions and the ending. Choose a
focal moment when content warrants one; do not impose an effect count or a new
effect in every region. Describe the visible result before implementation.

Choose the least machinery that provides the behavior: existing platform controls,
CSS/SVG or browser animation mechanisms, then an installed or justified specialist
library when needed. Keep essential content and controls accessible. Author a
usable resting state that survives missing JavaScript, delayed assets or an
unavailable enhancement; disabling motion must not leave content transparent or
offscreen. Simplify using target-device/frame-cost evidence, not a library name
or desktop recording as a performance guarantee.

These notes adapt [finesse-ui's motion discussion](https://github.com/mouse-lin/finesse-skill/blob/c7a91448baf6e98fecf542915cdb7e3155bddc45/skills/finesse-ui/references/motion.md).
Examples remain context-dependent. [MIT notice](../third_party/finesse-ui.LICENSE.txt).
