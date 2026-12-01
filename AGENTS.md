# AGENTS.md — how to work on Still Here

Instructions for any coding agent (Claude, Codex, etc.) or human working in this repo. Two agents may be working at once, so **keep `CONTEXT.md` current**.

## Before you start

1. Read `PRD.md` (what and why) and `CONTEXT.md` (current state, file map).
2. Run `git pull` first. Make small commits with clear messages. Push often.
3. Claim your work: add a line under "In progress" below with the files you're touching. Remove it when done.

## In progress

- Codex: guided demo tour follow-up (index.html, js/presence.js, js/presence-demo.js, js/presence-world.js, css/presence.css, product.html, docs/, PRD.md, README.md, CONTEXT.md, tests/, sw.js).

<!-- e.g. - Codex: adding Parkinson's room (js/app.js act1 section, index.html #act1) -->

## Hard rules

- **Fictional and public content only.** No real people, no real bank names/logos, no LBG material, no real personal or financial data.
- **No API keys or secrets** anywhere in the repo or browser code.
- **Static only.** It must run on GitHub Pages with no build step. Use relative paths (the site lives at `/hackday/`).
- **Pin CDN versions** (e.g. `animejs/3.2.2`). Add any new cached file to `sw.js` and bump `CACHE` in `sw.js`.
- **Not advice.** Guidance wording must stay general and link to NHS, GOV.UK or the named charities. Don't invent statistics or phone numbers.

## Tone and content

- Warm, plain, respectful. Never mocking or horror-like about dementia.
- Sentence case. Active voice. Buttons say exactly what they do.
- Keep the content note and "Skip to the plan" reachable from every scene.

## Accessibility (non-negotiable)

- Everything works by keyboard; visible focus.
- Respect `prefers-reduced-motion` and the in-app motion setting (`html[data-motion="reduced"]`): no particles, no falling, fades only.
- Milestone A has no disability-distortion effects (`html[data-sim="off"]`). Any future optional effects must preserve a complete descriptive route and never distort access UI.
- Text sizes, high contrast and wide spacing must not break layouts. Test at 375px width.
- Moving focus on scene change goes to the scene's heading. Announce changes via the `#live` region.

## How the code is organised

- **Current game:** `index.html`, `css/presence.css`, `js/presence.js` (director), `js/presence-story.js` (authored first-person tales), `js/presence-world.js` (projected 3D rooms). Walking and Objects controls share one interaction path. Keep the main play surface within the viewport; preserve readable overlays at enlarged text sizes.
- **Retained prototype:** the following Sunday-book architecture now belongs to `book.html`. Keep its saves separate from the current game.

- `js/game.js`: shared state, `go(room)`, story interpreter, dialogs, settings, saves and journal. Walking and semantic buttons call the same `interact(id)` path. Never store a preview location over the first Sunday's save.
- `js/world.js`: canvas rooms, collision and movement. Respect pause/reduced motion; own and clean up animation callbacks/listeners.
- `js/story.js`: fictional dialogue and journal data. Every branch must have an exit; grief stays opt-in and unscored.
- `js/soundscape.js`: opt-in generated sound. No audio-only information. Stop/clean up sources when paused, hidden or off.
- `css/game.css` and `index.html`: current UI. Legacy `js/app.js`, `js/fx.js`, `js/audio.js`, `css/style.css` and `vr.html` are retained references, not the active game.
- Add story content as data, not inline in logic. Timers must have an owner and cleanup; room-local timers must not survive room changes.

## Testing checklist before pushing

- [ ] Full run-through from content note to plan, keyboard only
- [ ] Skip to plan works from every scene
- [ ] Reduced motion + effects off still make sense
- [ ] Phone width (375px), no horizontal scroll
- [ ] Plan prints cleanly (print preview)
- [ ] No console errors
- [ ] `node --test tests/*.test.cjs`
