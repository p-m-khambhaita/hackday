# CONTEXT — Still Here

Read [PRD.md](PRD.md) for purpose and [AGENTS.md](AGENTS.md) for working rules.

## Current implementation — 1 December 2026

**The quiet between visits** replaces the scrolling companion-led experience as the primary game. It is a fullscreen first-person anthology with a map, six small playable tales, three acts and an emphasis on older people’s loneliness and infrequent contact. Every character and event is fictional.

- Live: https://p-m-khambhaita.github.io/hackday/
- Design/story/player guide: https://p-m-khambhaita.github.io/hackday/product.html
- Repository: https://github.com/p-m-khambhaita/hackday
- Hosting: GitHub Pages, main/root; static, relative paths, no build step.
- Plain JavaScript, Canvas 2D with projected 3D geometry, semantic HTML and procedural Web Audio. No runtime CDN, accounts, secrets or telemetry.

The player directly inhabits each tale’s named character: Nell on two different days, Sam in the café, Imani in the greenhouse, Nell’s adult child in separately optional grief, and Sam again in the final tale. A task and an inner-voice line orient each step. Interacting changes an object or information, gives a response and advances on the player’s choice. Solitude does not vanish as a reward for completion. Read the story bible for the current titles, timeline and spoiler boundaries.

## File map

