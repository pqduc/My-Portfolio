# Pham Duc — Game Designer Portfolio & Interactive CV

A clean, dark-mode-first personal portfolio and interactive CV built with **vanilla HTML5, CSS3, and modern ES6 JavaScript** — zero build step required, bilingual (**EN / VI**), and driven by a single structured data file (`data/portfolio.json`).

---

## Project Structure

```text
PQD-Port/
├── index.html                  # Semantic page shell
├── styles.css                  # Dark studio design system & responsive layout
├── app.js                      # ES6 renderer, EN/VI toggle, genre filters, copy & mailto form
├── data/
│   └── portfolio.json          # Single source of truth for all content (EN & VI)
├── assets/
│   ├── avatar.jpg              # Profile photo
│   ├── CV- PHAM QUANG DUC.pdf  # Downloadable PDF resume
│   └── projects/               # 13 game icons
└── README.md
```

---

## 1. Editing Content (`data/portfolio.json`)

All profile information, stats, work experience, genre legend colors, projects, skills, tools, education, contact details, and EN/VI UI strings live in **`data/portfolio.json`**. You do not need to edit `index.html` or `app.js` for routine content updates.

- **Bilingual text:** Any localized field uses `{ "en": "...", "vi": "..." }`. Update both keys to keep English and Vietnamese in sync.
- **Profile & Resume paths:** Update `assets.avatar` or `assets.cvPdf` if you ever change the filenames inside `assets/`.
- **Adding or updating a project:** Edit the `projects` array:
  ```json
  {
    "id": "my-game",
    "title": "My Game Title",
    "studio": "DCD Creative",
    "role": { "en": "Game Designer", "vi": "Game Designer" },
    "icon": "assets/projects/My Game.png",
    "filterCategory": "puzzle",
    "genreKey": "puzzle",
    "genreTag": { "en": "Puzzle", "vi": "Puzzle" },
    "summary": { "en": "Short English summary.", "vi": "Mô tả ngắn tiếng Việt." },
    "storeUrl": ""
  }
  ```
  - Valid `filterCategory` values: `"puzzle"`, `"board-casual"`, `"midcore-action"`, `"slot-casino"`.
  - Valid `genreKey` color values (matched to `genreLegend`): `"puzzle"`, `"board"`, `"casual"`, `"bingo"`, `"midcore"`, `"casino"`, `"qa"`.
  - **Live vs. Archived/Prototype titles:** Set `"storeUrl"` to a verified live store URL to render a **Google Play** link button. Leave `"storeUrl": ""` for delisted or prototype titles so the card displays an archived/prototype status with no external link.
  - **Download sorting:** Projects are automatically sorted in descending order by `downloadsCount` (paired with `downloadsLabel` for display).
- **Direct Email Contact Form:** Submitting the contact form sends a `POST` request to `contact.form.endpoint` (`https://formsubmit.co/ajax/oneduc18999@gmail.com`). On the very first submission after publishing, FormSubmit emails `oneduc18999@gmail.com` a one-time activation link; once confirmed, all future submissions are delivered directly to your inbox.

---

## 2. Running & Inspecting Locally

Because `app.js` loads `data/portfolio.json` via `fetch()`, always preview the site over an HTTP server rather than opening `index.html` directly with `file://`.

### Option A — Python
```bash
python -m http.server 8080
```
Open `http://localhost:8080` in your browser.

### Option B — Node.js (`serve`)
```bash
npx serve . -l 8080
```
Open `http://localhost:8080`.

### Option C — VS Code Live Server
1. Open the `PQD-Port` folder in VS Code.
2. Right-click `index.html` and choose **Open with Live Server**.

### Option D — Windows PowerShell (No extra tools needed)
Run this from the `PQD-Port` folder if Python and Node are not installed:
```powershell
$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add("http://localhost:8080/")
$listener.Start()
Write-Host "Serving on http://localhost:8080/ (Ctrl+C to stop)"
$mime = @{ ".html"="text/html"; ".css"="text/css"; ".js"="application/javascript"; ".json"="application/json"; ".png"="image/png"; ".jpg"="image/jpeg"; ".pdf"="application/pdf" }
while ($listener.IsListening) {
  $ctx = $listener.GetContext()
  $rel = [Uri]::UnescapeDataString($ctx.Request.Url.AbsolutePath.TrimStart('/'))
  if (-not $rel) { $rel = "index.html" }
  $file = Join-Path (Get-Location) $rel
  if (Test-Path $file -PathType Leaf) {
    $ext = [IO.Path]::GetExtension($file).ToLower()
    $ctx.Response.ContentType = if ($mime[$ext]) { $mime[$ext] } else { "application/octet-stream" }
    $bytes = [IO.File]::ReadAllBytes($file)
    $ctx.Response.OutputStream.Write($bytes, 0, $bytes.Length)
  } else {
    $ctx.Response.StatusCode = 404
  }
  $ctx.Response.Close()
}
```

---

## 3. Deploying

### GitHub Pages
1. Push the `PQD-Port` repository to GitHub.
2. Go to **Settings → Pages**.
3. Under **Build and deployment**, select **Deploy from a branch**, choose `main` and `/ (root)`, then click **Save**.
4. Your site will be live at `https://<your-username>.github.io/<repo-name>/`.

### Netlify Drop
1. Visit [app.netlify.com/drop](https://app.netlify.com/drop).
2. Drag and drop the entire `PQD-Port` folder into the upload area.
3. Netlify publishes the site immediately with HTTPS and a shareable URL.

### Vercel
1. Install the Vercel CLI (`npm i -g vercel`) or import your GitHub repository at [vercel.com/new](https://vercel.com/new).
2. Leave **Build Command** empty and **Output Directory** as `.` (root).
3. Click **Deploy**.
