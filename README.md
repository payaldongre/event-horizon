# Event Horizon

My little corner of space: a portfolio with a Mars rover game.

**Live:** https://event-horizon-nu-two.vercel.app

- `/` is the portfolio: a black hole, an ASCII portrait that reacts to the cursor, experience, projects and contact.
- `/mars` is the game: drive a rover across Mars and dock at bases to explore my work.

## Controls

| Action | Desktop | Phone (landscape) |
| --- | --- | --- |
| Drive | WASD or arrow keys | Left joystick |
| Boost | Space or Shift | Boost button |
| Look around | Drag | Drag on the right side |
| Close a panel | Escape | Close button |

## Built with

Next.js, React, TypeScript and Three.js. It also works offline after the first visit.

## Run locally

Needs Node.js 20.9 or later.

```bash
npm ci
npm run dev
```

Open http://127.0.0.1:3000. To check a production build, run `npm run build` and then `npm run start`.

## Where things are

| To change | Edit |
| --- | --- |
| Name, intro, links, experience, skills | `content/profile.ts` |
| Projects | `content/projects.ts` |
| Page headings and wording | `content/page-copy.ts` |
| Game wording | `content/game.ts` |
| Colours and fonts | `src/styles/theme.css`, `src/styles/fonts.ts` |
| Photo, portrait, resume, video | `public/` |
| Portfolio sections | `src/components/portfolio/` |
| Game | `src/components/game/` |

### Adding a project

In `content/projects.ts`, add it to `projects` (slider and game) or `otherProjects` (cards). Give it a unique `slug`, and add `hostedUrl` only if it's live.

If you add or rename a file in `public/`, update the file list in `public/sw.js`.
