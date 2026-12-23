# Heist Crew

A co-op pixel-art heist game for 1 to 4 players, in the browser. Sneak in, crack the vault, load the van, survive the chase, and spend your cut in the store.

**Play:** https://quizletmaster.github.io/heistcrew-/ (after GitHub Pages is switched on, see below)

![Title screen](screenshots/1-title.png)
![Four players in the casino](screenshots/3-casino.png)
![On the catwalk of the moving train](screenshots/9-snowcap-express.png)
![Alarm in the Gold Reserve](screenshots/5-gold-reserve-alarm.png)
![The getaway](screenshots/8-getaway.png)

## Turn on the website

1. In this repo open **Settings**, then **Pages**.
2. Under **Source** pick **Deploy from a branch**, choose **main** and **/ (root)**, then save.
3. Wait a minute or two and open the link above.

## How a job works

1. Get past guards, cameras and lasers. Walking is quiet, running is loud.
2. Crack the vault (stop the dial in the green). Hacking the terminal turns the lasers off for good and the cameras off for 30 seconds.
3. Carry loot to the van until the target is met, then get everyone in.
4. The driver steers through traffic while the crew drops oil on the police.

If the alarm goes off the clock drops and police arrive. Teammates can free anyone who is caught.

| Role | Edge | Power |
| --- | --- | --- |
| Hacker | Sees cameras and lasers through walls, hacks fast | Blackout: cameras and lasers off for 8 seconds |
| Lookout | Sees guards through walls | Rubber duck: guards go and check the noise |
| Safecracker | Sees loot through walls, easier dials | Confetti pop: dazes nearby guards |
| Driver | Faster, carries 50% more | Calls the van to the nearest pickup spot |

You can swap to any role nobody else is using at any time, so solo works with all four.

## Maps

| Map | Danger | What is different |
| --- | --- | --- |
| Maple St. Savings | 1 | A small bank, good for a first job |
| Lucky Lobster Casino | 2 | A big open floor |
| Museum of Shiny Things | 3 | Lasers and lots of small treasures |
| Byte Tower | 4 | Glass walls and cameras |
| The Snowcap Express | 4 | A moving train. Go through the carriages past the guards, or along the outside catwalk. Tunnels knock you flat if you are still out there, so step inside when the whistle blows. Guards see half as far in a tunnel. |
| The Gold Reserve | 5 | Two vaults |

## Leaderboard

Three boards: today's daily job, yesterday's, and the best haul on each map. Most money wins, and a tie goes to the faster run.

There is no score server. Each player's browser keeps a copy of the board, and copies merge whenever players meet: in any online room, or after pressing **Get latest scores**, which connects to anyone else on the leaderboard screen at that moment. So you see the scores of people you have crossed paths with, directly or through someone else. Scores that make no sense are thrown away, but because they come from other people's browsers, a determined cheat could still fake one. A board that is always complete and harder to cheat needs a real database, such as Firebase, set up by an adult.

Inside a Claude artifact there is also a shared database, so scores stay up when nobody is online.

## Controls

| Keyboard | Does |
| --- | --- |
| WASD or arrows | Move |
| Shift | Run |
| E or Space | Use, grab, crack (hold for some things) |
| Q | Role power |
| F | Smoke bomb |
| 1 to 4 | Swap role |
| C | Crew messages |
| M | Blueprint |
| Esc | Leave |

Touch screens get a stick and buttons.

## Online

- **Make a room** gives a 4-letter code. Friends open the same page and type it in.
- **Quick match** joins a public room or opens one. There is no typed chat, only six preset messages.
- On GitHub Pages players connect straight to each other with [PeerJS](https://peerjs.com) (MIT, included as `peerjs.min.js`). It uses PeerJS's free public server to find each other, which can sometimes be slow, and some school or work networks block it. No account is needed.
- Inside a Claude artifact the game uses Claude's own rooms instead.
- One player's browser runs the guards. If that player leaves, another takes over and the job carries on.

Coins, items and best scores are saved in each player's own browser.

## Changing the game

The game is the files in `src/`. `index.html` is built from them, so edit `src/` and run:

```
node build.js
node test/maps.js          # checks that everything on every map can be reached
```

- Maps, store items, roles and difficulty: `src/02-data.js`
- Guards, cameras, alarm and chase: `src/04-sim.js`
- Pixel art: `src/05-art.js`
- Train scenery and tunnels: `src/06b-train.js`. Leaderboard: `src/07b-board.js`
- `test/online.js`, `test/play.js` and `test/board.js` play the game in real browsers (they need `npm i playwright peer`)

## Ideas for later

- More maps, for example a cruise ship
- Computer-controlled crew mates
