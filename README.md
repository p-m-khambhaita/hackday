# Still Here

An explorable Sunday about making room for each other, noticing ordinary joys and living with loss.

[Play Still Here](https://p-m-khambhaita.github.io/hackday/)

This is **Milestone A: the first playable Sunday**, a prototype of the larger game described in the [PRD](PRD.md). Visit Nell’s kitchen, garden and sitting room; finish a cake, meet her neighbours and help everyone take part in a conversation. A separate, optional glimpse of a later Sunday explores grief through a familiar mug, company and quiet.

- Walk with WASD or arrows and interact with E; movement and interaction keys can be remapped. Phone controls offer a Game Boy-style direction pad, action buttons, adjustable layout and tap-to-step.
- Switch to room view to reach the same people, objects, dialogue and discoveries through ordinary buttons. Both modes share progress and direct room navigation.
- Adjust text, contrast, spacing and motion. Sound is off by default, with calm, immersive and custom mixes available. All story information is text; there are no sensory-distortion effects, scores or timed challenges.
- Keep a local journal, choose an optional takeaway, print the plan and find public support resources. Saves stay in this browser; there are no accounts, analytics or private reflections to submit.

All characters and events are fictional. This is a reflection game, not medical, legal or financial advice. Play time has not been validated. The full chapters, lived-experience review and formal assistive-technology testing remain planned; the prototype does not establish improved empathy or grief outcomes.

## Run and test

No build step, package installation or runtime CDN dependencies. Serve the repository with:

```sh
python3 -m http.server 8123
```

Open [the local game](http://localhost:8123). Relative paths support GitHub Pages at `/hackday/`. The service worker caches the current game shell after a successful online visit; external support pages require a connection. Browser installation support varies.

Run the zero-dependency Node checks with:

```sh
node --test tests/*.test.cjs
```

The checks cover world navigation, story data and audio lifecycle. Browser and accessibility QA are also required; see [AGENTS.md](AGENTS.md).

## Project notes

- [PRD.md](PRD.md): purpose, evidence, milestones and release criteria.
- [CONTEXT.md](CONTEXT.md): current architecture, storage and known limits.
- [docs/research.md](docs/research.md): sources and research limitations.

Legacy v1 scripts, styles and `vr.html` remain as reference files. The current game does not load or cache them.
