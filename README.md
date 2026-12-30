# A Dinner Date Invitation for Priya Kanojiya

A romantic, interactive dinner date proposal web app crafted exclusively for **Priya Kanojiya** — designed like fine ivory stationery with bespoke watercolor artwork and a playful **"No" button that refuses to cooperate**.

## Features

- **Custom romantic stationery design** with hand-crafted watercolor illustrations (`assets/dinner-hero.jpg` and `assets/roses-keepsake.jpg`).
- **Playful "Can't Say No" interaction** on both desktop (mouse hover) and mobile (touch):
  - The **No** button playfully dodges away while keeping clear of the **Yes** button and viewport bounds.
  - Shows witty, loving messages as attempts climb and gently grows the **Yes** button.
  - **No** keeps dodging infinitely until she clicks **Yes, I'd love to!**.
- **Celebration & Keepsake Date Pass**:
  - Custom canvas burst of blush rose petals, burgundy hearts, and antique gold confetti.
  - Interactive vibe picker for **cuisine**, **evening slot**, and a **special request note**.
  - Live-updating **Official Date Pass** ticket.
  - One-tap **Copy Confirmation Reply** (ready to paste into WhatsApp or SMS).
  - One-tap **Add to Calendar (`.ics`)** download.

## Project Structure

```text
priya-dinner-date/
├── index.html
├── styles.css
├── script.js
├── assets/
│   ├── dinner-hero.jpg
│   └── roses-keepsake.jpg
├── .nojekyll
└── .github/
    └── workflows/
        └── pages.yml
```

## Run Locally

Open `index.html` directly in a browser, or run a lightweight local server:

```bash
python3 -m http.server 8000
```

Then visit `http://localhost:8000`.

## Publish with GitHub Pages

1. Create a GitHub repository and push the `main` branch.
2. In the repository, go to **Settings → Pages → Build and deployment**.
3. Set **Source** to **GitHub Actions**.
4. The workflow in `.github/workflows/pages.yml` automatically publishes the live site.
