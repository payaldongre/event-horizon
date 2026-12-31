# Payal Dongre — portfolio

Two views, one codebase:

- `/` — **Mars rover game.** Drive a low-poly rover across Ares Basin and dock at five bases (About, Selected work, Capabilities, Experience, Contact). Keyboard: WASD or arrows, Space/Shift to boost, Escape to close a panel. Touch: joystick and hold-to-boost.
- `/portfolio` — **Portfolio page.** A Gazi-style single-page layout over a fixed Gargantua-style black hole: two-colour ASCII portrait, "hi, payal here." greeting, then `/ about me`, `/ experience`, `/ software` (project carousel) and a `/ contact` section. The black hole stays fixed behind the whole page, occasional meteors pass behind the content, and the portrait reacts to the cursor and touch.

The top bar on `/portfolio` has the name **Payal Dongre** and the links **About**, **Experience**, **Projects** and **Contact** (each scrolls to its section) on the left, and only the accent **Launch Mars Mission** button (opens the game at `/`) on the right. The game has the two-part toggle back to `/portfolio`.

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

## Deploy

The site is fully static (no server code, no database). Deploy it to any host that runs Next.js:

**Vercel (easiest):**

1. Push this folder to a GitHub repository.
2. In Vercel, choose **Add New → Project** and import the repository.
3. Keep the detected settings: framework **Next.js**, build command `npm run build`, output handled by Vercel.
4. Click **Deploy**. No environment variables are needed.

**Any Node.js host:**

1. Copy the repository to the server.
2. Run `npm ci && npm run build`.
3. Run `npm run start` (or `npx next start -p 80`, or set `PORT`). Keep the process alive with your process manager.

## Environment variables

None. The site has no API keys, analytics or external services at runtime.

- `.env*` files are gitignored, so you can add local ones later.
- `PORT` is optional for `npm run start` (default 3000).

## Folder tree

```
portfolio-mars-rover/
├─ content/                  All text, links, fact data, projects and UI wording
│  ├─ projects.ts            Projects for the carousel, the PAYLOAD station and the card grid
│  ├─ profile.ts             Name, email, links, bio, skills, experience, stations
│  ├─ page-copy.ts           /portfolio wording: headings, nav, about copy, footer
│  └─ game.ts                Game wording: intro, HUD, panels, labels
├─ public/                   Files served at the site root: cutout photos, original photo, black-hole image and masks, resume
├─ reference/                Source files not served: original photo, black-hole reference, ASCII and screen captures
├─ src/
│  ├─ app/                   Routes and layouts only: `/`, `/portfolio`, shared layout
│  ├─ components/
│  │  ├─ portfolio/          One file per section (Hero, About, Experience, Projects, Contact) plus carousel and covers
│  │  ├─ background/         Black-hole image background and meteor canvas
│  │  ├─ ascii/              ASCII portrait canvas
│  │  ├─ game/               Game UI and 3D parts: shell, scene, rover, terrain, stations, HUD, panel, intro, touch controls
│  │  └─ shared/             Navigation, view switch, section heading, icons
│  ├─ lib/
│  │  └─ game/               Game helpers: input, world generation, textures, types
│  └─ styles/
│     ├─ theme.css           All colour and font tokens in one place
│     ├─ fonts.ts            All font loading (fontsource + Outfit via next/font)
│     ├─ game.css            Game styles (including responsive and touch styles)
│     └─ portfolio.css       Portfolio styles (including responsive styles)
├─ eslint.config.mjs         ESLint setup
├─ next.config.ts            Next.js config
└─ package.json              Scripts, Node version and dependencies
```

## Where do I change…?

