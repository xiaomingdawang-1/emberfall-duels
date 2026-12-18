# Build notes — Emberfall Duels

This entry was built with an AI coding agent (Muse, Meta's personal AI agent)
in a single session on 2026-12-18, at the request of the entrant, who approved
building it and asked to confirm before any submission.

What the agent did, in order:

1. Re-read the live bounty page and its full requirements, then downloaded the
   official kit (`/c/best-card-game-20261218-0000/kit`) to get
   `vendor/makefun-game.ts` (copied unchanged) and the starter layout/caps.
2. Designed an original game: a three-lane elemental duel (Ember/Grove/Tide
   wheel with +2 counter damage, Star as the neutral element), Resonance
   pairing, an opening boon draft, keyword beasts and spells, and a heuristic
   AI opponent ("the Warden") with three difficulties.
3. Wrote all source by hand in-session: `game/src/cards.js`, `engine.js`,
   `ai.js`, `audio.js`, `render.js`, `main.js`, `game/index.html`,
   `game/style.css`, plus `main.ts`, `serve.ts`, `README.md`, `LICENSE`.
   No libraries, fonts, images or sounds from outside; art is inline SVG,
   sound is WebAudio synthesis.
4. Tested the pure engine under Node with 900 AI-vs-AI simulated duels plus
   rules spot-checks (element bonus, Resonance, Guard redirection, Shield
   absorption, boons). Found a large first-player advantage and rebalanced
   (Warden life by difficulty, 6-card opening hand) until the mirror-match
   win rates were Story ~93%, Standard ~68%, Brutal ~33%.
5. Rendered the game in headless Chrome (Chrome for Testing headless shell)
   using the game's own deterministic `?shot=` staging states and saved four
   real screenshots (title, mid-duel, victory, defeat), then inspected them
   and fixed layout issues (hand clipping, title fan overlap, lane labels).
6. Ran `main.ts` locally to produce `dossier.json` and verify the hand-in.

Transcript bundle: the actual AI session transcripts must be bundled with the
kit CLI at submission time (`node cli/makefun.mjs bundle ...` from inside the
unpacked kit), which collects the harness's own session logs. This notes file
is a human-readable summary only and is **not** a substitute for that bundle.
Personal details of the entrant should be redacted with the bundle's
`--redact` flags as the requirements describe.
