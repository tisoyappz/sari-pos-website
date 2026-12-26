# Sari POS — Official Website & Interactive Demo

Dedicated static website for **Sari POS** (`com.tisoyapps.saripos`), built with pure **HTML, CSS, and vanilla JavaScript** for instant hosting on **GitHub Pages**.

## What's Included
- **`index.html`** — Landing page, **Live Interactive Sari POS Phone Simulator**, 4 guided step-by-step demos, training guides, real app screenshot gallery, Free vs. Pro (₱249) pricing, FAQ, and Light/Dark Mode.
- **`privacy-policy.html`** — Hosted Privacy Policy ready to link directly in Google Play Console.
- **`css/styles.css`** — Responsive styling matching the Sari POS Android app's Royal Blue / Warm Amber palette in both Light and Dark Mode.
- **`js/demo.js`** — Interactive browser-based Sari POS simulator (Order counter, Offline Barcode Scanner simulation, Cash / GCash / Maya / Credit / Split Payment, Digital Receipt + 58mm Print preview, Inventory `+ Item` & `+ Stock`, Sales Reports, and Credit / Utang tracker).
- **`js/main.js`** — Theme toggle persistence, mobile navigation drawer, and screenshot lightbox.
- **`assets/images/`** — Official Sari POS icon, feature graphic, and 6 Android screenshots.
- **`.nojekyll`** — Ensures GitHub Pages serves static files cleanly without Jekyll processing.

---

## How to Host on GitHub Pages (Free)

### Option A: Using Git in Terminal
1. Create a new **public** repository on GitHub (for example: `sari-pos-website`).
2. Open PowerShell inside this folder and run:
   ```powershell
   git init
   git add .
   git commit -m "Initial commit: Sari POS website and interactive demos"
   git branch -M main
   git remote add origin https://github.com/<YOUR-USERNAME>/sari-pos-website.git
   git push -u origin main
   ```
3. On GitHub, open your repository → **Settings → Pages**.
4. Under **Build and deployment → Source**, choose **Deploy from a branch**.
5. Select branch **`main`** and folder **`/ (root)`**, then click **Save**.
6. Wait ~1 minute. Your live site will be available at:
   - **Website & Demos:** `https://<YOUR-USERNAME>.github.io/sari-pos-website/`
   - **Play Store Privacy Policy URL:** `https://<YOUR-USERNAME>.github.io/sari-pos-website/privacy-policy.html`

### Option B: Upload Directly in GitHub Web UI
1. Create a new public repo `sari-pos-website` on GitHub.
2. Click **uploading an existing file** and drag-and-drop all files and folders (`index.html`, `privacy-policy.html`, `.nojekyll`, `css/`, `js/`, `assets/`).
3. Commit changes, then enable **Settings → Pages → Deploy from a branch (`main` / root)**.

---

## Preview Locally
You can open `index.html` directly in any browser, or run a quick local static server:
```powershell
python -m http.server 8080
```
Then open `http://localhost:8080`.
