import { Markdown, type XAxis } from "@/index";
import type { ComponentProps } from "react";
import { expectTypeOf } from "vitest";

/* `@flr-ignore-props` takes a prop off the remote surface, types included. */
type MarkdownProps = ComponentProps<typeof Markdown>;

expectTypeOf<MarkdownProps>().not.toHaveProperty("components");
expectTypeOf<MarkdownProps>().not.toHaveProperty("rehypePlugins");
expectTypeOf<MarkdownProps>().not.toHaveProperty("remarkPlugins");
expectTypeOf<MarkdownProps>().not.toHaveProperty("remarkRehypeOptions");
expectTypeOf<MarkdownProps>().toHaveProperty("headingOffset");
expectTypeOf<ComponentProps<typeof XAxis>>().not.toHaveProperty(
  "tickFormatter",
);

export const ignoredPropIsRejected = (
  // @ts-expect-error `remarkRehypeOptions` is not available to remote components
  <Markdown remarkRehypeOptions={{ footnoteLabel: "Notes" }}>text</Markdown>
);
