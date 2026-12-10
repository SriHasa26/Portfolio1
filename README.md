# Yagna Sri Hasa Telu — scroll-driven 3D portfolio

Vite + React + TypeScript. One fixed full-screen React Three Fiber canvas is the "world"; the HTML
chapters scroll over it while Lenis + GSAP ScrollTrigger drive a camera path through the scene.

```
npm install
npm run dev        # http://localhost:5173
npm run build      # type-check + production build -> dist/
npm run preview    # serve the production build on :4173
npm run lint
```

## Content

All copy lives in [`src/data/content.ts`](src/data/content.ts). Things still to fill in:

| What | Where |
| --- | --- |
| Email address (currently the placeholder `[yagnasrihasa@gmail.com]`) | `profile.email`. Remove the square brackets once confirmed; until then it is shown as plain text and "Say hello" opens LinkedIn |
| GitHub URL of each project (all five are set; buttons stay disabled if one is emptied) | `projects[].githubUrl` |
| Photo for the intro | `public/me-cutout.png` (desktop, lossless) and `public/me-cutout.webp` (mobile) are transparent cut-outs of the owner, made at the photo's native resolution from `assets-src/me-original.png` by `scripts/make-cutout.py` (rembg). For a sharper portrait, replace the original with a higher-resolution photo and re-run the script. The portrait is drawn in its own pass after post-processing, so bloom/grain never touch it |

## Deploy to Vercel

1. Push the repo to GitHub and import it at <https://vercel.com/new> (framework preset: **Vite**; `vercel.json` already sets the build command, output directory, SPA rewrites and cache/security headers).
2. In *Project Settings → Environment Variables* add `VITE_SITE_URL` = your public origin, e.g. `https://your-domain.com` (no trailing slash). It makes the Open Graph / Twitter image URL absolute (`/og.png`).
3. Deploy. Routes such as `/work/ai-rag` work on refresh because of the rewrite in `vercel.json`.

Before going live, check:

- Optionally add `<link rel="canonical">` and `og:url` once the domain is known.

## Performance notes

- The three.js stack is a separate lazy chunk (`World`), so the page and preloader paint first. Category pages are lazy too.
- Render resolution is capped (2x desktop, 1.5x phones) and drops to 1x if the frame rate suffers.
- Ambient dust is a single instanced draw call; particle counts are reduced on mobile; phones skip MSAA, motion blur and grain.
- `prefers-reduced-motion`: no smooth-scroll, no particle assembly, no door dolly, no dust or motion blur; content is shown in its final state.
- If WebGL is unavailable the content still works over a plain dark backdrop (`SceneBoundary`).
- Lighthouse in a software-WebGL environment under-reports performance heavily (the 3D scene renders on the CPU); measure on a real GPU / device or with PageSpeed Insights on the deployed URL.
