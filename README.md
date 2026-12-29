# +EXP

An installable, offline training log. It picks today's session, shows target weights and reps, runs the rest timer, and works out next time's targets from what you log.

No tracking or dependencies. Your log is kept in the browser on your phone. You need an account to use the app, and a copy of the log is saved to it. The app works offline once signed in.

**Do not commit your data file or backups here.** `.gitignore` blocks `*-data.json` and `plus-exp-*.json`.

## Install on Android

1. Open the app's address in Chrome.
2. Menu, then **Add to home screen**, then **Install**.
3. Open the app. Answer the questions to get your own plan, or load a backup.

## Change the program

Exercises live in `program.js` and the rules that choose them in `plan.js`. Edit those, then bump `VERSION` in `sw.js` and add a line for that version at the top of `news.json`, which is what people read when the app updates. Keep exercise ids the same or their history will not match.

## Files

| File | Purpose |
|---|---|
| `program.js` | Exercises, sets, rep ranges, weekly schedule, rest times |
| `plan.js`, `setup.js` | Turning answers into a plan, and the first-run screens |
| `match.js` | Recognising typed activities and injuries |
| `cycle.js` | Sessions that fit around a menstrual cycle. Answers stay on the phone unless the person ticks saving them online, which only the owner sees for now (`viewCycle` in `app.js`) |
| `coach.js` | Progression, lighter weeks, weight advice, export |
| `app.js`, `style.css` | Interface |
| `meals.js` | Ingredients, recipes, day targets, portion sizes, shopping list |
| `tips.js` | Short form cues for each exercise |
| `sprites.js` | Pixel figure: poses for each exercise, look options, outfits and backgrounds with the level that unlocks each |
| `sw.js` | Offline cache, updates, and the rest alert when the app is closed |

## The website

`site/` holds the page at plusexp.com. `site/worker.js` shows it there and the app everywhere else. `node tools/site/art.mjs` remakes its pictures. The sign-up box keeps emails in a Durable Object (`List`) and the owner reads them in the app under More, Waiting list. There, Let them in adds the person to Firebase and emails them the invite (`site/invite.js`). The sign-up box is checked by Cloudflare Turnstile once its secret is saved as `TURNSTILE_KEY` (the site key is in `site/worker.js`). Invites need two secrets on the plus-exp Worker: `RESEND_KEY`, and `FIREBASE_KEY`, a service account's JSON key whose role holds `firebaseauth.users.create`. The email's pictures come from `tools/site/mail.cjs` and `mail.py`. People sign in with a 6-digit code: `/code` emails it and swaps it for a Firebase custom token, which needs `firebaseauth.users.get`. The password email goes the same way, through `/password`, and needs `firebaseauth.users.sendEmail` on the same role. Without it, or if anything fails, the app falls back to Firebase's own plain email.

## Accounts

The app is invite only. To invite someone, add their email in Firebase (Authentication, Users, Add user) with any long password, then send them the link. They press "I have an invite" and get an email to choose their own password. With "Email enumeration protection" off (same Firebase page) the app says so when an email hasn't been invited; with it on, Google never tells the app. The lock is the Firebase setting Authentication, Settings, User actions, "Enable create (sign-up)", which must stay unticked. To open the app to everyone, tick it and set `INVITE` to false in `config.js`.

Sign-up uses Firebase Authentication and Firestore, and stays hidden until `config.js` holds a project and a contact email. `cloud.js` does the signing in and saving. When a log is replaced and something would be lost, the phone keeps the old one (last five) under More. Paste `firestore.rules` into Firestore's Rules tab: it is what stops people opening each other's data. Paste it again whenever it changes. The `pairs` part lets two people who swap links keep shared meals matched.

Run the logic tests with `npm test`.

Fonts: Press Start 2P and VT323, both under the SIL Open Font License (see `fonts/`).

## Bonus stages
Each full week ends with a quick game, a boss fight, a chest and a walk along the world map. The boss fight is a rhythm game: the exercises logged that week come down four lanes (push, pull, legs, move) in time with the music. None of it can be lost or missed, and the level counts either way. Chests give coins and sometimes a hat, pet or room item. A dragon egg is a rare find in the weekly chests; it hatches a full week later and grows. Matched partners also share a team boss. The art, bosses and odds are in `loot.js`, the games are in `game.js` and their tunes, for an 8-bit and a 16-bit band, are in `music.js`.
