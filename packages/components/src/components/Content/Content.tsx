import type { PropsWithChildren } from "react";
import clsx from "clsx";
import {
  type AlphaColor,
  isAlphaColor,
  type PropsWithElementType,
} from "@/lib/types/props";
import type { FlowComponentProps } from "@/lib/componentFactory/flowComponent";
import { flowComponent } from "@/lib/componentFactory/flowComponent";
import { SkeletonRawText } from "@/components/SkeletonMode/components/SkeletonRawText";
import styles from "./Content.module.scss";

export interface ContentProps
  extends
    PropsWithChildren,
    PropsWithElementType<"div" | "section" | "span">,
    FlowComponentProps {
  /** @internal */
  slot?: string;
  /** The color of the content. @default "default" */
  color?: "default" | AlphaColor;
}

/** @flr-generate all */
export const Content = flowComponent(
  "Content",
  (props) => {
    const {
      children,
      elementType = "div",
      color = "default",
      className,
      ref,
      ...rest
    } = props;

    const Element = elementType;

    const rootClassName = clsx(isAlphaColor(color) && styles[color], className);

    return (
      <Element ref={ref} className={rootClassName || undefined} {...rest}>
        <SkeletonRawText>{children}</SkeletonRawText>
      </Element>
    );
  },
  { inheritContentColor: true },
);

export default Content;
