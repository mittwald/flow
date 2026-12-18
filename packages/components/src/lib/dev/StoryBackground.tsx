import { type FC, type PropsWithChildren } from "react";
import { isAlphaColor } from "@/lib/types/props";

interface Props extends PropsWithChildren {
  color?: string;
  theme: "dark" | "light";
}

/** The AccentBox's own `navy`: light in light, dark in dark. */
const quietBackground = "var(--accent-box--background-color-navy)";
/** The strong navy surface: dark in light, light in dark. */
const strongBackground = "var(--decorative-navy--color--strong--100)";

export const StoryBackground: FC<Props> = (props) => {
  const { color, children, theme } = props;

  if (!color || !isAlphaColor(color)) {
    return children;
  }

  const needsLightBackground =
    color === "dark-static" ||
    (color === "light" && theme === "dark") ||
    (color === "dark" && theme === "light");

  const quietIsWanted = needsLightBackground === (theme === "light");

  return (
    <div
      style={{
        backgroundColor: quietIsWanted ? quietBackground : strongBackground,
        padding: 16,
        borderRadius: 16,
      }}
    >
      {children}
    </div>
  );
};
