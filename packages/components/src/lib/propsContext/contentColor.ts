import type { PropsContext } from "@/lib/propsContext/types";
import { dynamic } from "@/lib/propsContext/dynamicProps/dynamic";
import type { AlphaColor } from "@/lib/types/props";

const cache = new Map<AlphaColor, PropsContext>();

const createContentColored = (color: AlphaColor): PropsContext => {
  const entries: PropsContext = {
    InlineCode: { color },
    // Only the neutral badge: a colored one keeps its color.
    Badge: {
      color: dynamic((props) =>
        props.color === undefined || props.color === "neutral"
          ? color
          : props.color,
      ),
    },
    Button: {
      color: dynamic((props) =>
        props.color === "secondary" ? color : props.color,
      ),
    },
    CopyButton: {
      color: dynamic((props) =>
        props.color === undefined || props.color === "secondary"
          ? color
          : props.color,
      ),
    },
  };

  return { ...entries, Text: entries };
};

/**
 * Props context entries that tint the neutral content of a colored surface in
 * `color`. `Text` clears the context for its children, so it carries them too.
 * Cached per color, so the props context stays referentially stable.
 */
export const contentColored = (color: AlphaColor): PropsContext => {
  let entries = cache.get(color);
  if (!entries) {
    entries = createContentColored(color);
    cache.set(color, entries);
  }
  return entries;
};

/**
 * Components that take the content color of a colored surface as their own
 * `color`. A `ui` component created with `inheritContentColor` lets these
 * entries through when it clears the props context.
 */
const contentColorComponents = [
  "Text",
  "Heading",
  "Link",
  "Label",
  "FieldDescription",
  "Markdown",
  "Breadcrumb",
  "LoadingSpinner",
  "IllustratedMessage",
  "Kbd",
  "Checkbox",
  "Radio",
  "Slider",
  "ProgressBar",
  "Content",
  "Rating",
  "Switch",
  "HeaderNavigation",
  "DonutChart",
  "AlertText",
  "Navigation",
  "Accordion",
  "InlineCode",
] as const;

/**
 * Props context entries that set the content color of a surface. Buttons
 * without a background of their own (`plain`, `outline`) take it whatever their
 * color: the surface color is unknown, so no other color is safe on it.
 */
export const contentColorEntries = (
  color: AlphaColor | undefined,
): PropsContext => {
  if (!color) {
    return {};
  }

  const buttonColor = dynamic<"Button", "color">((props) =>
    props.variant === "plain" ||
    props.variant === "outline" ||
    props.color === "secondary"
      ? color
      : props.color,
  );

  return {
    ...Object.fromEntries(
      contentColorComponents.map((component) => [component, { color }]),
    ),
    Button: { color: buttonColor },
    // Its button is `plain` through the trigger's own context.
    ContextualHelpTrigger: { Button: { color } },
    // `inheritContentColor` does not let `Button` through: a field's own
    // buttons sit in its input. The file field's button does not.
    FileField: { Button: { color: buttonColor } },
    // Not let through `inheritContentColor`: an icon a field renders
    // inside its input would take a color meant for the surface.
    Icon: { color },
    AlertIcon: { color },
  };
};

/** The content color entries of a props context. */
export const pickContentColor = (context: PropsContext): PropsContext => {
  const picked: PropsContext = {};

  for (const component of contentColorComponents) {
    const color = context[component]?.color;
    if (color !== undefined) {
      picked[component] = { color } as never;
    }
  }

  return picked;
};

export default contentColored;
