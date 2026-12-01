# CONTEXT — Still Here

Living status doc. **Update this whenever you finish a slice of work.** Read `PRD.md` for the why and `AGENTS.md` for how to work here.

## What this is

A static, story-driven website about dementia, caring and preparing for death. Hack day project, 1 Dec 2026. Everything is fictional. This describes the running **v1 prototype**; the proposed v2 direction below is not implemented.

- Live: https://p-m-khambhaita.github.io/hackday/
- Repo: https://github.com/p-m-khambhaita/hackday
- Hosting: GitHub Pages from `main` / root. No build step.

## File map

| Path | What it does |
|---|---|
| `index.html` | All scenes as `<section class="scene" data-scene="…">`. Only one is visible at a time. |
| `css/style.css` | Design tokens (`:root`), per-act themes (`body[data-act]`), components, print styles, accessibility modes |
| `js/app.js` | Scene engine (`go(id)`), settings, tale cards, Acts I–III logic, plan checklist, PWA registration |
| `js/fx.js` | Visual effects: particle canvas + guiding wind, word swaps, collapse, cracks |
| `js/audio.js` | Generated ambient sound (Web Audio, no files). Off by default. |
| `vr.html` | Optional VR memory room (A-Frame) |
| `sw.js`, `manifest.webmanifest`, `icons/` | PWA (offline + install) |
| `PRD.md` | Proposed v2: accessible exploration game about inclusion, everyday connection and grief |
| `docs/research.md` | Sources, limitations, design implications and an optional independent research prompt |

## Scene order

`note` → `tale-1` → `act1` → `learn-1` → `tale-2` → `act2` → `learn-2` → `tale-3` → `act3` → `letter` → `tale-4` → `plan`

## Design tokens

- Fonts: **Shippori Mincho** (story, titles), **Atkinson Hyperlegible** (UI, body). Google Fonts.
- Colours: indigo `#1D2232`, moon paper `#E6E1D3`, lantern `#E3A247`, maple `#A33A3A`, moss `#6F8A66`, mist `#8E9AB0`.
- Each act sets `body[data-act]`, which changes the sky gradient and particles.

## Libraries (CDN, pinned)

- anime.js 3.2.2 (cdnjs)
- A-Frame 1.6.0 (VR page only)

## Settings (localStorage key `stillhere.settings`)

`motion` (full|reduced), `sim` (full|gentle|off), `text` (1|2|3), `contrast` (normal|high), `spacing` (normal|wide), `sound` (on|off). They're applied as `data-*` attributes on `<html>`.

## Status

- [x] PRD v1
- [x] Research-informed PRD v2 proposal (world and chapters not yet implemented)
- [x] Core scenes, Acts I–III, plan
- [x] Accessibility settings + content note
- [x] PWA + icons
- [x] VR room (basic)
- [ ] Peer test feedback
- [ ] Stretch: other neurological conditions wing
- [ ] Stretch: narration / audio description

## Known issues / notes

- Ticks on the plan are saved on this device only.
- Speech/VR features depend on browser support; everything has a non-VR path.

## Proposed v2 direction — 1 December 2026

- Primary goal: accessibility awareness and practical empathy for the general public, with appreciation of everyday connection and gentle grief support.
- PRD v2 proposes a 2D house/neighbourhood visited over several Sundays, laptop movement controls, Game Boy-style phone controls, and an equivalent semantic room interface sharing the same state.
- Complete-release target: 45–60 minutes plus optional exploration, with saved chapters and a shorter route. Includes hearing, sight, memory and grief chapters; timings and fictional supporting characters need validation.
- Research found mixed simulation outcomes. Do not equate distress or reported empathy with benefit. Build character agency, environmental adjustments and opportunities to practise supportive behaviour into each chapter.
- Existing code, content, assets and service-worker cache are unchanged. The current countdown, collapse effects and kindness scoring are v1 behaviour, not the v2 design.
- Next implementation slice: Milestone A in PRD.md — a 10–15 minute playable proof with connected spaces, both navigation modes, a complete hearing-access scene and an optional grief-scene sample for review.
- No lived-experience reviewers have been recruited and no efficacy or full accessibility validation has been completed. See docs/research.md for evidence and limits.
- Incorporated the user's Perplexity briefing after checking decision-relevant sources: added a concrete hearing scene without filters, a later transfer opportunity, earlier contributor involvement and an optional comparative-study design. The research notes record overclaims and unverified material; implementation scope remains Milestone A.
