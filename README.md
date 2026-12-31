# Payal Dongre - portfolio

**Live:** https://event-horizon-nu-two.vercel.app

This is a personal portfolio site for Payal Dongre. It has two pages in one Next.js app:

- `/` - **Portfolio page.** A single-page layout with a black-hole hero (muted looping video with a still poster), a two-colour ASCII portrait, the "hi, payal here." greeting, then `/ about me`, `/ experience`, `/ software` (project carousel and a card grid of more projects) and a `/ contact` section. The black hole sits only behind the hero and scrolls away with it. Below it the page is space black with subtle stars. Occasional meteors pass behind the content, and the portrait reacts to the cursor and touch.
- `/mars` - **Mars rover game.** Drive a low-poly rover across Ares Basin and dock at five bases (About, Selected work, Capabilities, Experience, Contact). Each base opens a panel with that part of the portfolio.

The top bar on `/` has the name **Payal Dongre** and the links **About**, **Experience**, **Projects** and **Contact** on the left, and the accent **Launch Mars Mission** button (opens `/mars`) on the right. The game has a two-part toggle back to `/`. The old address `/portfolio` redirects to `/`.

## Requirements

- Node.js **20.9 or later** (tested with Node 22.20)
- npm (comes with Node.js)

## Install and run

```bash
npm ci            # install exact versions from package-lock.json
npm run dev       # dev server at http://127.0.0.1:3000
```

Other scripts:

```bash
npm run lint       # ESLint
npm run typecheck  # TypeScript, no output files
npm run build      # production build into .next/
npm run start      # serve the production build (run build first)
```

To open the site from a phone on the same Wi-Fi, serve it on all network interfaces and open `http://<your-computer-IP>:3014` on the phone:

```bash
npm run build
npx next start -p 3014 -H 0.0.0.0
```

## Mobile controls (Mars game)

On a phone or tablet the game shows touch controls. On a computer with a mouse and keyboard it shows none.

- **Rotate gate:** in portrait the game asks you to rotate the phone, with a fullscreen button and a link back to the portfolio. Both screens try to lock landscape when you start.
- **Drive:** left joystick. Push in any direction to move.
- **Look around:** drag on the right side of the screen. The camera eases back behind the rover when you let go.
- **Boost:** hold the boost button.
- You can drive, look and boost at the same time. The joystick, look zone and boost button only respond to touch, so taps on the HUD still work.
- **Keyboard (desktop):** WASD or arrow keys to drive, Space or Shift to boost, Escape to close a panel.

The portfolio also works on phones: sections stack in one column, the hero black hole becomes an uncropped band at the top, the menu holds the section links, the carousel slides are swiped, and tap targets are at least 44px tall.

## Offline support

`public/sw.js` is a service worker. It starts only in production builds and only on `https://` or `localhost`, so it does not run in dev mode or on a plain `http://` LAN address.

- On install it caches `/`, `/mars`, their scripts, styles, fonts and images, plus the video, the poster, the photos, the resume and the site icon.
- Pages load from the network first and fall back to the cache when offline.
- The video plays offline too: byte-range requests are answered from the cached full file.
- The cache name comes from a hash of the build's asset list. A new deployment gives new asset URLs, so the worker builds a fresh cache on the next online visit and deletes the old one.
- `next.config.ts` serves `/sw.js` with revalidation headers so a new deployment can replace it.

## Deploy on Vercel

The site has no server code, no database and no environment variables.

1. Push this folder to a GitHub repository.
2. In Vercel, choose **Add New → Project** and import the repository.
3. Keep the detected settings: framework **Next.js**, build command `npm run build`, output handled by Vercel.
4. Click **Deploy**.

Vercel serves the site over HTTPS, so the offline worker is active there. `/portfolio` redirects to `/`, and `/sw.js` gets its headers from `next.config.ts`.

## Folder tree

