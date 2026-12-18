import type { PropsContext } from "@/lib/propsContext/types";
import { dynamic } from "@/lib/propsContext/dynamicProps/dynamic";
import type { AlphaColor } from "@/lib/types/props";

const cache = new Map<AlphaColor, PropsContext>();

const createContentColored = (color: AlphaColor): PropsContext => {
  const entries: PropsContext = {
    InlineCode: { color },
    Badge: {
      color: dynamic((props) =>
        props.color === undefined || props.color === "neutral"
          ? color
          : props.color,
      ),
    },
    Button: {
      color: dynamic((props) =>
        props.color === undefined ||
        (props.color === "secondary" && props.variant === "soft")
          ? color
          : props.color,
      ),
    },
    CopyButton: {
      color: dynamic((props) => props.color ?? color),
    },
  };

  return withTextAndMarkdown(entries);
};

const withTextAndMarkdown = (entries: PropsContext): PropsContext => {
  const withText = { ...entries, Text: entries };
  return { ...withText, Markdown: withText };
};

/**
 * Props context entries that tint the neutral content of a colored surface in
 * `color`. `Text` and `Markdown` clear the context for their children, so they
 * carry them too. Cached per color, so the props context stays referentially
 * stable.
 */
export const contentColored = (color: AlphaColor): PropsContext => {
  let entries = cache.get(color);
  if (!entries) {
    entries = createContentColored(color);
    cache.set(color, entries);
  }
  return entries;
};

const passedCache = new Map<AlphaColor, PropsContext>();

/**
 * `contentColored` plus the components that take a content color as their own
 * `color`. Unlike `contentColored`, only for an explicit content color, not for
 * tinting the soft content of a neutral surface.
 */
export const contentColorPassed = (color: AlphaColor): PropsContext => {
  let entries = passedCache.get(color);
  if (!entries) {
    const base = contentColored(color);
    entries = {
      ...base,
      Button: { ...base.Button, CounterBadge: { color } },
      Label: { color },
      LabeledValue: { color },
      Kbd: { color },
      Separator: { color },
      Rating: { color },
      ProgressBar: { color },
      DonutChart: { color },
      Checkbox: { color },
      RadioGroup: { color },
      Switch: { color },
      Slider: { color },
      TextField: { color },
      TextArea: { color },
      NumberField: { color },
      Select: { color },
      SearchField: { color },
      AlertText: { color },
      AlertIcon: { color },
      CounterBadge: { color },
      Accordion: { color },
      Navigation: { color },
      Tabs: { color },
      XAxis: { color },
      YAxis: { color },
      ChartGrid: { color },
      FieldDescription: { color },
      FieldError: { color },
    };
    passedCache.set(color, entries);
  }
  return entries;
};

/**
 * Props context entries for a neutral surface: every color works on it, only
 * the soft variants that share its background take `dark` to stand out.
 */
export const neutralSurfaceColored: PropsContext = withTextAndMarkdown({
  InlineCode: {
    color: dynamic((props) =>
      props.color === undefined || props.color === "default"
        ? "dark"
        : props.color,
    ),
  },
  Badge: contentColored("dark").Badge,
  Button: {
    color: dynamic((props) =>
      props.color === "secondary" && props.variant === "soft"
        ? "dark"
        : props.color,
    ),
  },
});

export default contentColored;
