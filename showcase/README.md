# AURELLE — Instagram showcase

Promotional content generated from the **live AURELLE storefront**. Every screen in the
video and the post is a real capture of the running site; nothing is redesigned or mocked up.

## Deliverables (`output/`)

| File | Spec |
| --- | --- |
| `aurelle-showcase-reel.mp4` | Instagram Reel, 1080×1920 (9:16), 30 fps, 45 s, H.264 / yuv420p, no audio |
| `aurelle-instagram-showcase.png` | Instagram portrait post, 1080×1350 |
| `aurelle-instagram-showcase@2x.png` | Same post at 2160×2700 (master) |

## Reel structure (45 s)

| Time | Chapter |
| --- | --- |
| 0–3.4 s | Intro: wordmark, browser rises into place in 3D |
| 3.4–6.4 s | 01 Homepage hero (camera push-in) |
| 6.4–9.4 s | 02 Mega-menu (cursor hover, zoom) |
| 9.4–19.8 s | 03–06 Homepage scroll: skin goals, best sellers, ritual, campaign countdown, routine builder, diary, newsletter, footer |
| 19.8–23 s | 07 Product listing + filtered state |
| 23–25.7 s | 08 Product page, cursor clicks **Add to bag** |
| 25.7–28.4 s | 09 Cart drawer → checkout |
| 28.4–34 s | 10 Theme system: Ivoire → Sauge → Rose Argile → Minéral wipes, then a 2×2 grid |
| 34–42.4 s | 11–12 Desktop → mobile: home scroll, menu, shop, filter sheet, product page, bag |
| 42.4–45 s | Outro: desktop + mobile composition |

The four themes are the real theme tokens implemented in the storefront (`src/lib/themes.ts`, `globals.css`),
captured live. They are not invented concepts.

## Re-generate

Requirements: Node 18+, Google Chrome, Python 3 with Pillow, ffmpeg.

```bash
# 1. In the app root: build and serve the site on port 4000
npm run build && npx next start -p 4000

# 2. In showcase/
npm install
npm run capture                 # scripts/capture.mjs: desktop, mobile, themes, interaction states → captures/
node scripts/measure.mjs        # real element positions for camera moves → captures/layout.json
npm run reel                    # renders reel/index.html frame by frame → output/aurelle-showcase-reel.mp4
npm run post                    # renders instagram/index.html → output/aurelle-instagram-showcase.png
```

`BASE_URL=https://your-domain npm run capture` captures a deployed site instead.

### Editing

- **Timeline, copy, camera moves:** `reel/index.html`. `render(t)` is a pure function of time.
  Open `reel/index.html?t=12.5` in Chrome to preview one moment, or `?play` for real-time playback
  (run `npm run reel` once first so `reel/data.js` exists).
- **Domain in the browser bar:** `DOMAIN` at the top of the script in `reel/index.html` (default `aurelle.skin`).
- **Quick stills:** `node scripts/render-reel.mjs --stills 4.5,12,30` writes to `output/stills/`.
- **Post crops:** `instagram/index.html`. The second column starts at `?from=3240` (CSS px of the homepage).

## Notes

- Captures use the browser's reduced-motion mode, so every scroll reveal is in its final state.
  Viewport tiles are stitched seamlessly, and the fixed header appears only on the first tile.
- The temporary "Theme" preview button is hidden in all captures.
- The reel has no music. Add a licensed track in Instagram's editor when posting.
- Photography on the site was generated for AURELLE (Higgsfield). No third-party or Pinterest images are used.
