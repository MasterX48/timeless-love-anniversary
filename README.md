# Timeless Love — Anniversary Keepsake

A soft, editorial anniversary website that merges the best ideas from:

- **timeless-love-anniversary-app** — interactive gift flow, timeline, shareable keepsake feel
- **Website-Ulang-Tahun-Buat-Mantan** — cinematic opener, personal letter on paper, scroll progress, music
- **cute-birthday-website** — multi-section journey, reasons list, confetti, photo gallery
- **pixel-bouquet** — nostalgic pixel flower + meaning

No build step. Pure HTML, CSS & JS. Open `index.html` or host on Netlify / Vercel / GitHub Pages.

## Quick start

1. Open `index.html` in a browser (or run a local server):
   ```bash
   npx serve .
   # or
   python3 -m http.server 8000
   ```
2. Click **Open the gift** to enter the experience.

## Customize in 2 minutes

Edit the `CONFIG` object at the top of `js/main.js`:

```js
const CONFIG = {
  name1: "Ava",
  name2: "Noah",
  heroPhoto: "assets/hero.jpg",
  musicSrc: "assets/music.mp3",
  reasons: [
    "Your quiet kindness",
  ],
  galleryCaptions: [
    "That afternoon",
  ],
};
```

## Replace your photos and music

- Gallery photos: replace `assets/images/img1.png` through `img6.png` with your own images.
- Main/hero photo: replace `assets/images/img7.png` with your main photo.
- Music: replace `assets/music/song.mp3` with your own MP3 file.
- If you add more gallery photos, update `galleryImages` and `galleryCaptions` in `js/main.js`.
