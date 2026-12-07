# Morning Routine (PWA)

Plain HTML/CSS/JS. No build step, no login, no backend. Works offline once opened.

| File | What it is |
|---|---|
| `config.js` | **All routine data**: steps, times, breakfasts, audio, checklists, Tonight, groceries, shaving days, easy-week rule. Edit this. |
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

Your checkmarks, Progress log, and settings live only on the phone. Deleting the home-screen app deletes them.

## Previewing another day

Add `?day=sat` (or `mon`, `tue`, ...) to the address to see that day's routine. Previews keep their own checkmarks and never touch the real day's.
