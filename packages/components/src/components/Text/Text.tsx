import type { PropsWithChildren } from "react";
import type React from "react";
import * as Aria from "react-aria-components";
import type { PropsContext } from "@/lib/propsContext";
import { PropsContextProvider } from "@/lib/propsContext";
import mergePropsContext from "@/lib/propsContext/mergePropsContext";
import { contentColorEntries } from "@/lib/propsContext/contentColor";
import {
  type AlphaColor,
  isAlphaColor,
  type PropsWithElementType,
} from "@/lib/types/props";
import invariant from "invariant";
import type { FlowComponentProps } from "@/lib/componentFactory/flowComponent";
import { flowComponent } from "@/lib/componentFactory/flowComponent";
import { EmulatedBoldText } from "@/components/EmulatedBoldText";
import { Wrap } from "@/components/Wrap";
import clsx from "clsx";
import styles from "./Text.module.scss";
import { SkeletonTextContent } from "@/components/SkeletonMode/components/SkeletonTextContent";
import { useSkeletonMode } from "@/components/SkeletonMode/skeletonModeContext";

export interface TextProps
  extends
    PropsWithChildren,
    Omit<Aria.TextProps, "children" | "elementType">,
    PropsWithElementType<"span" | "div" | "p">,
    FlowComponentProps {
  /**
   * Whether the elements width should match the width it would have with bold
   * text.
   */
  emulateBoldWidth?: boolean;
  /** The color of the text. @default "default" */
  color?: "default" | AlphaColor;
  /** The alignment of the text. @default "start" */
  align?: "start" | "end" | "center";
  /** The text-wrap property of the text. */
  wrap?: "wrap" | "balance" | "pretty";
  /** The white-space property of the text. */
  whiteSpace?: React.CSSProperties["whiteSpace"];
  /** The word-break property of the text. */
  wordBreak?: React.CSSProperties["wordBreak"];
  /**
   * Disables standard and contextual ligatures for predictable, literal text
   * rendering.
   */
  noLigatures?: boolean;
}

/** @flr-generate all */
export const Text = flowComponent(
  "Text",
  (props) => {
    const {
      children,
      className,
      elementType = "span",
      emulateBoldWidth,
      ref,
      color = "default",
      align = "start",
      wrap,
      style: styleFromProps,
      whiteSpace,
      wordBreak,
      noLigatures,
      ...rest
    } = props;

    const isSkeleton = useSkeletonMode();

    const rootClassName = clsx(
      styles.text,
      isAlphaColor(color) && styles[color],
      align && styles[`align-${align}`],
      wrap && styles[`wrap-${wrap}`],
      noLigatures && styles[`no-ligatures`],
      className,
    );

    const textProps = {
      ...rest,
      className: rootClassName,
      inert: isSkeleton || undefined,
    };

    const alphaColor = isAlphaColor(color) ? color : undefined;
    const propsContext: PropsContext = mergePropsContext(
      contentColorEntries(alphaColor),
      {
        Link: { inline: true, color: alphaColor },
        Icon: { className: styles.icon },
        Kbd: { variant: "soft" },
      },
    );

    const style = {
      whiteSpace,
      wordBreak,
      ...styleFromProps,
    };

    const childrenElement = (
      <PropsContextProvider props={propsContext}>
        <Wrap if={emulateBoldWidth}>
          <EmulatedBoldText>
            <SkeletonTextContent defaultWidth="8em">
              {children}
            </SkeletonTextContent>
          </EmulatedBoldText>
        </Wrap>
      </PropsContextProvider>
    );

    if (!props.slot) {
      const Element = elementType;
      return (
        <Element style={style} {...textProps} ref={ref}>
          {childrenElement}
        </Element>
      );
    }

    invariant(
      typeof elementType === "string",
      "'elementType' in Text component must be of type string",
    );

    return (
      <Aria.Text
        style={style}
        {...textProps}
        elementType={elementType}
        ref={ref}
      >
        {childrenElement}
      </Aria.Text>
    );
  },
  { inheritContentColor: true },
);

export default Text;
