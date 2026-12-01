# AGENTS.md — how to work on Still Here

Instructions for any coding agent (Claude, Codex, etc.) or human working in this repo. Two agents may be working at once, so **keep `CONTEXT.md` current**.

## Before you start

1. Read `PRD.md` (what and why) and `CONTEXT.md` (current state, file map).
2. Run `git pull` first. Make small commits with clear messages. Push often.
3. Claim your work: add a line under "In progress" below with the files you're touching. Remove it when done.

## In progress

<!-- e.g. - Codex: adding Parkinson's room (js/app.js act1 section, index.html #act1) -->

## Hard rules

- **Fictional and public content only.** No real people, no real bank names/logos, no LBG material, no real personal or financial data.
- **No API keys or secrets** anywhere in the repo or browser code.
- **Static only.** It must run on GitHub Pages with no build step. Use relative paths (the site lives at `/still-here/`).
- **Pin CDN versions** (e.g. `animejs/3.2.2`). Add any new cached file to `sw.js` and bump `CACHE` in `sw.js`.
- **Not advice.** Guidance wording must stay general and link to NHS, GOV.UK or the named charities. Don't invent statistics or phone numbers.

## Tone and content

- Warm, plain, respectful. Never mocking or horror-like about dementia.
- Sentence case. Active voice. Buttons say exactly what they do.
- Keep the content note and "Skip to the plan" reachable from every scene.

## Accessibility (non-negotiable)

- Everything works by keyboard; visible focus.
- Respect `prefers-reduced-motion` and the in-app motion setting (`html[data-motion="reduced"]`): no particles, no falling, fades only.
- Simulation effects respect `html[data-sim]`: `full`, `gentle` (slower, fewer), `off` (show `.sim-note` descriptions instead).
- Text sizes, high contrast and wide spacing must not break layouts. Test at 375px width.
- Moving focus on scene change goes to the scene's heading. Announce changes via the `#live` region.

## How the code is organised

- `js/app.js`: `go(sceneId)` switches scenes. Each act has an `enter`/`leave` in `SCENES`. Timers must be registered with `later()` / `every()` so they're cleared on scene change.
- `js/fx.js`: effects. Check `FX.motionOK()` and `FX.simLevel()` before running anything moving.
- Add new content as data near the top of the relevant act section, not inline in logic.

## Testing checklist before pushing

- [ ] Full run-through from content note to plan, keyboard only
- [ ] Skip to plan works from every scene
- [ ] Reduced motion + effects off still make sense
- [ ] Phone width (375px), no horizontal scroll
- [ ] Plan prints cleanly (print preview)
- [ ] No console errors
