import type { ComponentProps, PropsWithChildren, ReactNode } from "react";
import { Children } from "react";
import styles from "./Navigation.module.scss";
import clsx from "clsx";
import { dynamic, PropsContextProvider } from "@/lib/propsContext";
import {
  type AlphaColor,
  isAlphaColor,
  type PropsWithClassName,
} from "@/lib/types/props";
import {
  flowComponent,
  type FlowComponentProps,
} from "@/lib/componentFactory/flowComponent";
import type { ComponentPropsContext } from "@/lib/propsContext/types";
import { LinkListTunnelExit } from "@/components/Navigation/components/LinkListTunnelExit/LinkListTunnelExit";
import { containsTextChild } from "@/lib/react/remote";
import { SkeletonTextContent } from "@/components/SkeletonMode/components/SkeletonTextContent";
import { contentColored } from "@/lib/propsContext/contentColor";
import { NavigationItem } from "@/components/Navigation/components/NavigationItem/NavigationItem";

export interface NavigationProps
  extends
    PropsWithChildren<ComponentProps<"nav">>,
    PropsWithClassName,
    FlowComponentProps<HTMLElement> {
  /** The color of the surface the navigation sits on. @default "default" */
  color?: "default" | AlphaColor;
}

/**
 * A bare text node is an anonymous flex item that no rule can reach, so give
 * the label an element the item can truncate.
 */
const wrapTextInLabel = (children: ReactNode): ReactNode =>
  Children.map(children, (child) => {
    const label = (
      <span>
        <SkeletonTextContent defaultWidth="6em">{child}</SkeletonTextContent>
      </span>
    );

    return containsTextChild(child) ? label : child;
  });

/** @flr-generate all */
export const Navigation = flowComponent("Navigation", (props) => {
  const { className, children, ref, color, ...rest } = props;

  const alphaColor = color && isAlphaColor(color) ? color : undefined;

  const rootClassName = clsx(
    styles.navigation,
    alphaColor && styles[alphaColor],
    className,
  );

  const linkPropsContext: ComponentPropsContext<"Link"> = {
    wrapWith: <NavigationItem />,
    className: styles.item,
    unstyled: true,
    children: dynamic((linkProps) => wrapTextInLabel(linkProps.children)),
    Icon: {
      className: styles.icon,
      size: "m",
    },
    Badge: {
      className: styles.badge,
      ...(alphaColor && contentColored(alphaColor).Badge),
    },
    AlertBadge: { className: styles.badge },
    CounterBadge: {
      className: clsx(styles.badge, styles.counterBadge),
      color: alphaColor,
    },
    ItemAction: {
      className: styles.itemAction,
      tunnel: {
        id: "itemAction",
        component: "Navigation",
      },
    },
  };

  return (
    <PropsContextProvider
      props={{
        Link: {
          ...linkPropsContext,
          tunnel: {
            id: "links",
            component: "Navigation",
          },
        },
        NavigationGroup: {
          Link: linkPropsContext,
          Label: { color: alphaColor },
        },
      }}
    >
      <nav className={rootClassName} role="navigation" {...rest} ref={ref}>
        <LinkListTunnelExit id="links" component="Navigation" />
        {children}
      </nav>
    </PropsContextProvider>
  );
});

export default Navigation;
