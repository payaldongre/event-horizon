import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  globalIgnores([".next/**", "out/**", "build/**", "next-env.d.ts", "reference/**"]),
  {
    // The game loop is plain imperative Three.js code: it reads refs during
    // render, changes objects inside useFrame, and sets state after the font
    // promise resolves. These React rules do not fit that loop, so they are off
    // for the game files only.
    files: ["src/components/game/**/*.{ts,tsx}", "src/lib/game/**/*.{ts,tsx}"],
    rules: {
      "react-hooks/refs": "off",
      "react-hooks/immutability": "off",
      "react-hooks/set-state-in-effect": "off",
    },
  },
  {
    // Plain <a> tags keep the full page load between the game and the
    // portfolio, as before. Do not switch these to next/link.
    files: [
      "src/components/game/GameShell.tsx",
      "src/components/game/InfoPanel.tsx",
      "src/components/game/Intro.tsx",
      "src/components/portfolio/Contact.tsx",
      "src/components/shared/ModeToggle.tsx",
      "src/components/shared/SiteNav.tsx",
    ],
    rules: {
      "@next/next/no-html-link-for-pages": "off",
    },
  },
]);

export default eslintConfig;