```
portfolio-mars-rover/
├─ content/                  All text, links, fact data, projects and UI wording
│  ├─ projects.ts            Projects for the carousel, the PAYLOAD station and the card grid
│  ├─ profile.ts             Name, email, links, bio, skills, experience, stations
│  ├─ page-copy.ts           Portfolio page wording: headings, nav, about copy, footer
│  └─ game.ts                Game wording: intro, HUD, panels, labels
├─ public/                   Files served at the site root
│  ├─ blackhole.mp4          Hero video (muted loop, 9.4 s)
│  ├─ blackhole.png          Hero poster and still fallback
│  ├─ me-cutout.png          Source image for the ASCII portrait
│  ├─ me.jpg                 About photo
│  ├─ resume.pdf             Resume opened by the Resume button
│  └─ sw.js                  Offline service worker (not bundled, copied as-is)
├─ src/
│  ├─ app/                   Routes and layouts: `/`, `/mars`, shared layout, icon
│  ├─ components/
│  │  ├─ portfolio/          One file per section (Hero, About, Experience, Projects, Contact) plus carousel, other-projects grid and covers
│  │  ├─ background/         Black-hole hero background (video/still) and meteor canvas
│  │  ├─ ascii/              ASCII portrait canvas
│  │  ├─ game/               Game UI and 3D parts: shell, scene, rover, terrain, stations, HUD, panel, intro, rotate gate, touch controls
│  │  └─ shared/             Navigation, view switch, section heading, icons, service worker register
│  ├─ lib/
│  │  └─ game/               Game helpers: input, world generation, textures, types
│  └─ styles/
│     ├─ theme.css           All colour and font tokens in one place
│     ├─ fonts.ts            All font loading (fontsource + Outfit via next/font)
│     ├─ game.css            Game styles, including landscape and touch rules
│     └─ portfolio.css       Portfolio styles, including the mobile layout
├─ eslint.config.mjs         ESLint setup
├─ next.config.ts            Next.js config: `/portfolio` redirect, `/sw.js` headers
├─ package.json              Scripts, Node version and dependencies
└─ README.md
```

`reference/` and `screenshots/` hold local-only reference material and screen captures. They are gitignored and are not part of the repository.

## Where do I change…?

| What | Where |
| --- | --- |
| Name and intro text | `content/profile.ts` - `profile.name`, `fullName`, `heroIntro`, `intro`, `aboutParagraphs`. Greeting words and section headings: `content/page-copy.ts`. Game intro wording: `content/game.ts`. |
| Links (email, GitHub, LinkedIn, resume) | `content/profile.ts` - `profile.email`, `profile.resumeUrl`, `socials`. |
| Projects | `content/projects.ts`: `projects` feeds the carousel and the game's PAYLOAD station; `otherProjects` feeds the card grid below the carousel (see below). |
| Colours | `src/styles/theme.css` - one `:root` block for the game and one `.portfolio` block for the portfolio. |
| Fonts | `src/styles/fonts.ts` loads them; `src/styles/theme.css` holds the font stacks. |
| Photo and ASCII art | About photo: `public/me.jpg` (`profile.photoUrl` in `content/profile.ts`). ASCII portrait: `public/me-cutout.png` (`profile.cutoutUrl`) sampled by `src/components/ascii/PortraitAscii.tsx` into about 100 columns. The two glyph colours are the `--ascii-dim` and `--ascii-bright` tokens in `src/styles/theme.css`. |
| Contact section | `src/components/portfolio/Contact.tsx` (email, GitHub and LinkedIn icon links from `content/profile.ts`); labels in `content/page-copy.ts`. |
| Resume | Replace `public/resume.pdf` with the new PDF (keep the file name), or change `profile.resumeUrl` in `content/profile.ts`. |
| Black hole | `public/blackhole.mp4` plays in the hero (muted, looping, `playsInline`) with `public/blackhole.png` as poster and CSS fallback. `src/components/background/BlackHoleBackground.tsx` renders `div.hole-root` inside the hero. |
| Meteors | `src/components/background/MeteorField.tsx` - spawn timing, single/pair/trio mix, speed, size and slant. |
| Game stations | `content/profile.ts` - `bases` (names, positions, colours, panel titles), `skillGroups`, `exploring`, `experience`, `projects`. 3D station models: `src/components/game/Stations.tsx`. |
| Touch controls | `src/components/game/TouchControls.tsx` (joystick, look zone, boost); `src/components/game/RotateGate.tsx` (portrait screen); sizes and positions in `src/styles/game.css`. |
| Offline cache | `public/sw.js` - the `PUBLIC_FILES` list and the install logic. Change it only if you add or rename a file in `public/`. |

