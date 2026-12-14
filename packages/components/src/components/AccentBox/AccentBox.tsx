import type { CSSProperties, PropsWithChildren } from "react";
import {
  type AlphaColor,
  decorativeColors,
  deprecatedDecorativeColors,
  type DeprecatedDecorativeColor,
  type PropsWithClassName,
  type PropsWithElementType,
} from "@/lib/types/props";
import clsx from "clsx";
import styles from "./AccentBox.module.scss";
import {
  flowComponent,
  type FlowComponentProps,
} from "@/lib/componentFactory/flowComponent";
import {
  dynamic,
  type PropsContext,
  PropsContextProvider,
} from "@/lib/propsContext";
import {
  contentColored,
  contentColorEntries,
} from "@/lib/propsContext/contentColor";
import mergePropsContext from "@/lib/propsContext/mergePropsContext";
import { SectionHeadingReset } from "@/components/Section/context";
import { useDeprecatedColor } from "@/lib/hooks/useDeprecatedColor";
import { styleClassname } from "@/lib/scss/selectors";

/** The brand gradients, one per decorative color. */
const accentBoxGradients = [
  "gradient-navy",
  "gradient-sage",
  "gradient-lilac",
  "gradient-salmon",
] as const;

/**
 * Deprecated background colors and the value each renders as. `gradient` was
 * the only gradient; navy is the standard one now. `green` rendered the success
 * mint; AccentBox is decorative, so it takes the brand's green.
 */
const deprecatedBackgroundColors = {
  ...deprecatedDecorativeColors,
  gradient: "gradient-navy",
  green: "sage",
} as const;

const accentBoxBackgroundColors = [
  "neutral",
  ...decorativeColors,
  ...accentBoxGradients,
  // deprecated
  ...(Object.keys(deprecatedDecorativeColors) as DeprecatedDecorativeColor[]),
  "gradient",
  "green",
] as const;

/** Colored surfaces, where content defaults to `dark`. */
const decorativeBackgroundColors: readonly string[] = [
  ...decorativeColors,
  ...accentBoxGradients,
];

type AccentBoxBackgroundColor = (typeof accentBoxBackgroundColors)[number];
type AccentBoxWithCustomBackgroundColor =
  AccentBoxBackgroundColor | (string & {});

function isFlowColor(
  something: unknown,
): something is AccentBoxBackgroundColor {
  const anyAccentBoxBackgroundColors =
    accentBoxBackgroundColors as readonly string[];
  return (
    typeof something === "string" &&
    anyAccentBoxBackgroundColors.includes(something)
  );
}

export interface AccentBoxProps
  extends
    PropsWithChildren,
    PropsWithElementType<"div" | "section" | "article">,
    PropsWithClassName,
    FlowComponentProps<HTMLElement> {
  /**
   * The background color of the accent box. Besides the Flow colors, any custom
   * CSS color is supported.
   *
   * @default "neutral"
   * @deprecatedValues violet, teal, green, gradient
   */
  backgroundColor?: AccentBoxWithCustomBackgroundColor;
  /**
   * The content color of the accent box. Defaults to `dark` on the decorative
   * colors and the gradients, otherwise to `default`.
   */
  color?: "default" | AlphaColor;
  /** The background image of the accent box. */
  backgroundImage?: string;
  /**
   * The position of the background image, as a CSS `background-position` value.
   * Use it to keep the motif of the image visible when the box crops it.
   *
   * @default "0% 0%"
   */
  backgroundPosition?: CSSProperties["backgroundPosition"];
  /**
   * The size of the background image, as a CSS `background-size` value.
   *
   * @default "cover"
   */
  backgroundSize?: CSSProperties["backgroundSize"];
  /** The aspect ratio of the accent box. */
  aspectRatio?: CSSProperties["aspectRatio"];
}

/**
 * @flr-generate all
 * @flowStatus beta
 */
export const AccentBox = flowComponent("AccentBox", (props) => {
  const {
    color: colorFromProps,
    backgroundColor: backgroundColorFromProps = "neutral",
    backgroundImage,
    backgroundPosition,
    backgroundSize,
    children,
    elementType = "div",
    className,
    style: styleFromProps,
    aspectRatio,
    ref,
  } = props;

  // backwards compatibility
  const backgroundColorFromColor =
    (colorFromProps as unknown as string) === "neutral" ||
    (colorFromProps as unknown as string) === "gradient" ||
    (colorFromProps as unknown as string) === "green"
      ? (colorFromProps as unknown as AccentBoxBackgroundColor)
      : undefined;

  // The legacy path warns with the prop its replacement belongs on
  const legacyBackgroundColor = useDeprecatedColor(
    backgroundColorFromColor,
    deprecatedBackgroundColors,
    { prop: "backgroundColor" },
  );
  const backgroundColorFromPropsResolved = useDeprecatedColor(
    backgroundColorFromProps,
    deprecatedBackgroundColors,
  );
  const backgroundColor =
    legacyBackgroundColor ?? backgroundColorFromPropsResolved ?? "neutral";

  const isAFlowColor = isFlowColor(backgroundColor);

  const defaultColor = decorativeBackgroundColors.includes(backgroundColor)
    ? "dark"
    : "default";

  const color = backgroundColorFromColor
    ? defaultColor
    : (colorFromProps ?? defaultColor);

  const style = {
    backgroundColor: isAFlowColor ? undefined : backgroundColor,
    backgroundImage: backgroundImage ? `url(${backgroundImage})` : undefined,
    backgroundPosition,
    backgroundSize,
    aspectRatio,
    ...styleFromProps,
  };

  const rootClassName = clsx(
    styles.accentBox,
    isAFlowColor && styleClassname(styles, backgroundColor),
    backgroundImage && styles.backgroundImage,
    className,
  );

  const Element = elementType;

  const contentColor = color === "default" ? undefined : color;

  // Neutral surfaces tint their soft content too, so it stands out in dark
  // mode. A custom background is unknown, so its content keeps its own colors.
  const surfaceContentColor =
    contentColor ?? (isAFlowColor ? "dark" : undefined);
  const contentColorProps: PropsContext = surfaceContentColor
    ? contentColored(surfaceContentColor)
    : {};

  const linkProps = { color: surfaceContentColor } as const;

  /* A Link or Button in the "action" slot covers the whole box. */
  const actionClassName = (slot: string | undefined) =>
    slot === "action" ? styles.action : undefined;

  const contentPropsContext = mergePropsContext(
    mergePropsContext(contentColorProps, contentColorEntries(contentColor)),
    {
      Link: {
        ...linkProps,
        className: dynamic((props) => actionClassName(props.slot)),
      },
      Button: {
        className: dynamic((props) => actionClassName(props.slot)),
      },
      Text: {
        Link: linkProps,
        color: contentColor,
      },
      Heading: {
        ...contentColorProps,
        color: contentColor,
      },
    },
  );

  const propsContext = mergePropsContext(contentPropsContext, {
    Content: contentPropsContext,
    Icon: {
      className: styles.icon,
    },
  });

  return (
    <Element ref={ref as never} className={rootClassName} style={style}>
      <SectionHeadingReset>
        <PropsContextProvider props={propsContext}>
          {children}
        </PropsContextProvider>
      </SectionHeadingReset>
    </Element>
  );
});

export default AccentBox;
