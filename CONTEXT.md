# CONTEXT — Still Here

Living status doc. Update this when finishing a slice of work. Read [PRD.md](PRD.md) for the product direction and [AGENTS.md](AGENTS.md) for working rules.

## Current implementation — 1 December 2026

**Milestone A: the first playable Sunday.** The entry page now runs a 2D exploration game about inclusion, ordinary connection and grief. All people and events are fictional. The complete multi-Sunday game in the PRD is still planned.

- Live: https://p-m-khambhaita.github.io/hackday/
- Repository: https://github.com/p-m-khambhaita/hackday
- Hosting: GitHub Pages from `main` / root, relative paths, no build step or backend.
- Runtime: plain JavaScript, canvas, semantic HTML and generated Web Audio; no runtime CDN dependency or external assets required by the game shell.

Explore the kitchen, garden and sitting room. Nell, Sam and Imani have interests, preferences and contributions. Prepare cake, mugs and flowers, include Sam in a missed joke, share tea, then apply the communication learning when making the next invitation. Optional discoveries add to the journal. A separately confirmed later-Sunday preview explores Nell’s death without requiring a particular grief response.

No sensory-distortion effects, empathy score, punishment or timed story choices are used. `html[data-sim]` stays `off`. The story illustrates particular situations and adjustments; it does not reproduce a whole condition.

## File map

| Path | Responsibility |
|---|---|
| `index.html` | Game shell, walking/room views, dialogue and settings dialogs, journal, content notes and support links |
| `css/game.css` | Responsive presentation, touch layout, text/contrast/spacing/motion settings and print styles |
| `js/world.js` | Original canvas artwork, three room definitions, objects, collision, movement and interaction targets; exposes `SHWorld` |
| `js/story.js` | Plain dialogue data, branches, effects and predefined journal entries; exposes `SHStory` |
| `js/game.js` | Shared game state, progression, semantic room controls, dialogue rendering, focus, settings, saves, journal/print and service-worker registration |
| `js/soundscape.js` | Opt-in generated sound, room ambience, calm/immersive/custom modes, mix controls, mono and pause lifecycle; exposes `SHSound` |
| `sw.js`, `manifest.webmanifest`, `icons/` | Current game-shell cache and install metadata |
| `tests/*.test.cjs` | Zero-dependency Node checks for world navigation, story graph/progression, game integration, saves, audio lifecycle and offline shell |
| `PRD.md`, `docs/research.md` | Product goals, future scope, sources, evidence limits and evaluation plan |

The earlier `js/app.js`, `js/fx.js`, `js/audio.js`, `css/style.css` and `vr.html` are retained as reference files. `index.html` does not load them and the current service worker does not cache them. Their old scoring, collapse effects and countdown are not current gameplay.

## Interaction and progression

Walking and semantic room view call the same interaction handler and use the same story state. Room view lists people and objects as buttons; direct room navigation is available in both views. Switching modes preserves progress.

WASD/arrows move while walking controls have focus; E interacts. Letter/number movement and interaction bindings can be remapped, and Tab leaves the walking surface. Touch supports held movement or individual steps, larger buttons and left/right layouts. Settings include text size, high contrast, spacing and reduced motion, with the system motion preference used initially.

Four flags gate tea: `cake`, `mugs`, `flowers`, `samIncluded`. The gathering sets `teaReady`; Sam then offers the later invitation conversation, which sets `transferDone`. Introduction flags do not substitute for completing a scene. Optional objects and choices add predefined journal entries. Grief preview entry is explicit and returns the player to the first Sunday; opposite mug/company choices replace one another.

Sound starts only after a user action. Off, calm, immersive and custom modes share independently adjustable music, ambience and interaction effects, plus mono. There is no spoken dialogue or audio-only clue. Dialogs, explicit pause and backgrounding pause the world and sound.

## Storage, printing and offline use

- `stillhere.sunday.v1`: versioned progress, room/position, recognised story flags and one predefined takeaway selection.
- `stillhere.access.v1`: access, control and audio preferences.
- Storage is local to this browser. Storage failure leaves the session playable with an explanatory status. Confirmed reset clears progress and keeps settings; clearing browser data may remove both.
- Journal printing creates a text plan with discoveries, the selected takeaway and support links. Sharing uses the public game URL, not saved choices.
- The service worker caches the current shell and icons after a successful online visit. It removes older `stillhere-` caches on activation. Public support sites need a connection. Add runtime assets to `SHELL` and bump `CACHE` for runtime releases.

## Verification and remaining work

Run `node --test tests/*.test.cjs`. Tests check navigation/collision, story schemas and routes, repair/skip choices, and sound opt-in/pause/cleanup behaviour. Serve locally with `python3 -m http.server 8123`; no build or dependency installation is required.

Browser checks completed: ordinary Sunday through tea and the later invitation; repair after a dismissed conversation; switching walking/room views; keyboard interaction and direct plan access from dialogue; opt-in grief and restoring the original room after reload; mobile pause; 375px layout with extra-large text, spacing, high contrast, reduced motion and large touch buttons; offline reload and a further interaction; opt-in audio controls with no JavaScript errors during the online run. Print-media rendering was checked; the in-app browser does not support native print preview, so pagination remains to be verified in another browser. Audio quality has not been evaluated by listening.

A fresh complete first-Sunday route through preparations, Sam’s conversation, tea, the next invitation and the plan was also completed using Tab, Shift+Tab and Enter only. All 44 automated tests pass. These checks do not establish WCAG conformance or assistive-technology usability. VoiceOver/NVDA testing, physical-device checks, disabled and bereaved contributor review, and player evaluation remain outstanding. Do not claim measured empathy or grief benefits.

Milestone A’s 10–15 minute and the complete release’s 45–60 minute durations are planning targets, not tested play times. Full café, sight and memory chapters, the complete grief journey, additional conditions and expanded narration remain planned. Imani’s garden interaction introduces agency and a familiar strategy; it is not the complete proposed sight chapter.

The next product decision should use this playable slice to assess navigation, attachment to the characters, the communication/repair loop and transfer to a later conversation. See the PRD for reviewer involvement and release criteria.
