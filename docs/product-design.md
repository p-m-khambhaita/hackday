# Product design — The quiet between visits

Still Here is a full-screen playable anthology. Six small first-person tales explore memory, hearing access, blindness, loneliness and optional grief through particular fictional people. The aim is an inhabited day with a concrete task, not a scrolling article about somebody else's perspective.

This specification describes the current direction. [CONTEXT.md](../CONTEXT.md) records verification; [PRD.md](../PRD.md) carries requirements and evidence. The 45–60 minute collection length is a design target, not measured play time.

## Contents

- [Product promise](#product-promise)
- [Information architecture](#information-architecture)
- [Full-screen composition](#full-screen-composition)
- [Interaction system](#interaction-system)
- [Story and loneliness](#story-and-loneliness)
- [Map and cinematics](#map-and-cinematics)
- [Guided product demo](#guided-product-demo)
- [Accessible alternatives](#accessible-alternatives)
- [State, privacy and delivery](#state-privacy-and-delivery)
- [Review gates](#review-gates)

## Product promise

**Enter a person's day. Try an ordinary task. Notice what the room and the people around them make possible.**

The player controls Nell, Sam or Imani for a tale, with a clearly identified adult-child perspective in the optional grief tale. Characters have preferences, routines, contributions and room to decline. A first-person frame does not claim that a few minutes can reproduce a condition.

Emotional weight comes from specific objects and the days between contact. The world is not permanently full of supportive visitors. A call can go unanswered; a postponed visit changes an afternoon; an invitation can be useful without an immediate reply. Connection remains possible without being a guaranteed cure.

## Information architecture

| Surface | Purpose | Main routes |
|---|---|---|
| Title | Premise, content summary, begin/resume and comfort setup | Begin/continue, map, settings, note, plan |
| Story map | Select any of six tales grouped into three acts | Preview, enter/resume, replay a completed tale |
| Cinematic | Establish act/tale, identity, time, place and a change | Previous, continue, skip, menus and support |
| Play | First-person room, concrete objective, short thought and object actions | Walk/look, interact, Objects, Go to [object] |
| Demo | Explicitly started presentation of eight selected highlights | Start, pause/resume, next highlight, explanations, exit/replay |
| Control deck | Phone movement and action; desktop caption/choice layer | Direction/turn, A Interact, B Map, caption advance |
| Objects panel | Equivalent semantic target selection | Named objects, next-object label, same actions |
| Notebook | Predefined reflections from finished tales | Previous/next page, plan/support |
| Settings/help | Comfort and recovery without losing the task | Text, motion, contrast, sound, object-route preference |
| Plan/support | General reflection and public support links | Read, print, follow a public link, return |
| Product guide | Searchable documentation outside play | Story, journeys, help, requirements, research |

The product guide scrolls like a document. The game does not use page scrolling as navigation.

## Full-screen composition

### Desktop stage

The first-person canvas fills the browser viewport. A small top bar holds Map, Notebook, Settings, Pause and the optional native fullscreen control. The current tale/person and objective sit over the scene. A target prompt names the relevant nearby object. Captions and choices use a restrained lower layer; there is no permanent prose sidebar.

The visual world uses procedural perspective, room geometry, materials, furniture, light and recognisable objects. Camera movement responds to the player. Decorative motion is quiet, optional and stopped by reduced motion or pause. Do not obscure targets with lens effects or treat visual distortion as a disability experience.

### Phone stage and control deck

The scene occupies the upper region and the dedicated control deck the lower region, approximately half each in portrait. The deck contains a short first-person thought, paginated continuation or action choices, the direction pad, turn buttons and A/B-style controls with readable labels.

Use safe areas and available viewport height. Large text and short landscape screens may require an adapted ratio. Preserve content and targets before preserving a decorative proportion. Normal play must not require page scrolling. Access reading panels can scroll internally where needed; no essential information may be clipped to satisfy a fixed height.

### Reading and focus

Authored lines are short enough for the available panel. Longer captions are split into explicit pages with **Read on** controls. Ordinary play has no reading timer; the separately started demo uses pausable presentation timing. Scene and panel headings receive focus; changes are announced. Closing a panel restores a meaningful control or scene heading.

The current goal remains written and names the useful action. Help is never only a tooltip, colour or animation. Native title hints can supplement visible labels, but they do not replace **Controls and help**, **Objects** or **Go to [object]**. A static floor trail follows a collision-safe route; a diamond beacon and framing corners identify the target. The route is recalculated when the objective, environment or position changes sufficiently, without an idle animation loop.

## Interaction system

The loop is **orient → act → notice a consequence → decide how to continue**.

Each tale provides a room, object descriptions, eight or nine small task stages, action choices, short responses and an ending. A meaningful interruption follows an authored action rather than a hidden countdown. A familiar object may now have a different purpose; a note, placement or request can make the next step clearer.

| Interaction | What the player does | What must be observable |
|---|---|---|
| Move/look | Navigate and turn through a room | Stable landmarks, readable target and position |
| Inspect | Select a non-current object | Short characterful observation; no accidental progress |
| Act | Use the current task's object | Named choices, then response and state change |
| Arrange | Choose placement, cue or information | Persistent updated scene/description where authored |
| Request | Ask for a repeat, written detail or future arrangement | A specific response, not a magical promise of support |
| Guide | Choose **Go to [object]** | Named destination and safe view of the next useful object; no automatic decision |
| Object route | Choose **Objects** and a named item | Same choices and state as spatial interaction |
| Leave | Open map or plan | Saved progress, no moral penalty, no forced completion |

Use **Space** to interact while the canvas is focused; **WASD/arrows** move and **Q/E** turn. **Mouse look** requests pointer capture only after a player activates it, with horizontal look and bounded vertical pitch. Escape releases capture; drag and Q/E provide fallbacks. Phone uses directional and turn buttons with **A — Interact** and **B — Map**. The keyboard must be able to leave the canvas with Tab. Pointer capture, dragging and precise aim are optional.

These are directed playable tales, not an open-world scavenger hunt. The current task, named destination, trail and equivalent Objects action agree. Incidental discoveries add context without becoming hidden requirements.

No empathy score, diagnostic test, failure lives or timed pressure. The task can end with a smaller plan, rest or a request left for later.

## Story and loneliness

The three acts are:

- **The quiet hours:** Nell's first Sunday and a later afternoon after diagnosis.
- **The distance between us:** Sam's café and Imani's greenhouse.
- **What stays:** a separately optional grief return and Sam's invitation for another day.

The book, recipe, mug, sketch and familiar arrangement accumulate meaning through use. A character's needs do not erase their interests. A room can be quiet without being a symbol of helplessness.

Do not assume loneliness from age or disability. Distinguish chosen solitude from unwanted absence. Do not make family members villains because visits are infrequent, or summon a crowd to resolve the ending. The characters can value a future connection while doing something worthwhile today.

The optional grief tale is separately warned before any loss-specific scene. Declining it leaves a coherent final tale and support route. The finale does not disclose the skipped loss.

## Map and cinematics

The map is a navigable contents view with spatial placement, paths, act groupings and named tale controls. Every location also has a semantic button/list representation. Nothing is locked. Progress is a record of visits and tasks, not a measure of care.

A preview states person, role, situation, time and place. Entering a tale has three manually advanced cinematic frames. Held composition, title placement, letterboxing, original artwork and restrained motion establish mood. Mid-tale beats can mark an interruption or passage of time. Ending frames offer a changed situation and a return to the map.

Cinematic pacing may take inspiration from games such as Ghost of Tsushima; all writing, artwork and music remain original. No copied footage or branding. Generated stills are atmospheric illustrations, not recordings of every narrated action. Keep clear text and descriptions, skip and reduced-motion routes.

Sound is optional generated ambience: off, calm or detailed. Mono is available. No spoken performance or sound-only clue is implied. Listening quality and mix need human assessment; browser settings do not guarantee a safe device volume.

## Guided product demo

The product guide offers **Watch the guided demo**, linking to `../?demo=1` relative to this document. The link opens a preview rather than starting automatically. **Demo** in the experience opens the same explanation, followed by **Start the demo tour**.

Eight highlights explain the opening structure, a recipe cue, a postponed visit, Nell's request, Sam's complete captions, Imani's changed physical route, a specific garden invitation and the map. The presentation jumps between selected tasks. It omits grief gameplay and does not imply that the demonstrated actions are the only valid choices.

The camera walks along collision-safe routes, then an example action is selected. The tour holds a choice for seven seconds, its first response page for nine seconds and further reading pages for seven seconds. **Pause tour / Resume tour** preserves remaining reading time; **Next highlight**, **Hide explanation / Show explanation**, **Exit demo** and ending **Replay tour** are native controls. Reduced motion uses immediate cuts. A panel, hidden tab or browser back/forward-cache suspension stops timing and movement; resuming must not produce a catch-up burst.

The demo snapshots the current story into a temporary session and never writes its example choices to the player's save. Exit restores the prior task and response context. Comfort changes remain player preferences. The presentation is useful for a product review or a first look; it does not replace self-paced play or user research.

## Accessible alternatives

The object route has full story parity. A player does not have to steer, tolerate camera motion, hear audio or inspect imagery to finish a tale. Full player captions remain accurate even when a character missed a spoken detail.

Contrast, text and motion settings change the player's access, not the fictional person's ability. Keep the interface intact; no black-screen maze, disappearing navigation or forced memory failure. High contrast and reduced motion must retain every objective and state change.

Pause, overlays, backgrounding and blur stop movement and sound. Re-entry does not replay held inputs or advance ordinary play. The demo resumes only its remaining presentation time after the interruption ends. All meaningful controls have visible focus, native semantics and usable targets. At 375px, normal play fits the viewport; enlarged reading content remains reachable.

Target WCAG 2.2 AA through complete-route evaluation. No conformance claim follows from these features alone. VoiceOver/NVDA, physical-device input and disabled-player review remain necessary.

## State, privacy and delivery

The active entry point is `index.html`, loading `presence-story.js`, `presence-world.js`, `soundscape.js`, `presence-demo.js` and `presence.js`, with `presence.css`. Story content is data; the world owns rendering, collision, camera and lifecycle; the director owns screen transitions, state, choices, captions and panels. The demo module owns its highlight schedule and cancellable timer; the director supplies temporary scenes and restores the player's context.

The first-person save is distinct from the previous companion game's save. It stores local tale/step progress, recognised effects, completion/seen markers and a pending chosen response where needed. Reloading after a choice restores that response before advancing. Preferences use their own local key. There is no account, telemetry, free-text grief collection, backend or runtime AI dialogue.

The notebook contains authored reflections, not sensitive personal writing. Shared links are public URLs without saved choices. Printing uses the general plan and public links. Public support sites require a connection.

Static delivery uses relative paths on GitHub Pages and a versioned offline shell. All runtime and artwork assets belong in that shell. Cache cleanup must remain scoped to Still Here. The old companion game may remain at `book.html` as an archive without competing with the primary entry.

## Review gates

Check the data graph and every exit; spatial/Objects parity; saved step validation; map/replay; consent; keyboard/touch; optional mouse capture and release; guided target/trail agreement; viewport fit; reduced motion; captions; pause/blur/backgrounding; audio cleanup; offline loads; print output; and console errors. Demo checks cover explicit start, all eight highlights, temporary saves, response restoration, timer suspension, cancellation and restart. Physical-device mouse/pointer-lock and touch review remain required.

Then ask people with relevant lived experience to review language, agency and the playable consequences. Ask older players whether the quiet feels believable and whether controls get in the way. Test whether players remember the person's interests and can identify a useful response without believing they have experienced an entire condition.

Emotion, completion and time spent are not evidence of impact by themselves. Record unresolved concerns and revise the authored situations before extending the condition list.
