# Morning Routine (PWA)

Plain HTML/CSS/JS. No build step, no login, no backend. Works offline once opened.

| File | What it is |
|---|---|
| `config.js` | **All routine data**: steps, times, breakfasts, audio, checklists, Tonight, groceries, shaving days, and `training`: the Tonal workouts (block by block), the two weekly 2-mile runs and the 4-week deload cycle. Edit this. |
| `app.js` | App logic. You shouldn't need to touch it. |
| `styles.css`, `index.html` | Look and layout. |
| `sw.js`, `manifest.webmanifest`, `icons/` | Offline support and the home-screen icon. |

## Put it on your iPhone

The app has to be on an `https://` address for iPhone to install it with offline support. Any free static host works (GitHub Pages, Netlify, Cloudflare Pages): upload this whole folder.

1. Open the https link in **Safari** on your iPhone.
2. Tap the **Share** button (square with an up arrow). On iOS 26, tap **⋯** first, then **Share**.
3. Scroll down and tap **Add to Home Screen**.
4. Keep **Open as Web App** switched on, name it "Morning", tap **Add**.
5. Open it from the home screen once while online. After that it works offline.

## Changing things later

1. Edit `config.js` (the comments at the top explain the format).
2. Upload the folder to your host again.
3. Open the app while online. It picks up the new version on that open; nothing to reinstall.

Your checkmarks, Progress log (Sunday check-ins and runs), and settings live only on the phone. Deleting the home-screen app deletes them, so use **Settings → Backup → Save a backup** now and then (on iPhone it opens the share sheet: Save to Files, AirDrop or Messages). **Restore from a backup** adds a saved file back; where the phone and the backup have the same day, the backup's numbers win.

## Training tracker

- **Tonal steps** show that day's blocks: sets, reps, mode, assistance and rest. Tap a block when it's done.
- **Deload counter:** Week 1 → 2 → 3 → 4 (deload) → 1, moving on every Monday from `training.cycleStart`. In Week 4 the app shows a banner, cuts one set from every block and marks Chains, Eccentric and Burnout off. Sunday's check-in and Sunday night's checklist say which week starts next. Settings → Training week fixes the week if you lose track.
- **Runs:** Thursday's steady run and Saturday's tempo run each log finish time, pace per mile (worked out from the time) and effort (RPE 1–10). Progress shows pace by week next to the Strength Score.

## Previewing another day

Add `?day=sat` (or `mon`, `tue`, ...) to the address to see that day of this week, or `?date=2027-01-11` to see any date (handy for checking a deload week). Previews keep their own checkmarks and never touch the real day's. Numbers saved from a preview do go into the real Progress log.
