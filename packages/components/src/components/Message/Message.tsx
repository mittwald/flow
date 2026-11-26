import { type CSSProperties, type PropsWithChildren } from "react";
import clsx from "clsx";
import styles from "./Message.module.scss";
import {
  type AlphaColor,
  isAlphaColor,
  type PropsWithClassName,
  type PropsWithElementType,
} from "@/lib/types/props";
import {
  dynamic,
  type PropsContext,
  PropsContextProvider,
} from "@/lib/propsContext";
import {
  contentColored,
  contentColorEntries,
} from "@/lib/propsContext/contentColor";
import { IconContextMenu } from "@/components/Icon/components/icons";
import {
  flowComponent,
  type FlowComponentProps,
} from "@/lib/componentFactory/flowComponent";
import ClearPropsContext from "@/lib/propsContext/components/ClearPropsContext";
import locales from "./locales/*.locale.json";
import { useLocalizedStringFormatter } from "@/components/TranslationProvider";
import * as Aria from "react-aria-components";
import { SkeletonRawText } from "@/components/SkeletonMode/components/SkeletonRawText";
import { useWarnDeprecation } from "@/components/DeprecationWarningProvider";

export interface MessageProps
  extends
    PropsWithChildren,
    PropsWithClassName,
    FlowComponentProps<HTMLElement>,
    PropsWithElementType<"article" | "li"> {
  /** Determines the color and orientation of the message. @default "responder" */
  type?: "responder" | "sender";
  /** A custom background color of the message as a CSS color value. */
  backgroundColor?: string;
  /**
   * The color of the message content. A CSS color value is deprecated: it sets
   * the background color, use `backgroundColor` for it.
   *
   * @default "default"
   */
  color?: "default" | AlphaColor | (string & {});
}

/** @flr-generate all */
export const Message = flowComponent("Message", (props) => {
  const {
    type = "responder",
    children,
    className,
    color: colorFromProps,
    backgroundColor: backgroundColorFromProps,
    elementType = "article",
    ref,
  } = props;

  const warnDeprecation = useWarnDeprecation();

  // backwards compatibility
  const isLegacyBackgroundColor =
    colorFromProps !== undefined &&
    colorFromProps !== "default" &&
    !isAlphaColor(colorFromProps);
  if (isLegacyBackgroundColor) {
    warnDeprecation(
      "A CSS color in the 'color' prop of Message is deprecated and will be removed in a future release. Use 'backgroundColor' instead.",
    );
  }

  const backgroundColor =
    backgroundColorFromProps ??
    (isLegacyBackgroundColor ? colorFromProps : undefined);
  const contentColor =
    colorFromProps && isAlphaColor(colorFromProps) ? colorFromProps : undefined;

  const Element = elementType;

  const rootClassName = clsx(
    styles.message,
    styles[type],
    contentColor && styles[`content-${contentColor}`],
    className,
  );

  const style: CSSProperties | undefined = backgroundColor
    ? { "--message-background": backgroundColor }
    : undefined;

  const formatter = useLocalizedStringFormatter(locales, "Message");

  const senderContext: PropsContext["Combine"] = {
    wrapWith: <ClearPropsContext />,
    className: styles.user,
    Avatar: { Initials: { "aria-hidden": true } },
  };

  const contentColorProps = contentColor
    ? contentColored(contentColor)
    : type === "sender"
      ? contentColored("dark")
      : {};

  const textColorProps: PropsContext = contentColor
    ? {
        ...contentColorEntries(contentColor),
        Text: { ...contentColorProps.Text, color: contentColor },
      }
    : {};

  const propsContext: PropsContext = {
    Content: {
      ...contentColorProps,
      ...textColorProps,
      ...textColorProps.Content,
      className: styles.content,
      children: dynamic((props) => {
        return (
          <>
            <div className={styles.tipBorder} aria-hidden />
            <div className={styles.tip} aria-hidden />
            {/* The fragment hides raw text from `Content`'s own text rule. */}
            <SkeletonRawText>{props.children}</SkeletonRawText>
          </>
        );
      }),
    },
    Header: {
      className: styles.header,
      Button: {
        className: styles.headerAction,
        size: "s",
        variant: "plain",
        color: "secondary",
      },
      ContextMenuTrigger: {
        Button: {
          className: styles.headerAction,
          size: "s",
          variant: "plain",
          color: "secondary",
          children: <IconContextMenu />,
          "aria-label": formatter.format("options"),
        },
      },
      Text: { className: styles.date },
      Combine: senderContext,
      // Deprecated alias of Combine — keep it arranged the same way.
      Align: senderContext,
      children: dynamic((props) => (
        <>
          <Aria.VisuallyHidden>
            {formatter.format("headerLabel")}
          </Aria.VisuallyHidden>
          {props.children}
        </>
      )),
    },

    Button: {
      size: "s",
      className: styles.action,
    },
    ActionGroup: {
      preserveOrder: true,
      size: "s",
      className: styles.actionGroup,
      Button: {
        className: styles.actionGroupAction,
      },
    },
  };

  return (
    <PropsContextProvider props={propsContext}>
      <Element ref={ref as never} className={rootClassName} style={style}>
        {children}
      </Element>
    </PropsContextProvider>
  );
});

export default Message;
