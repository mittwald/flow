import {
  Children,
  Fragment,
  isValidElement,
  type ReactElement,
  type ReactNode,
} from "react";

/** The children, with fragments unpacked — a conditional step often sits in one. */
export const flattenChildren = (children: ReactNode): ReactNode[] =>
  Children.toArray(children).flatMap((child) =>
    isValidElement<{ children?: ReactNode }>(child) && child.type === Fragment
      ? flattenChildren(child.props.children)
      : [child],
  );

export const isElementOfType = <P>(
  node: ReactNode,
  type: unknown,
): node is ReactElement<P> => isValidElement(node) && node.type === type;

/**
 * The text a node renders, as far as it is written in the tree — what the step
 * list shows for a step title.
 */
export const getTextContent = (node: ReactNode): string => {
  if (typeof node === "string" || typeof node === "number") {
    return String(node);
  }
  if (Array.isArray(node)) {
    return node.map(getTextContent).join("");
  }
  if (isValidElement<{ children?: ReactNode }>(node)) {
    return getTextContent(node.props.children);
  }
  return "";
};
