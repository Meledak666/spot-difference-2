# THE ALMOST ATLAS — Spot the Difference

[![make.fun · best-spot-the-difference-game-20261216-0400](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/Meledak666/spot-difference-2/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/Meledak666/spot-difference-2/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)

Entry for the make.fun bounty [**Make the best spot the difference game**](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400).

Every plate in this atlas was copied by a cartographer with ten small
secrets. Two paintings sit side by side — the original and the
cartographer's copy — and the copy disagrees in ten quiet ways. Click
either painting where they disagree; found errors are circled and
numbered on both plates while the counter shows how many remain.

## The atlas

Eight procedurally painted plates, eighty named differences, each with
its own journal entry and excuse:

1. **Aurora Observatory** — a bitten moon, a giving-up telescope, an owl
2. **Sky Harbor at Dusk** — airships, a lying clock, SKY HARBOR or HARBOUR
3. **Coral Tramway** — the 7:15 to the reef, a turtle commuter
4. **Oasis Caravan** — camels, date palms, the desert's only cloud
5. **Rain Alley, Neon** — RAMEN in rose or teal, a crate cat, wet light
6. **Alpine Clock Village** — a little train, a decorated pine, a skater
7. **Mushroom Shrine Forest** — a torii gate, a shrine fox, fireflies
8. **Lunar Greenhouse** — tomatoes under a black sky, a waning Earth

## Six ways to hunt

- **Expedition** — plate by plate, unlocks and three-star ratings
- **Blitz** — 100 seconds, wrong clicks cost five
- **Zen** — no clock, no penalties, free hints
- **Daily Plate** — today's seeded plate and eight chosen errors
- **Shuffle Atlas** — a random plate, eight random errors
- **Ghost Race** — beat the Ghost Cartographer to the last error

Combos pay more for consecutive finds, hints ring the hiding place,
the Echo Lens magnifies the same spot on both plates at once, and the
journal records every named error you have ever found (80 to collect),
with ten achievements alongside. Progress saves in the browser.

## Play

Open `game/index.html` in a desktop browser — it plays fully offline,
mouse and keyboard (arrows + Enter for the reticle, `H` hint, `M`
atlas, `J` journal, `P` pause). Or serve it:

```
node serve.ts        # http://localhost:8080
```

Sound is synthesized with WebAudio; there are no audio files, no
libraries and no network requests. All art is painted in code
(`game/js/art.js`) — both panels are drawn fresh every frame from the
same painters, with the copy's errors switched on by id, so animation
can never masquerade as a difference.

## Hand-in

```
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

copies `game/` and `screenshots/` to `out/` and writes `out/dossier.json`
with the vendored make.fun library in `vendor/makefun-game.ts`.

MIT licensed — see `LICENSE`.
