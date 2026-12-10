# Glyphlight

**Scenes made of code and light.**

Glyphlight is a showcase site for nine generative pieces drawn entirely in Python. No image files: every pixel, poster and sound is computed by code. The site presents each piece with a looping preview, a short description and the one command that runs it.

Built with Next.js (App Router), plain JavaScript and plain CSS. No TypeScript, no Tailwind.

## What's on the page

- **Hero.** A live ASCII field that spells GLYPH LIGHT and ripples under the pointer.
- **The collection.** Nine pieces, each with a preview and a copy-the-command button:

  | # | Piece | What it is |
  | --- | --- | --- |
  | 01 | **Hours** | A lake wallpaper that follows your real clock: sun, moon, stars, water and a cabin lamp. |
  | 02 | **Rain Room** | A pixel-art study room with a Pomodoro focus timer, rain and a sleeping cat. |
  | 03 | **Breathe** | A breathing guide built from a field of drifting dots (box, 4-7-8 and more). |
  | 04 | **Ridge** | A music visualiser that draws your song as a mountain range. |
  | 05 | **Relief** | A poster maker for typeset maps of invented places, in five palettes. |
  | 06 | **Childhood Seasons** | The pixel-art year that started it all, now in four seasons. |
  | 07 | **Hearth** | A pixel fireplace with a sleep timer that lets the fire burn down to coals. |
  | 08 | **Tide** | A shoreline clock with the real moon phase and a stylised tide. |
  | 09 | **Garden** | A pixel garden that grows one step for every focus session finished in Rain Room. |

- **Video / Pixels toggle.** Under every video, one click redraws it live as a grid of glowing dots, like the pixel art of Childhood Seasons.
- **Relief gallery.** Switch between five palettes instantly.
- **How it is made / Run it.** The shared engine, the four libraries (NumPy, pygame, Pillow, SciPy) and three commands to get started.

Videos play only while on screen. Reduced-motion visitors get a static hero and native video controls.

## Run it

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # static site in ./out
npm start        # serve ./out locally
```

## Deploy

`next.config.mjs` uses `output: "export"`, so `out/` is plain static files. Put it on Vercel, Netlify, Cloudflare Pages, GitHub Pages or any web server.

## Environment variables (optional)

| Name | Effect |
| --- | --- |
| `NEXT_PUBLIC_REPO_URL` | Shows a "Code" link in the nav and footer. |
| `NEXT_PUBLIC_SITE_URL` | Absolute URL used for the social preview image. |

## Project layout

- `app/page.js`: the page. `lib/pieces.js` holds the copy for each piece.
- `components/AsciiField.js`: the hero. `components/AsciiVideo.js`: the Video / ASCII toggle.
- `components/ReliefGallery.js`, `CopyCommand.js`, `Logo.js`.
- `public/media/`: muted preview videos and posters exported from the Python pieces in `../studio`.

## About the Python pieces

The pieces live in `../studio` and share one engine. The site only showcases them; the commands it shows (for example `python3 hours.py`) assume you have that folder.

## License

MIT. See [LICENSE](LICENSE).