## Adding or editing projects

- Carousel: edit `projects` in `content/projects.ts` with `slug`, `title`, `summary`, `stack`, `highlights`, `githubUrl`, optional `hostedUrl` and `image`.
- Card grid (`otherProjects`): add an object with `slug`, `title`, `summary`, `githubUrl` and, only if hosted, `hostedUrl`. The four current cards are cin-checker, uptime-pulse, keystroke-interception (described as an educational security demo) and DeepFakeDetection (a hackathon project), with descriptions taken from their READMEs.

Notes:

- `hostedUrl` is optional. The external-link icon appears only when it is set. Projects without a public repo use `githubUrl: ""`; the GitHub icon is then hidden.
- The carousel picks its cover from `slug` in `src/components/portfolio/ProjectCover.tsx`. The three current slugs have their own art; any other slug gets the generic cover. `image` is optional and used only by the game in `src/components/game/ProjectArt.tsx`.
- Keep `slug` unique.
- After adding a project, run `npm run lint`, `npm run typecheck` and `npm run build`.

## Portfolio behaviour

- **Nav:** the left side holds **Payal Dongre** and the links **About**, **Experience**, **Projects** and **Contact**, each an anchor to its section. The right side holds only the accent **Launch Mars Mission** button. On screens up to 960px the text links move into the menu; the button stays. The link of the section in view is highlighted with the accent colour and a thin underline. The bar is fully transparent on the hero. After scrolling it adds a light blur behind the links.
- **Hero:** ASCII portrait left, greeting with bold accent name and blinking cursor, intro, outlined "Say hi!" and "Resume" buttons. "Say hi!" opens email; "Resume" opens `public/resume.pdf` in a new tab for viewing (no download). On screens up to 900px the portrait stacks above the text, the black hole sits as an uncropped band at the top, and all sections stack in one column.
- **Black hole:** only behind the hero. The video plays muted, looping and inline, with the poster and a CSS still as fallback. The background is anchored right and runs behind the navbar. It scrolls away with the hero, has no WebGL and no cursor interaction.
- **Readability:** a soft scrim in the hero keeps the left text dark and lets the hole show on the right. The other sections sit on plain space black with stars and have no scrims or text shadows.
- **ASCII portrait:** a fine grid of about 100 columns, drawn by character density from the cutout cropped to a 4:5 bust view (`public/me-cutout.png`). The ramp is ` .:-=+*#`, and exactly two colours are drawn: the dim tone `--ascii-dim` for the head outline, hair and body, and the bright accent `--ascii-bright` for the lit face. Dark features such as brows, eyes, nose and lips stay as gaps, so the glasses read clearly. Glyphs near the pointer or touch scatter a few pixels and ease back; reduced motion turns that off.
- **Meteors:** one streak most of the time, sometimes two or three, at random intervals and positions, above the background and behind the content.
- **Carousel:** one large rounded cover per project with the title, summary and stack overlaid. Thin arrow buttons sit inside the left and right edges at mid-height; dash indicators sit below and grow when active. GitHub and external-link icons carry accessible labels. Left/right arrow keys and touch swipe also work. Inactive slides are hidden from assistive tech and cannot take focus.
- **More projects grid:** below the carousel, `src/components/portfolio/OtherProjects.tsx` shows one card per entry in `otherProjects` (title, README description, icon-only links). GitHub is on every card; a live-site icon appears only when `hostedUrl` is set. Both icons have accessible labels. A card lifts and glows on hover or keyboard focus.
- **Contact:** the bottom section (`#contact`) holds round email, GitHub and LinkedIn icon links and the footer line.
- **Performance:** the game and portfolio live on separate routes. The meteor canvas pauses when the tab is hidden.
- **Offline:** see [Offline support](#offline-support).
- **Reduced motion:** the ASCII scatter stops, meteors stop, carousel sliding becomes instant and page animations are removed.

## Lint notes

`eslint.config.mjs` turns off three React hook rules for the game files (`src/components/game`, `src/lib/game`): the game loop reads refs during render, changes objects inside `useFrame`, and sets state when fonts resolve. It also turns off `@next/next/no-html-link-for-pages` for the nav, the view toggle and the game links between the two pages, so those stay plain `<a>` tags with a full page load.
