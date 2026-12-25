# Workout reminders

A small Cloudflare Worker that sends the training day reminders. The app works out the times on the phone and sends them here; at each time this sends an empty push, and the phone fills in the words. It stores a notification address and up to six weeks of times per phone.

It deploys from this folder when connected to the repository in Cloudflare (root directory `reminders`, deploy command `npx wrangler deploy`). There are no secrets to set. Put its address in `REMINDERS` in `config.js` and in `connect-src` in `index.html`.
