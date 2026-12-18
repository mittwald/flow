import { isDarkVisualTheme } from "@/tests/lib/visualTheme";

/** The AccentBox's own `navy`: light in light, dark in dark. */
const quietBackdrop = "navy";
/** The strong navy surface: dark in light, light in dark. */
const strongBackdrop = "var(--decorative-navy--color--strong--100)";

/**
 * Backdrop that keeps an `AlphaColor` legible in both themes. Each theme shows
 * two colored backdrops, where contrast problems show more than on gray: the
 * `navy` AccentBox and the strong navy surface.
 *
 * `dark`/`light` invert with the theme themselves (`color-semantic.*.yml`), so
 * `dark` gets its contrast from `navy`, while `light` needs the strong surface,
 * the opposite of `navy` in the current theme. `dark-static`/`light-static`
 * never invert, so they take whichever backdrop is opposite their own name in
 * the current theme.
 */
export const alphaColorAccentBoxBackground = (color: string): string => {
  const isDark = isDarkVisualTheme();
  if (color === "light-static") return isDark ? quietBackdrop : strongBackdrop;
  if (color === "dark-static") return isDark ? strongBackdrop : quietBackdrop;
  if (color === "light") return strongBackdrop;
  return quietBackdrop;
};
