/**
 * All font loading in one place.
 * - Game + ASCII portrait fonts come from @fontsource (CSS imports).
 * - The portfolio body font (Outfit) is loaded with next/font and exposed as
 *   the `--font-outfit` CSS variable through `outfit.variable`.
 */
import "@fontsource/instrument-serif/400.css";
import "@fontsource/instrument-serif/400-italic.css";
import "@fontsource-variable/space-grotesk/index.css";
import "@fontsource-variable/jetbrains-mono/index.css";
import { Outfit } from "next/font/google";

export const outfit = Outfit({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-outfit",
});