| File | Responsibility |
|---|---|
| index.html | Current fullscreen shell, map, cinematic stage, world HUD, phone control deck and shared panels |
| css/presence.css | Viewport layout, 50/50 phone stage, cinematic framing, map, captions, settings and print |
| js/presence-story.js | Acts, six authored first-person tales, props/states, steps/actions, cinematic beats and endings |
| js/presence-world.js | SHPresenceWorld: six first-person room environments, projected geometry, lighting/shadows, camera movement/collision, object targeting and state |
| js/presence.js | Director: map, consent, scenes, interaction, captions, cinematics, focus, access, saves, notebook and support |
| js/presence-demo.js | Eight curated highlights, an owned demonstration clock, pause/block/restore hooks; no storage or DOM mutation |
| demo.html, css/demo.css, js/demo.js | Presentation deck: five sections, tour framed at its public address, editable presenter slides, script panel (with pop-out) and in-page docs reader |
| docs/demo-script.md | Single source for the three speaker-script options; parsed by the deck |
| js/soundscape.js | SHSound: opt-in calm/detailed ambience and generated music; pause/background cleanup |
| assets/cinematic/ | Five original generated illustrations; provenance in docs/art-direction.md |
| product.html, css/product.css, js/product.js | Searchable, printable product design, story and player guide |
| docs/ | PRD companion documentation, evidence and artwork records |
| sw.js, manifest, icons | Offline shell and install metadata |
| tests/*.test.cjs | Current and retained prototype regression checks |

The earlier Sunday-book prototype is retained at **book.html**. It uses js/game.js, js/world.js, js/story.js, js/campaign.js, js/perspective.js and css/game.css, experience.css, immersive.css, perspective.css. Its tests now read book.html. It has independent saves and remains cached as a retained local reference. It is not the current player route.

Older js/app.js, js/fx.js, js/audio.js, css/style.css and vr.html remain unlinked and uncached. Do not apply their countdown, scoring or collapse mechanics to the current game.

## Current architecture

SHPresenceStory is data. Each tale has a role, room, props, opening frames, ordered steps with target/action/effects/response, optional cinematic beats and an ending. Props can define state-specific labels/descriptions and visibility conditions. Keep authored prose in this file.

SHPresenceWorld owns rendering and movement. The controller owns keyboard input and locked-mouse deltas; the renderer owns canvas dragging. Walking, touch and Objects all reach the same controller interact(id). A collision-safe floor trail and objective beacon identify the next task. Go to [object] moves to a safe nearby viewpoint; it never solves a step. setState updates props and target without resetting the camera. Collision-safe walkTo/cancelWalk support the demo, with stale arrival callbacks discarded. There is no idle render loop. Normal play has no story timers.

The map never locks tales. Grief requires its own warning before entry or resumed entry; leaving is always possible. Named roles appear before control begins and stay in the HUD. Cinematic text advances manually; skipping reaches the same playable task. No sensory-distortion filters, blackout maze, scores, timed answers or therapeutic claims.

## Interface and access

Desktop uses the viewport for the room, with menus above and a concise caption/action deck below. The main page never scrolls. On phone, the top half is the world and the lower half holds captions/choices and directional, look and A/B controls. Long story lines are paginated. Reading panels may scroll when enlarged text or a short viewport requires it, so content is never deliberately clipped to preserve a visual rule.

Focus the scene to use WASD/arrows for movement, Q/E or dragging to look, Space to interact. Mouse look requests pointer capture only on an explicit click: a plain click on empty scene (via the world’s onEmptyClick) or the Mouse look button, with no hold or drag needed. While captured, a left click interacts with the target; Escape releases it. In choices, 1–9 pick the numbered option and arrows move between options (document keydown handler in presence.js, skipped inside form fields). Menus, interactions and leaving play also release capture. An unavailable-capture message exposes the drag/Q/E fallback. Tab leaves movement controls. Escape opens pause. Phone controls support held movement or a single step, with no required simultaneous button press. Objects is the equivalent complete story route; Go to [object] supplies a safe viewpoint. Full screen uses the browser API only after a user gesture; the normal layout already fills the viewport.

Settings include text size, high contrast, reduced motion, mono, sound off/calm/detailed and object controls after each step. Motion initially respects the OS preference. All dialogue and meaningful information are text; audio is decorative and opt-in. Pause, menus, interaction and backgrounding stop movement/audio. Support and content notes remain reachable from play, cinematics, map and panels.

## Saves and offline

- Current save key: stillhere.presence.v1. Schema version 1 stores current tale and per-tale step, recognised action flags, completion and opening-seen state. Pending choice indices preserve a selected response before Continue, including across reload. Controller validates saved IDs, indices and effects against authored data.
- Current preferences: stillhere.presence.access.v1. No typed private reflections or personal data are collected.
- The prior prototype’s stillhere.sunday.v1 and stillhere.access.v1 remain untouched; progression differs and is not silently converted.
- Start again (Pause, Settings and the title screen) confirms, removes stillhere.presence.v1, resets to the first tale and returns to the title; preferences are kept. The title button appears only when progress exists.
- Local storage failures keep the game playable and show a warning.
- Cache stillhere-presence-v8 includes both current runtime and retained prototype, five artwork files and product documentation. Only explicit same-project shell URLs are intercepted; the exact ?demo=1 navigation uses the canonical page cache. External support sites require network.
- Add new runtime/assets to SHELL and bump CACHE for each release.

## Guided demonstration

The header Demo toggle and product-guide link at ./?demo=1 open a preview; Start the demo tour is explicit. Eight curated highlights omit grief and skip intervening tasks. The director keeps an in-memory copy of the current screen, saved tale data, pending response and camera pose, suppresses writes during the tour and restores on exit. Demo data never replaces the browser save. User changes to comfort preferences persist.

SHPresenceDemo owns one timer, allows seven seconds per initial text page and nine before leaving a response, and offers Pause/Resume, Next highlight, explanation visibility, Exit and Replay at completion. Menus and backgrounding block the clock and movement. Reduced motion cuts to safe viewpoints. The phone demo uses 40% for the scene to make space for explanations; normal phone play remains half scene, half controls.

## Verification and review

Run node --test tests/*.test.cjs and serve with python3 -m http.server 8123. Tests cover authored graphs, renderer state/collision/input/cleanup, controller progression and consent, equivalent interactions, saved state, audio, product links and cache scope. The retained prototype’s tests remain separate regression evidence.

Final browser verification is recorded in docs/qa.md when available. Automated checks do not establish accessibility conformance or emotional impact. Outstanding: full VoiceOver/NVDA routes, physical-device touch/performance, browser zoom, native print pagination, sound listening review, disabled/bereaved contributor review and player evaluation. This is a procedural first-person 3D scene renderer with illustrated cinematic stills, not a motion-captured film or commercial-scale 3D production.
