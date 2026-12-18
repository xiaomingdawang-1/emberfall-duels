[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/xiaomingdawang-1/emberfall-duels/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/xiaomingdawang-1/emberfall-duels/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

Entered in the [make.fun "Make the best card game" bounty](https://make.fun/bounty/best-card-game-20261218-0000).

# Emberfall Duels

**Ember burns Grove. Grove drinks Tide. Tide quenches Ember.**

An original three-lane elemental card game for the desktop browser. You are the
Lanternkeeper; across the table sits the Warden of the Ninth Gate. Draft a boon,
spend growing lantern-energy, place beasts into three lanes to counter the
element wheel, ring Resonance bells by pairing elements, and reduce the Warden
to 0 life before the lanterns go dark.

Built for the make.fun bounty "Make the best card game"
(`best-card-game-20261218-0000`). Everything is original: rules, names, art
(inline SVG sigils), and sound (synthesised with WebAudio at runtime). No
network requests, no external assets, no build step.

## Play

- Open `game/index.html` in a desktop browser, or
- `node serve.ts` and visit <http://localhost:8080>

Mouse and keyboard: click a card, then a glowing lane/target; keys `1`–`8`
select a card, `Enter` ends the turn, `Esc` cancels, `H` opens help.
Three difficulties: Story, Standard, Brutal.

## How it plays

- **Energy** grows by 1 each round (up to 9). Hands start at 5 (the Warden 6,
  compensating for striking second); draw 1 per round; empty decks cause
  escalating fatigue.
- **Three lanes.** Ending your turn makes each of your beasts strike down its
  lane — the opposing beast, a Guard, or the enemy hero. Survivors strike back.
- **The element wheel.** Ember > Grove > Tide > Ember: an advantaged beast
  deals +2 damage, so lane placement is a counter-pick you can read and answer.
  Star beasts answer to no one.
- **Resonance.** The second card of one element you play in a turn rings its
  bell: Ember scorches the hero for 2, Tide draws, Grove heals 3, Star refunds
  1 energy.
- **Keywords:** Swift (strikes on arrival), Guard (must be struck first),
  Venom (destroys what it wounds), Shield (absorbs damage), Thorns (reflects),
  Rally (buffs neighbours), Stun (skips a clash).
- **Boons:** pick 1 of 3 at the start — extra life, energy, cards, shields,
  attack, or regeneration. 24 distinct cards, 26-card decks.
- **The Warden** removes what it can kill, counters your element in-lane,
  guards when behind, and takes lethal when it sees it. Difficulty scales its
  life, energy and how often it finds the best line.

Balance was tuned with 900 automated AI-vs-AI games through the real engine
(Story ~93% player-side wins in the mirror, Standard ~68%, Brutal ~33%,
average duel ~6.5 rounds).

## Layout

| Path | What it is |
| --- | --- |
| `main.ts` | make.fun entry program: copies `game/` + `screenshots/` to the output dir and writes `dossier.json` |
| `vendor/makefun-game.ts` | make.fun kit library, copied unchanged as required |
| `game/index.html` | the game page (offline, static) |
| `game/style.css` | the lantern-lit table, cards, animations |
| `game/src/cards.js` | card pool, element wheel, boons, SVG sigils |
| `game/src/engine.js` | pure rules engine (also runs under Node for tests) |
| `game/src/ai.js` | the Warden's heuristics |
| `game/src/render.js` | DOM painting, banners, floating combat numbers |
| `game/src/audio.js` | WebAudio-synthesised sound |
| `game/src/main.js` | flow, input, clash choreography, `?shot=` screenshot staging |
| `screenshots/` | 4 real renders: title, mid-duel clash, victory, defeat |
| `serve.ts` | tiny local static server (Node standard library) |
| `BUILD_NOTES.md` | how this entry was built (AI-assisted), for the transcript bundle |

## Hand-in check

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # writes out/dossier.json
```

Requires Node.js 22.18 or later. MIT licensed (see `LICENSE`).
