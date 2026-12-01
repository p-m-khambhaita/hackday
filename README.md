# Still Here — The quiet between visits

Six small first-person stories about memory, loneliness, access and the ordinary things that connect us.

[Play Still Here](https://p-m-khambhaita.github.io/hackday/) · [Watch the guided demo](https://p-m-khambhaita.github.io/hackday/?demo=1) · [Presentation deck](https://p-m-khambhaita.github.io/hackday/demo.html) · [Story, player guide and product design](https://p-m-khambhaita.github.io/hackday/product.html)

Play as Nell, Sam, Imani, or Nell’s adult child. Walk through a familiar room, handle a small task and make choices that change the objects around you. These are particular fictional lives: quiet days and infrequent visits matter as much as the moments when someone is there.

## The experience

- A viewport-filling first-person world with perspective geometry, furniture, window light, cast shadows and interactive objects. Desktop has no scrolling game page; phone play divides the display between the world and a dedicated control deck.
- A map of six unlocked tales in three acts. Every tale identifies its character, place and time. Death and grief require separate consent.
- Cinematic act/tale openings, mid-scene beats and endings with original artwork, manual pacing, captions, previous/skip controls and reduced motion.
- Small playable tasks with choices, interruptions and visible consequences. No reflex tests, memory quizzes, forced sensory filters or empathy score.
- WASD/arrows to move, click the scene (no holding) or **Mouse look** to lock the mouse, then move it to look and click or press Space to interact; Q/E or dragging also look. Escape releases the mouse. In choices, press 1–9 or use the arrow keys and Enter. Phone directional controls, turn buttons, A to interact and B for the map.
- Directed tasks with a floor trail, objective beacon and **Go to [object]** shortcut. Equivalent **Objects** controls preserve every story action, with help, contrast/text/motion settings and opt-in sound.
- An optional eight-highlight **Demo** tour with automatic walking and story choices, explanatory callouts, pause/resume, next, replay and exit. It skips grief and leaves saved story progress unchanged. Reduced motion uses camera cuts.
- Local progress, a notebook, a printable plan and public support links. No account, telemetry, private reflections or backend.

This is a **playable review edition**, not a claim to reproduce a disability or provide grief treatment. Disabled and bereaved contributor review, assistive-technology evaluation, physical-device testing and impact evaluation remain required. Playing time and emotional/behavioural outcomes are not established.

## Run and test

No build step, package installation or runtime CDN dependencies.

```sh
python3 -m http.server 8123
```

Open [the local game](http://localhost:8123). Relative paths support GitHub Pages at `/hackday/`. After an online visit, the service worker caches the game, artwork and product documentation. External support pages require a connection.

```sh
node --test tests/*.test.cjs
```

## Documentation

- [PRD](PRD.md): purpose, revised story structure, fullscreen interaction and release criteria.
- [Player guide](docs/player-guide.md): controls, map, help and troubleshooting.
- [Story bible](docs/story.md): characters, acts, tales and marked spoilers.
- [Intended journeys](docs/journeys.md): first visit, returning, object controls, grief and support.
- [Product design](docs/product-design.md): interface, narrative and design rationale.
- [Research](docs/research.md): sources and limitations.
- [Art direction](docs/art-direction.md): original generated assets and provenance.
- [Development verification](docs/qa.md): browser checks and remaining review.
- [Technical context](CONTEXT.md): current files, state and remaining work.

The earlier companion-led Sunday-book prototype is retained at `book.html` with its own save data and regression tests. It is not the primary game. Older `js/app.js`, `js/fx.js`, `js/audio.js`, `css/style.css` and `vr.html` are unlinked references.
