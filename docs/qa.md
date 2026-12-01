# Playable review verification — 1 December 2026

The fullscreen anthology was exercised in a local browser at 1280 × 800 and 375 × 812.

- Completed all six tales using keyboard-activated world guidance, Space interaction and authored choices; all openings, three mid-scene beats and endings reached the map.
- Confirmed the separate grief warning before entry and support access after the final tale.
- Checked phone movement/turn/A controls, target guidance, map and first-person choice layout.
- At 375 × 812, the world occupied 406 pixels and the lower control deck occupied the remaining space above the safety footer. Document dimensions remained 375 × 812, with no page overflow.
- Large text, high contrast and reduced motion retained readable choices and support controls at that phone size. No sensory effects are applied.
- Browser error/warning log was empty during the checked route.
- Node regression suite passed: **176 tests**, covering both the current anthology and retained book.html prototype.

## Guided demo and mouse-look follow-up

- Verified explicit preview/start, automatic movement and example choices, pause/resume, next highlight, hidden/shown explanations, completion, replay and exit in the browser. A menu interruption during gentle-motion walking resumed and reached its target and response.
- Checked the demo at 1280 × 800 and 375 × 812, including large text, high contrast and reduced motion. The phone document stayed 375 × 812. Desktop story text and explanatory callouts occupy separate columns.
- The embedded browser refused native pointer capture. Confirmed the visible drag/Q/E fallback. Pointer-lock gesture gating, horizontal/vertical movement and release for menus have automated coverage; real capture still needs a supporting external browser check.
- Added regression coverage for repeated pause synchronization during automatic walking, focus/visibility interruption, old arrival callbacks, camera pitch restoration, preserved save/response and changed text size on return.
- Loaded `/?demo=1` with browser network emulation offline after caching; its explicit preview opened successfully. Restored network emulation afterward. Automated checks also cover canonical cache behavior under `/hackday/`.
- Checked the product guide header and contents at 375 pixels with no horizontal overflow. Its demo links lead to the explicit preview.
- Exercised Print this plan and inspected the print stylesheet: the game overlays are absent and public links print with their destinations. Native paginated printer output remains unverified.
- No browser console errors or warnings appeared in the checked follow-up route.

These are development checks, not a conformance or impact evaluation. Full VoiceOver/NVDA routes, physical phone testing, browser zoom, external-browser pointer capture, native print pagination, sound listening, disabled/bereaved contributor review and player evaluation remain outstanding. The offline browser check covered entry to the cached demo, not a fresh complete offline run of every tale.
