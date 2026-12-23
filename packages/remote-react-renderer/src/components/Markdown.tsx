import {
  Markdown as FlowMarkdown,
  type MarkdownProps,
} from "@mittwald/flow-react-components";
import type { FC } from "react";
import { omit } from "remeda";

const hostOnlyPropNames = [
  "components",
  "rehypePlugins",
  "remarkPlugins",
  "remarkRehypeOptions",
] as const satisfies (keyof MarkdownProps)[];

export const Markdown: FC<MarkdownProps> = (props) => (
  <FlowMarkdown {...omit(props, hostOnlyPropNames)} />
);
