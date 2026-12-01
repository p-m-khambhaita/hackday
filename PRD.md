# Still Here — PRD v4: The quiet between visits

*A full-screen collection of small, first-person playable stories about memory, access, loneliness and connection.*

**Direction updated 1 December 2026.** This edition replaces the scrolling, companion-led game as the primary experience. The player acts as the person living through a particular ordinary day. A neighbourhood map connects six tales across three acts. The former Sunday-book game remains a separate companion archive, not the main play surface.

This is a playable review edition, not a validated intervention. The [current-state record](CONTEXT.md) records implementation and verification. Lived-experience review, assistive-technology evaluation, playtime validation and impact research remain release gates. Do not claim accessibility conformance, medical fidelity or therapeutic benefit from implementation checks.

## Contents

1. [Purpose and audience](#1-purpose-and-audience)
2. [The experience promise](#2-the-experience-promise)
3. [Story and emotional structure](#3-story-and-emotional-structure)
4. [Acts, tales and map](#4-acts-tales-and-map)
5. [Playable story system](#5-playable-story-system)
6. [Full-screen presentation](#6-full-screen-presentation)
7. [Controls and accessibility](#7-controls-and-accessibility)
8. [Cinematics, art and sound](#8-cinematics-art-and-sound)
9. [Portrayal and evidence](#9-portrayal-and-evidence)
10. [Grief, reflection and support](#10-grief-reflection-and-support)
11. [Saves, privacy and delivery](#11-saves-privacy-and-delivery)
12. [Success and release criteria](#12-success-and-release-criteria)
13. [Scope and next decisions](#13-scope-and-next-decisions)
14. [Presenting the product](#14-presenting-the-product)

Companions: [product and player guide](product.html), [story bible — marked spoilers](docs/story.md), [intended journeys](docs/journeys.md), [player help](docs/player-guide.md), [design specification](docs/product-design.md), [research](docs/research.md), [art provenance](docs/art-direction.md), [presentation deck](demo.html) and [presentation script](docs/demo-script.md).

## 1. Purpose and audience

Help the general public notice experiences and barriers they may overlook, understand the value of autonomy and accessible environments, and appreciate ordinary connection. Offer a gentle, optional place for bereavement reflection and public support information.

Accessibility is both the subject and a product requirement. Disabled people must be able to play the experience that represents them. The primary audience includes adults with little direct understanding of the portrayed situations; disabled people, older people, carers and bereaved people are players and contributors, not merely subjects.

The intended feeling is: **“I had not noticed how much that ordinary moment could involve. I want to listen, make room and value the time we have.”** Avoid gratitude built on comparing a non-disabled life with a supposedly worse disabled life. No character exists to frighten the player into appreciating their own circumstances.

### The problem

People are told facts about dementia, hearing loss, sight loss and loneliness. Facts rarely show what an ordinary day asks of someone living with them, or the small change that makes it easier: a recipe step clipped in place, a time written down, pots put back where someone keeps them. Empathy exercises often fail the other way. They simulate a condition, which is inaccurate and can claim too much, or they invite pity.

Still Here puts the player in a particular person's day, with a task, a choice and a consequence, and treats that person's autonomy as the point.

| Player | Need | How the product answers it |
|---|---|---|
| Adult with little direct experience | Notice a barrier and a useful response without being lectured | First-person tales with a task, a changed object and a plain response; no score or lesson screen |
| Disabled or older player | Play a story about people like them without being excluded or distorted | Complete text routes, no access-interface distortion, characters with preferences and contributions |
| Carer or family member | Recognise ordinary moments and what helps | Specific moments (a clipped recipe, a postponed visit, a written time) and a practical takeaway |
| Bereaved player | Choose whether to engage with loss | Separate optional tale, own warning, leave at any time, public support links |
| Presenter or reviewer | Understand and show the product quickly | Guided tour, searchable guide and a presentation deck (section 14) |

**Non-goals.** It is not a diagnosis, treatment, training certificate or accessibility audit. It does not simulate conditions, score empathy, time the player or require a feeling. It is not a complete portrayal of any condition, and it collects no personal data.

Initial language is UK English. Support links clearly belong to named UK organisations. Assume no gaming experience, no headphones, no fast reading, no precise aim and no personal disclosure.

## 2. The experience promise

The game should feel like entering a place and inhabiting a task, rather than reading an illustrated lesson about somebody else.

- **A whole viewport:** the game occupies the browser viewport. Desktop has a first-person world with a restrained HUD. Phone has a scene above a dedicated lower control deck. Ordinary play does not scroll a webpage.
- **A clear identity:** each tale names who the player is, where they are and what they want before control begins. The perspective persists for the tale.
- **A small, playable situation:** walk, look, inspect, pick or arrange an object, make a request, recover a task, decide what to leave for another day. The scene reacts to those actions.
- **A particular life:** hobbies, habits, humour, preferences and ordinary competence appear alongside difficulty. The condition is not the character.
- **Quiet that matters:** many moments occur alone. A call may go unanswered; a visit may be weeks away. People can be loved and still be lonely. One kind exchange does not solve that.
- **Agency throughout:** pause, change access settings, choose a different tale, skip a cinematic, leave grief, or go straight to support without punishment.

A first-person viewpoint is a narrative technique. It does not give a player complete knowledge of another person's condition or life.

## 3. Story and emotional structure

The central subject is **the days between visits**. The Sunday book remains a modest recurring object: a place for a recipe, a note, a sketch or something worth passing on. It begins as an ordinary project, not a memorial and not an assignment to perform gratitude.

Nell is an older retired teacher who enjoys baking and has definite ideas about her cake. Her adult child and granddaughter Ruby care about her, but they are not physically present every day. The first tale begins in a familiar kitchen on a quiet day. A small interruption makes it harder to return to a familiar task. A later tale shows Nell choosing how to work after a dementia diagnosis. The two tales are points in her fictional life, not a universal medical progression.

Sam lives with hearing loss and enjoys drawing and bad jokes. His tale begins with a reason to go out, not a person waiting to be rescued. A café can contain people yet leave him outside the conversation. Imani is a blind gardener with established methods and strong planting preferences. Her tale concerns a familiar place whose information and arrangements have become less predictable. She remains the expert in her own routines.

The optional grief tale returns through Nell's adult child's perspective after a clearly signposted loss. The final tale belongs to continuing life and a possible connection; it must remain coherent when grief has been skipped. Do not disclose the skipped loss through the map, finale, artwork caption, save label or journal.

### Emotional grammar

Use specific details: the second mug left in the cupboard, a saved message heard again, the sound of a familiar appliance, a chair that remains unoccupied, a recipe note intended for someone who will visit later. Let objects acquire meaning when revisited.

Avoid constant nearby helpers, a crowd assembled on demand, sudden reconciliation, sentimental speeches and a narrator telling the player what they ought to feel. Absence does not prove abandonment. Loneliness is not inevitable in older age or disability, and wanting quiet is different from unwanted isolation.

Each tale has a small arc: **intention → action → complication → choice → changed situation → unfinished life beyond the scene**. The ending can be a meaningful step without a complete resolution.

## 4. Acts, tales and map

The map is the primary contents screen. All tales are selectable; no points, locks or prerequisite moral choices. Group stories by act, identify the character and setting, and show local progress. Mark the grief tale as optional before selection. Map selection starts or resumes that tale with its identity and context.

| Act | Tale | Player and situation | Emotional purpose |
|---|---|---|---|
| I — The quiet hours | An extra place | Nell, alone in her kitchen, begins a familiar recipe and a page for Ruby. | Establish her skill, preferences and an ordinary wish for connection before a lost-thread moment. |
| I — The quiet hours | The afternoon between calls | Nell, later, chooses how to approach a task after diagnosis. | Show changing needs, retained agency and the effort of a day without constant company. |
| II — The distance between us | Across the table | Sam, at the café, tries to obtain a complete plan and have a place in the exchange. | Show social exclusion within a populated place, useful communication choices and Sam's contribution. |
| II — The distance between us | Where I left it | Imani, in her greenhouse, follows familiar methods and responds to changed arrangements. | Show knowledge and autonomy alongside avoidable barriers. |
| III — What stays | The cup in the cupboard | Nell's adult child, in a separately optional return after bereavement. | Let absence be felt through a small choice without prescribing a response. |
| III — What stays | A place for next week | Sam, preparing a low-pressure invitation and a shared place in the garden. | Leave room for pleasure, uncertainty and future contact without declaring loneliness or grief solved. |

The shipped [story data](js/presence-story.js) is authoritative for exact tale titles, identities, time cards, object actions and endings; the [story bible](docs/story.md) records the rationale. Changes must update both.

Target a satisfying small tale at around **5–10 minutes** and the complete collection at **45–60 minutes** with optional inspection. These are design targets, not measured durations. Do not inflate length with waiting, repeated walking, unskippable cutscenes or grinding. Test whether each tale earns its length.

## 5. Playable story system

The core loop is **orient → act in the room → notice a change → choose how to continue**. Story text supports the action. It must not replace every action with a long dialogue card.

Each tale defines:

- Character, place, time, aim, content note and cinematic opening.
- An explorable room with recognisable objects and landmarks.
- A sequence of small tasks with short first-person thoughts.
- Object actions with immediate responses and persistent scene state.
- Non-essential inspection that adds character rather than hiding mandatory clues.
- A brief ending, reflection and route back to the map.

An interruption occurs because of an authored event after an action, not because the player failed a hidden timer. Returning to a task may require consulting a note, checking an object or choosing a smaller next step. Do not arbitrarily invalidate a correct action to manufacture helplessness.

Meaningful alternatives can change an arrangement, information, a request, pace or stopping point. They need not branch the entire plot. The visible state and response must honestly reflect the choice; do not imply a later consequence that the state does not track.

### Finding interactions

Each tale follows an authored sequence of small tasks. The active goal names what to do now; a concise first-person thought gives it context. A floor trail follows a collision-safe route, and a diamond beacon frames the next useful object. These are guided scenes, not open-world scavenger hunts. Incidental inspection is optional.

The HUD's **Go to [object]** button names the destination and places the player at a safe view without choosing an action. **Objects** provides the equivalent named-button route with the same actions and consequences. Written labels, the goal and the object list preserve the guidance without colour, precise aiming or interpretation of the floor trail. The trail is static under reduced motion and updates with the task and environment.

No score grades empathy, memory, hearing, independence, loneliness or grief. Tale progress may be recorded. A stopped task or skipped tale must not become a moral failure.

## 6. Full-screen presentation

Use the whole available browser viewport with safe-area support. Native browser fullscreen is optional; the game must work when fullscreen permission is unavailable.

### Desktop

A first-person canvas world occupies the play surface. Keep the HUD small: act/tale and character, current intention, target label, pause/map/settings/help. Short captions and choices appear in a controlled overlay. A scene transition changes the composition, lighting or framed artwork rather than sending the player down a webpage.

### Phone

Use a two-part portrait layout: the upper region shows the scene and the lower region is a dedicated control deck. Aim for approximately half the available height each; allow the ratio to adapt to safe areas, landscape, enlarged text and very short screens. The lower region contains the current thought/goal, action choices, directional and turning controls, and clear A/B-style actions with words as well as letters.

Controls must never cover the information they operate on. Text must not be shrunk or clipped merely to preserve an exact 50/50 split. Paginate longer thought/caption sequences and use concise authoring. The page itself must not scroll during ordinary play.

### Panels and reading

Map, help, settings, content notes and support are deliberate overlays. Use readable sections and explicit navigation. Accessibility takes precedence when extreme text enlargement requires a scrollable reading panel; never trap or truncate content. The separate product documentation is a normal readable, searchable, scrollable page and is not part of the game viewport requirement.

## 7. Controls and accessibility

Provide equivalent spatial and semantic routes to every essential action. The object list is not a shortened story; it calls the same action handler and shares the same saved state.

- Keyboard movement and turning apply only while the play surface has focus. Tab leaves it. Do not intercept typing, browser commands or ordinary screen-reader navigation.
- Desktop: WASD or arrow keys move, Q/E turn, Space interacts with the nearby target, and Escape pauses while playing. **Mouse look**: a plain click on the scene, or the Mouse look button, requests pointer capture. No click-and-hold is needed. While captured, moving the mouse looks horizontally and vertically (bounded pitch), and a left click interacts with the targeted object. Escape releases capture; panels, interactions and leaving play release it automatically. Holding and dragging, and Q/E, remain available when capture is unavailable or declined. All overlays and choices use native controls with visible focus.
- **Choosing by keyboard.** In story choices, `1`–`9` picks the numbered option, ↑ ↓ ← → move between options and Enter or Space activates the focused one. Each option shows its number and the choice screen says so. The same arrows move between options in the map and panels (not inside form fields). Every option stays a native button.
- Touch supports a dedicated direction pad, turn controls, **A — Interact** and **B — Map**. Tap-to-step must work without a simultaneous hold or gesture.
- Do not require pointer lock, dragging, precision aiming, timed presses, chords, hearing, colour discrimination or camera movement to progress.
- Prefer at least 44 × 44 CSS-pixel targets for game controls.
- Offer readable text, high contrast, reduced motion and an equivalent object route. Preserve settings between sessions.
- Keep full player captions distinct from what a character caught. Do not omit access captions to simulate hearing loss.
- Do not use a black-screen maze to depict blindness. Describe landmarks, routes and changed objects.
- No forced visual shake, blur, spinning, flashing or access-interface distortion. Reduced motion keeps meaningful state changes and removes ambient movement.
- Pause, overlays, backgrounding and loss of focus stop active movement and generated audio. Resuming cannot cause a catch-up jump or automatic story advance.
- Move focus to the new scene or panel heading, announce the change through a live region, and restore it to a meaningful target when closing.
- Keep content notes, map/leave, settings, help and **Skip to the plan** reachable from play, cinematics and choices.

Target WCAG 2.2 AA across complete routes. Settings, unit tests and an alternate interface do not establish conformance. Test with disabled players and assistive technologies. [W3C](https://www.w3.org/TR/WCAG22/)

## 8. Cinematics, art and sound

Each act and tale needs deliberate framing: a held image, place and time, named perspective, short text and transition into the task. Three manually advanced opening frames establish the scene. In-tale cinematic beats can mark an interruption, elapsed time or a changed meaning. Every meaningful event must have text; a visual description makes the artwork's role clear.

Provide continue, previous where applicable, skip and pause controls. Ordinary play never advances the story automatically. Skipping retains essential identity and objective. Replay must not overwrite saved task progress or bypass grief consent. The separately started product demo is the only timed presentation mode.

Art is original: procedural first-person rooms for play, with five generated illustrations for cinematic atmosphere. Material, light, spatial relationships and restrained motion create depth. Cinematic chapter pacing can be inspired by games such as Ghost of Tsushima without copying its footage, music, characters, dialogue, typography or branding. The existing assets' prompts and provenance are in [art direction](docs/art-direction.md).

Sound is opt-in. Calm and more detailed ambience are separate choices; no mode is required for the story. Music, ambience and effects should remain adjustable, with mono support. No full spoken performance is promised. Any future voice or signed material needs an appropriate performer, accurate transcript/captions and review. No uncomfortable tone or sudden loud effect by default.

Remotion is optional when a rendered sequence adds value; it is not a dependency of static gameplay. Player-paced in-engine cinematics are the current delivery approach.

### Guided product demo

Provide a prominent **Watch the guided demo** link in the product guide and a **Demo** control in the experience. The `?demo=1` link opens a preview; the visitor must choose **Start the demo tour** before movement or automatic choices begin.

The tour presents eight authored highlights: Nell's opening, the recipe cue, the postponed visit, her request about a later visit, Sam's complete player caption, Imani's moved pots, Sam's specific garden invitation, and the story map. It skips between selected moments rather than pretending to be a complete playthrough. Death-and-grief gameplay is always omitted.

The camera follows collision-safe walking routes and the tour selects a disclosed example action. It holds the choice for seven seconds, the first response page for nine seconds, and further reading pages for seven seconds. **Pause tour / Resume tour**, **Next highlight**, **Hide explanation / Show explanation**, and **Exit demo** remain available. The ending offers **Replay tour**. These are presentation timings, not a reading or gameplay requirement; pausing must preserve time remaining. Reduced motion replaces walking with immediate camera cuts. Normal play remains untimed.

Demo choices operate on a temporary story snapshot. They must not write or overwrite the player's progress; exiting restores the prior tale, task, response and presentation context. Comfort settings still work and remain the player's preferences. Panels, hidden tabs and browser back/forward-cache suspension stop tour timers and movement without a catch-up burst. Demonstrating an experience does not establish its emotional effect or accessibility.

## 9. Portrayal and evidence

Disability-simulation research is mixed. Two small undergraduate experiments found increased distress and pity without improved interaction attitudes. A review of 12 mobility-simulation studies found mixed benefits and harms, with inconclusive behavioural effects. Neither establishes the outcome of this game. [Simulation study](https://pubmed.ncbi.nlm.nih.gov/28287757/); [meta-analysis](https://doi.org/10.1371/journal.pone.0269357).

A narrative-game meta-analysis found a small average attitude effect with substantial variation and study-quality concerns. A qualitative study of 12 bereaved adults described meaning-making through games. These support experimentation, not promises of lasting behaviour change or grief treatment. [Kolek et al.](https://doi.org/10.1016/j.cedpsych.2023.102225); [Eum and Doh](https://pubmed.ncbi.nlm.nih.gov/37588246/). Full notes and the supplied Perplexity review are reflected in [research](docs/research.md).

This design is an inference from that evidence: particular fictional perspectives, actions that preserve agency, environmental barriers, reflection and a route to practical consideration. It also acknowledges that symptoms, fatigue, pain, loneliness or grief may remain after an adjustment.

| Subject | Required portrayal boundary |
|---|---|
| Dementia | A particular person's task and preferences. No memory exam, forced failure, shame or universal progression. [Alzheimer's Society](https://www.alzheimers.org.uk/about-dementia/stages-and-symptoms/dementia-symptoms/how-to-communicate-dementia) |
| Hearing | Full player captions, character-specific preferences, useful communication and a contribution. Do not equate acquired hearing loss with every Deaf experience. [RNID](https://rnid.org.uk/information-and-support/hearing-loss/communication-tips/) |
| Blindness | Familiar strategies, environmental information and autonomy. No helpless maze or assumption that sight is the only way to know a place. [RNIB](https://www.rnib.org.uk/get-involved/volunteer/helping-you-help-others/) |
| Loneliness | Unwanted absence can coexist with love and independence. Quiet can also be chosen. Do not imply every older or disabled person is lonely or that contact fixes everything. |
| Grief | Optional, unscored and without stages, closure trophies or prescribed rituals. [Cruse](https://www.cruse.org.uk/understanding-grief/managing-grief/how-support-someone-who-grieving/) |
| Accessibility | Show barriers in environments and interactions while retaining individual experience and choice. [Scope](https://www.scope.org.uk/social-model-of-disability) |

## 10. Grief, reflection and support

Ask separately before entering death-related material, including when resuming a save. Leaving or declining must reveal no loss-specific scene behind the warning. The map and finale provide a complete route around it.

Reflection may invite a useful access habit, a moment of connection, a thought about an ordinary pleasure, or nothing today. Do not demand a gratitude declaration, real-life contact, forgiveness, a disclosure or a specific emotion.

Support is reachable without playing. Keep information general and link to NHS, GOV.UK or named charities. Do not invent statistics, medical claims or phone numbers. This experience does not assess or treat a health condition or grief.

## 11. Saves, privacy and delivery

Save only versioned local story progress, recognised choices, current tale/step, a pending chosen response where needed, suitable position data and access preferences. Reloading after a choice must restore its unfinished response rather than silently skip the consequence. Do not collect names, diagnoses, financial data, free-text grief accounts or telemetry. No account or cross-device synchronisation.

Explain that browser storage can be unavailable or cleared. A failed save must not stop play. Reset requires confirmation and preserves access preferences where practical. Existing companion-game saves must not be mistaken for the new first-person save schema.

Static GitHub Pages delivery is non-negotiable: relative paths under `/hackday/`, no build step, backend, API key or runtime AI service. Pin any CDN dependencies; prefer no runtime dependency. New scripts, CSS, art and documentation belong in the versioned service-worker shell. Only this project's cache may be updated or removed. External support links require a connection.

## 12. Success and release criteria

After playing, a visitor should be able to describe a specific barrier, a character preference or contribution, and a useful response in a new situation. They should understand that the portrayal is particular, not complete. They should be able to find support and choose whether to engage with grief.

These are hypotheses. Tears, completion, time spent and a self-reported empathy score alone do not demonstrate impact.

Before release, verify:

1. **Playable structure:** every tale opens from the map, names its perspective, has reachable actions and exits, records consequences and reaches an ending without an unintended loop.
2. **Spatial/semantic parity:** every essential action works through movement and the object route, with identical story state.
3. **Viewport:** desktop and 375px phone play fit without page scroll; controls remain reachable at supported text settings and orientations. Reading overlays never clip essential information.
4. **Input and lifecycle:** keyboard-only complete route, touch step/hold controls, optional mouse capture/release and fallback, directed target/trail agreement, visible focus, pause, backgrounding, focus loss and cleanup.
5. **Safety routes:** content note and plan from every scene; grief consent on entry/resume; decline and exit leave a coherent route.
6. **Cinematics:** no forced advance in ordinary play, complete text, skip/replay, reduced motion and correct return to gameplay.
7. **Persistence/offline:** save/resume, invalid/absent storage, reset, old-save separation, local cached assets and external-link behaviour.
8. **Presentation:** no console errors, no unresolved assets, coherent artwork, legible HUD/captions, meaningful print output where offered.
9. **Human review:** disabled and bereaved contributors, older players, assistive technologies, physical devices and listening assessment.
10. **Formative evaluation:** clarity of identity and goal, understanding of loneliness without stereotypes, agency, useful learning and unwanted effects such as pity or false certainty.
11. **Guided demo:** explicit start, eight highlights, no grief gameplay, real route movement, pause/resume/next/exit/replay, explanation toggle, hidden-tab/modal/back-forward-cache suspension, and exact restoration of the original saved progress and pending response.

12. **Presentation deck:** five sections in order, the live product framed at its public address with the tour runnable from the deck, three timed script options that follow the slides and the tour, editable presenter slides, keyboard navigation, an offline-cached in-page document reader, and no invented claims about the presenter's own contribution.

Record completed checks and remaining limitations in CONTEXT.md. Do not substitute automated tests for human review.

## 13. Scope and next decisions

This edition prioritises six authored tales, first-person procedural spaces, a map, direct object actions, cinematic framing, phone controls and a complete descriptive route. It is not an open-world life simulator, diagnosis tool or treatment.

Further conditions, voice performance, sign-language content, localisation, gamepad support and richer animation need separate goals and review. Add them when they improve a specific experience rather than multiplying condition filters.

Before expanding, test whether a small tale feels like doing something in a life, whether its quiet moments are understood, and whether the player retains the character's individuality. Revise the story and interaction together.

## 14. Presenting the product

`demo.html` is a keyboard-navigable presentation deck for showing Still Here to an audience. It complements the in-game guided tour; it does not replace it.

**Structure.** A cover and five sections, always in this order:

1. **Who it's for and the problem it solves.** The problem and player table above, plus the hypothesis that afterwards someone can name a barrier, what the character wanted and a useful response. It is stated as a hypothesis, not a result.
2. **The live product.** The running game in a frame beneath its public address (`https://p-m-khambhaita.github.io/hackday/`), with *Open at its address*, *Start the tour* and *Restart*. The presenter's click on **Start the tour** is the explicit choice the in-game demo requires. A live caption names the highlight now on screen.
3. **What I did myself.** The presenter's own contribution, written by the presenter. The slide ships with an honest draft (direction, rules, review and testing, and AI coding agents for the build) and a marked place to add their own work.
4. **One thing I learned.** Draft: explaining is not understanding; the tales began to land when the player became the person with a task and a consequential choice.
5. **The next improvement.** Draft: a lived-experience review of the six tales with disabled and bereaved contributors, then assistive-technology and physical-device testing, then a small player study.

Slides 3 to 5 are editable in place and saved only in the presenter's browser; **Reset my edits** restores the drafts. The deck must never state a personal contribution, finding or result the presenter has not confirmed.

**Navigation.** ← → or the buttons move between sections; `0`–`5` jump; `S` opens the script, `D` the documents and `F` full screen. Shortcuts never fire inside editable text or form fields. Slides are text; transitions are fades and slides that stop under reduced motion.

**Speaker script.** `docs/demo-script.md` is the single source. The deck loads it into a side panel with three options (60 seconds, 2 minutes, 3 minutes) that follow the current slide. On the live slide, cues matching the eight tour highlights light up as the tour reaches them. **Pop out** opens the script in its own window, kept in step through a same-browser channel, so it can sit on a second screen. Script lines about the presenter are flagged `[edit]` for confirmation.

**Documents.** A reader lists the PRD, current state, player guide, story bible (spoiler-marked), journeys, design specification, research, QA record, art direction, presentation script, README and working rules, rendered from the same Markdown files and cached for offline use. Product guide and the game open in new tabs.

**Constraints.** No audio, no timers on the audience, no data collected, and nothing from the presentation is written to the player's game save. The tour inside the frame still omits grief gameplay.
