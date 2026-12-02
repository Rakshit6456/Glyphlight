# Glyphlight

A small showcase site for six generative pieces written in Python. Next.js (App Router), plain JavaScript, plain CSS, no TypeScript.

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # static site in ./out
npm start        # serve ./out locally
```

## Deploy

`next.config.mjs` uses `output: "export"`, so `out/` is plain static files. Drop it on Vercel, Netlify, Cloudflare Pages, GitHub Pages or any web server.

## Environment variables (optional)

| Name | Effect |
| --- | --- |
| `NEXT_PUBLIC_REPO_URL` | Shows a "Code" link in the nav and footer. |
| `NEXT_PUBLIC_SITE_URL` | Absolute URL used for the social preview image. |

## Layout

- `app/page.js`: the page. `lib/pieces.js` holds the copy for each piece.
- `components/AsciiField.js`: the hero. `components/AsciiVideo.js`: the Video / ASCII toggle.
- `public/media/`: muted preview videos and posters, exported from `../studio`.
