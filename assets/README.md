# assets/

Put your own art, sounds and fonts here. Suggested layout:

```
assets/
  icons/              app icons (home screen) + optional stat/workout icons
  images/exercises/   demo pictures or GIFs for exercises
  images/             backgrounds, logo, other art
  sounds/             sound effects (.mp3 / .ogg / .wav)
  fonts/              custom fonts (.woff2)
```

## Hooking them up

| What | Where | Example |
|---|---|---|
| Stat icon | `js/config.js` → `STATS[].icon` | `icon: 'assets/icons/push.png'` |
| Workout type icon | `js/data/exercises.js` → `WORKOUT_TYPES[].icon` | `icon: 'assets/icons/upper.png'` |
| Exercise demo image/GIF | `js/data/exercises.js` → add `image` to an exercise | `image: 'assets/images/exercises/leg_press.gif'` |
| Warm-up / cool-down image | `js/data/exercises.js` → `WARMUP.image` / `COOLDOWN.image` | `image: 'assets/images/exercises/warmup.jpg'` |
| Background | `css/styles.css` → `body { background: ... }` | `url('../assets/images/bg.jpg') center / cover fixed` |
| Sounds | `js/ui/sound.js` | `new Audio('assets/sounds/level-up.mp3').play();` |
| Font | `css/styles.css` → `@font-face` + `--font-display` | see main README |
| Home-screen icon | replace the PNGs in `icons/` (same names and sizes) | or re-run `tools/make-icons.ps1` |

Any `icon` field accepts **either** an emoji (`'🛡️'`) **or** an image path. Paths are
relative to `index.html` (CSS paths are relative to the `css/` folder, so they start with `../`).

Tips:
- Square PNG or SVG with a transparent background works best for icons (64×64 or larger).
- Keep exercise GIFs under ~1–2 MB each so they load quickly on a phone.
- Only use images and sounds you made or have the rights to use.
- After adding files, bump `CACHE_VERSION` in `service-worker.js` if you want installed copies to drop old cached files.