| What | Where |
| --- | --- |
| Name and intro text | `content/profile.ts` — `profile.name`, `fullName`, `heroIntro`, `intro`, `shortBio`, `aboutParagraphs`. Greeting words and section headings: `content/page-copy.ts`. Game intro wording: `content/game.ts`. |
| Links (email, GitHub, LinkedIn, resume) | `content/profile.ts` — `profile.email`, `profile.resumeUrl`, `socials`. |
| Projects | `content/projects.ts`: `projects` feeds the carousel and the game's PAYLOAD station; `otherProjects` feeds the card grid below the carousel (see below). |
| Colours | `src/styles/theme.css` — one `:root` block for the game and one `.portfolio` block for the portfolio. |
| Fonts | `src/styles/fonts.ts` loads them; `src/styles/theme.css` holds the font stacks. |
| Photo and ASCII art | About photo: `public/me.jpg` (`profile.photoUrl` in `content/profile.ts`), unchanged. ASCII portrait: the approved text `reference/ascii-portrait.txt` copied exactly into `src/components/ascii/asciiPortrait.ts` and drawn by `src/components/ascii/PortraitAscii.tsx`; the photo is not reconverted. The two glyph colours are the `--ascii-dim` and `--ascii-bright` tokens in `src/styles/theme.css`. `public/me-cutout.png` and `public/me-cutout-lifted.png` are no longer used by the page. |
| Contact section | `src/components/portfolio/Contact.tsx` (email, GitHub, LinkedIn icon links from `content/profile.ts`); labels in `content/page-copy.ts`. |
| Resume | Replace `public/resume.pdf` with the new PDF (keep the file name), or change `profile.resumeUrl` in `content/profile.ts`. |
| Black hole | `public/blackhole.png` (an unchanged copy of `reference/blackhole.png`) is the fixed background, shown as a sharp still image: `src/components/background/BlackHoleBackground.tsx` renders a plain `div.hole-root` with the CSS image and `.hole-scrim` from `src/styles/portfolio.css`. No WebGL, no animation and no cursor interaction. `public/blackhole.mp4` is not present, so no video is used. |
| Meteors | `src/components/background/MeteorField.tsx` — spawn timing, single/pair/trio mix, speed, size and slant. |
| Game stations | `content/profile.ts` — `bases` (names, positions, colours, panel titles), `skillGroups`, `exploring`, `experience`, `projects`. 3D station models: `src/components/game/Stations.tsx`. |

## ASCII portrait

The hero portrait is the approved ASCII text `reference/ascii-portrait.txt`. A byte-identical copy lives in `src/components/ascii/asciiPortrait.ts` as `ASCII_PORTRAIT`, and `PortraitAscii.tsx` draws it as it is. To change the text, replace both files with the same content; do not reconvert the photo.

The About section shows the original photo with its background, uncropped: `reference/me.jpg` is copied to `public/me.jpg` (1198 × 1600) and loaded through `profile.photoUrl`. `public/me-cutout.png` and `public/me-cutout-lifted.png` are kept for history and are not used by the page.


## How to add a project

Open `content/projects.ts`, add one object to the `projects` array, and save:

```ts
{
  slug: "my-new-project",              // unique, URL-safe id; also picks the cover art
  title: "My New Project",
  summary: "One or two clear sentences about the problem and what it does.",
  highlights: [
    "What you built or measured.",
    "Another concrete point.",
  ],
  stack: ["Python", "FastAPI", "React"],
  githubUrl: "https://github.com/payaldongre/my-new-project", // "" if there is no public repo
  hostedUrl: "https://example.com",    // optional; the "Live demo" link shows only when set
  image: "/projects/my-new-project.jpg", // optional; used only by the game's ProjectArt
}
```

That is the only code change needed. Each slide shows one large rounded cover with the title, summary and stack over a dark gradient; the links are icon buttons (GitHub, and an external-link icon only when `hostedUrl` is set) with accessible labels. The new object automatically appears:

1. as a new slide in the `/portfolio` project carousel (arrows, dots, keyboard and swipe); and
2. as a new card in the **PAYLOAD** station inside the Mars rover game.

Notes:

- `hostedUrl` is optional. The external-link icon appears only when it is set. Projects without a public repo use `githubUrl: ""`; the GitHub icon is then hidden.
- The carousel picks its cover from `slug` in `src/components/portfolio/ProjectCover.tsx`. The three current slugs have their own art; any other slug gets the generic cover. `image` is not used by the carousel; the game uses it in `ProjectArt.tsx`.
- Keep `slug` unique. For the card grid, add an object to `otherProjects` with `slug`, `title`, `summary`, `githubUrl` and, only if hosted, `hostedUrl`. The four current cards are cin-checker, uptime-pulse, keystroke-interception (described as an educational security demo) and DeepFakeDetection (a hackathon project), with descriptions taken from their READMEs.
- After adding a project, run `npm run lint`, `npm run typecheck` and `npm run build`.

## Portfolio behaviour

