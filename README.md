# WHEN THE SHADOW TURNS

[![make.fun](https://make.fun/badge/best-stealth-game-20261216-1200.svg)](https://make.fun/c/best-stealth-game-20261216-1200)
[![rank](https://make.fun/badge/best-stealth-game-20261216-1200/Abkhas/stealth-vm20-20261217/rank.svg)](https://make.fun/c/best-stealth-game-20261216-1200)
[![reward](https://make.fun/badge/best-stealth-game-20261216-1200/Abkhas/stealth-vm20-20261217/reward.svg)](https://make.fun/c/best-stealth-game-20261216-1200)

**Your echo knocks 3.5 seconds late. Wardens answer it, not you —
and the only safe ground is a shadow that will not stay.**

A top-down stealth game in the sundial courts: **36 courts x 4
sun-hours = 144 levels, 9 districts, 10 warden kinds, 432 medals,
663 warden shifts, 933 hides, 6 priced tools, $73,660 of bells**
(summed from the campaign data by `tools/verify.mjs`, never typed
twice). Every step leaves an echo that knocks where you stood:
at First Light walking echoes knock after **3.5 seconds**,
sprinting after **2.5 seconds** and louder, crouching is silent
but slow. Each sun-hour shortens the echo (3.5s, 3.0s, 2.6s,
2.2s at Last Bell) while cones lengthen and patrols quicken, so
the same court plays four different ways. One great gnomon shadow
sweeps every court: inside the turning band you are unseen even
in a cone, but the band moves and its edge leaves you on a
countdown. A warden who hears an echo investigates that empty
corner — *she thinks you are here* — then searches while her
interest decays to zero. Slip past while she hunts your past.

In level 73, Sundial Court at First Light, you carry the **$500
bell** with a $118 purse at a near-miss 86% and falling: **sprint
the dial in 4s** and your echo knocks 2.5s behind you, **crouch
silent for 11s** and lose the $60 medal, or **pebble the canal
for $18** so Captain Sorrel Vane hunts the wrong bank. Caught in
a cone, the $500 bell is Sorrel's. Five named wardens hold the
court with live countdowns: Sorrel turns in 0.4s, Bram dozes and
wakes in 4.0s, Tove watches with a fixed cone, Ansel searches at
38% and losing you, Mireille reads the shadow edge with 6.0s
left. Ten warden kinds play differently across the campaign —
Patrollers loop, Listeners hear echoes twice as far, Lanterns
sweep wide cones, Sweepers turn fast, Bellkeepers reach an echo
before it fades, Dozers wake only on loud echoes, Watchers never
move their cone, Searchers decay slowest, Shadowreaders watch
the shadow edge instead of the court, and Captain Sorrel Vane
hears farthest and searches longest. Six priced tools each carry
a loss: pebble $18 (search +2s where it lands), muffle wraps $26
(8s silent, crouch speed), wind chime $34 (three echoes, every
warden hears ring 3), dust veil $41 (breaks a cone for 2s,
glitter echo at 1s), borrowed sandals $52 (5s silent sprint,
then one loud squeak), meridian key $63 (side gate, but its
bell tolls). Detection peaking at 70–99% is a near miss;
finishing under 70% is *never noticed* and earns the third
medal, and every level ends in a debrief: where she thought you
were is where you were 3.5 seconds ago. A headless bot pricing
sprint, shadow-walk, crouch, pebble and muffle at every cover
gap finishes **all 144 levels never noticed**, spends $4,472
across the campaign and never peaks above 69% — measured, not
claimed.

Play: WASD or arrows move, Shift sprint, C crouch, 1–6 tools,
Space pause, G court almanac, T next level, R retry. Serve the
folder and open `game/index.html` in a desktop browser; no
network, no build. Verify counts, echo and shadow rules and the
bot campaign with `node tools/verify.mjs`; re-render the
screenshots with `python3 tools/render-screenshots.py`.
