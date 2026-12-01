# Playable review verification — 1 December 2026

The fullscreen anthology was exercised in a local browser at 1280 × 800 and 375 × 812.

- Completed all six tales using keyboard-activated world guidance, Space interaction and authored choices; all openings, three mid-scene beats and endings reached the map.
- Confirmed the separate grief warning before entry and support access after the final tale.
- Checked phone movement/turn/A controls, target guidance, map and first-person choice layout.
- At 375 × 812, the world occupied 406 pixels and the lower control deck occupied the remaining space above the safety footer. Document dimensions remained 375 × 812, with no page overflow.
- Large text, high contrast and reduced motion retained readable choices and support controls at that phone size. No sensory effects are applied.
- Browser error/warning log was empty during the checked route.
- Node regression suite passed before this release. It covers both the current anthology and the retained book.html prototype; use `node --test tests/*.test.cjs` for the current count.

These are development checks, not a conformance or impact evaluation. Full VoiceOver/NVDA routes, physical phone testing, browser zoom, native print pagination, sound listening, disabled/bereaved contributor review and player evaluation remain outstanding. Offline behavior has automated service-worker coverage; a fresh browser offline walkthrough remains to be recorded. The guided demonstration feature is a separate follow-up.
