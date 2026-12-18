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

export default contentColored;

const scopeCache = new Map<AlphaColor, PropsContext>();

const createContentColorScope = (color: AlphaColor): PropsContext => {
  const colored = contentColored(color);
  const link = { color } as const;

  const entries: PropsContext = {
    ...colored,
    Link: link,
    Text: { ...colored.Text, Link: link, color },
    Heading: { ...colored, color },
  };

  return { ...entries, Content: entries };
};

/**
 * Props context entries that put everything on a colored surface in `color`:
 * text, headings and links, plus the neutral content of `contentColored`.
 * Cached per color, so the props context stays referentially stable.
 */
export const contentColorScope = (color: AlphaColor): PropsContext => {
  let entries = scopeCache.get(color);
  if (!entries) {
    entries = createContentColorScope(color);
    scopeCache.set(color, entries);
  }
  return entries;
};