- **Nav (desktop):** the left side holds **Payal Dongre** and the links **About**, **Experience**, **Projects** and **Contact**, each an anchor to its section. The right side holds only the accent **Launch Mars Mission** button with a small rocket, a slow soft glow and a slight lift on hover. On screens up to 960px the text links move into the menu; the button stays. The link of the section in view is highlighted with the accent colour and a thin underline; it updates while scrolling and at once on a link click, and nothing is highlighted on the hero. The bar is fully transparent on the hero (no fill, border or edge). After scrolling it adds only a light blur behind the links with a soft faded bottom edge.
- **Hero:** ASCII portrait left, greeting with bold accent name and blinking cursor, intro, outlined "Say hi!" and "Resume" buttons. "Say hi!" opens email; "Resume" opens `public/resume.pdf` in a new tab for viewing (no download). On screens up to 900px the portrait stacks above the text.
- **Black hole:** the original `reference/blackhole.png` is the fixed background (`position: fixed`), shown as a sharp still image with the scrims for readability. It has no animation, no light flow, no warping and no cursor interaction. On desktop the image fills the window height from the very top and is anchored right, so the background starts at the top edge and runs behind the navbar while the whole shadow stays in view; it keeps its own aspect ratio (no zoom, no stretch). Screens up to 900px keep the cover layout. `public/blackhole.mp4` is not present in the repo, so the still image is shown.
- **Readability:** a soft fixed scrim keeps the left text columns dark and lets the hole show on the right; a soft radial scrim sits behind the hero copy, and the section headings and the About and Experience text each have a soft dark radial scrim that scrolls with the content. On mobile the scrim darkens the upper hero and fades to the page colour, and a soft halo sits behind the portrait.
- **ASCII portrait:** the approved text from `reference/ascii-portrait.txt` (130 lines, 140 columns), drawn character for character from `src/components/ascii/asciiPortrait.ts`. Every glyph sits in its own grid cell; the photo is not reconverted. Two colours only: the accent `--ascii-bright` for `= + * #`, the dim tone `--ascii-dim` for `. : -`; spaces stay empty. The cell keeps a 7:11 width:height ratio, and the whole grid is fitted inside the portrait box at that ratio, so the shape is never stretched. Glyphs near the pointer or touch scatter a few pixels and ease back; reduced motion turns that off.
- **Meteors:** one streak most of the time, sometimes two or three, at random intervals and positions, above the background and behind the content. Clicking does not start a burst.
- **Carousel:** one large rounded cover per project with the title, summary and stack overlaid on a dark gradient. Thin arrow buttons sit inside the left and right edges at mid-height; dash indicators sit below and grow when active. GitHub and external-link icons carry accessible labels. Left/right arrow keys and touch swipe also work. Inactive slides are hidden from assistive tech and cannot take focus.
- **More projects grid:** below the carousel, `src/components/portfolio/OtherProjects.tsx` shows one card per entry in `otherProjects` (title, README description, icon-only links). GitHub is on every card; a live-site icon appears only when `hostedUrl` is set. Both icons have accessible labels. A card lifts and glows on hover or keyboard focus.
- **Contact:** the bottom section (`#contact`) holds round email, GitHub and LinkedIn icon links and the footer line. No contact icons appear anywhere else.
- **Performance:** the game and portfolio live on separate routes. The portfolio background is a still image; the meteor canvas pauses when the tab is hidden.
- **Fallbacks:** the black-hole background is a plain CSS image under the scrim. Meteors do not need WebGL.
- **Reduced motion:** the ASCII scatter stops, meteors stop, carousel sliding becomes instant and page animations are removed.

## Lint notes

`eslint.config.mjs` turns off three React hook rules for the game files (`src/components/game`, `src/lib/game`): the game loop reads refs during render, changes objects inside `useFrame`, and sets state when fonts resolve. It also turns off `@next/next/no-html-link-for-pages` for three files so the links between the game and the portfolio stay plain `<a>` tags with a full page load.

## Notes on the brief

- The layout follows gazijarin.com (fixed nav, hero, `/ about me`, `/ experience`, `/ software`, footer). The hardware and art sections are left out because `content.md` has no matching facts.
- Facts come only from `content.md`; the greeting, section labels and layout words follow the brief.
- The IEEE College Website uses `https://ieee.sknscoe.ac.in` as its `hostedUrl`; it has no public GitHub repo, so `githubUrl` is `""`.
- Real 60 FPS on a mid-range laptop was not measured; the test browser renders WebGL in software.
- The black-hole background is `reference/blackhole.png` itself, shown as a plain still image. Earlier animated versions and captures (`reference/blackhole-loop-demo.mp4`, `reference/blackhole-demo-sheet.jpg`, `reference/blackhole-hero.png`, `reference/blackhole-minihole.gif`) are kept for history only and are not used by the page.
