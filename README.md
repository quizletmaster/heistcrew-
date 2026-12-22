# Heist Crew

A co-op pixel-art heist game for 1 to 4 players, in the browser. Sneak in, crack the vault, load the van, survive the chase, and spend your cut in the store.

**Play:** https://quizletmaster.github.io/heistcrew/ (after GitHub Pages is switched on, see below)

![Title screen](screenshots/1-title.png)
![Four players in the casino](screenshots/3-casino.png)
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
- `test/online.js` and `test/play.js` play the game in real browsers (they need `npm i playwright peer`)

## Ideas for later

- More maps, for example a train or a cruise ship
- A shared leaderboard for the daily job (needs a database)
- Computer-controlled crew mates
