import type { ComponentProps, PropsWithChildren, ReactNode } from "react";
import styles from "../../ListItemView.module.scss";
import itemStyles from "@/components/List/components/Items/components/Item/Item.module.scss";
import {
  dynamic,
  type PropsContext,
  PropsContextProvider,
} from "@/lib/propsContext";
import type { ListViewMode } from "@/components/List/model/types";
import clsx from "clsx";
import {
  ColumnLayout,
  type ColumnLayoutProps,
} from "@/components/ColumnLayout";

export type ListItemViewContentProps = PropsWithChildren &
  Pick<ColumnLayoutProps, "s" | "m" | "l"> & {
    title?: ReactNode;
    subTitle?: ReactNode;
    avatar?: ReactNode;
    button?: ReactNode;
    bottom?: ReactNode;
    checkbox?: ReactNode;
    viewMode?: ListViewMode;
  };

/*
 * The bottom content also carries Item's own `bottomContent` class.
 * Item.module.scss uses it to exclude this area from the item's hover and
 * pressed background — it has its own interactive elements.
 */
const getStyleForContentSlot = (slot?: string) =>
  slot === "bottom"
    ? clsx(styles.bottomContent, itemStyles.bottomContent)
    : styles.topContent;

const contentProps: Record<string, ComponentProps<"div">> = {
  bottom: {
    onMouseDown: (e) => e.stopPropagation(),
    onPointerDown: (e) => e.stopPropagation(),
  },
};

/* A secondary button hovers in the item's own hover tone; dark hovers translucent. */
const darkWhenSecondary = (
  color: string | undefined,
  variant: string,
): "dark" | undefined =>
  color === "secondary" && variant !== "solid" ? "dark" : undefined;

const buttonOnItem = {
  color: dynamic<"Button", "color">(
    (p) => darkWhenSecondary(p.color, p.variant ?? "solid") ?? p.color,
  ),
};

const copyButtonOnItem = {
  color: dynamic<"CopyButton", "color">(
    (p) =>
      darkWhenSecondary(p.color ?? "secondary", p.variant ?? "plain") ??
      p.color,
  ),
};

const propsContext: PropsContext = {
  ContextMenu: {
    placement: "bottom end",
  },
  Button: {
    className: styles.action,
    ...buttonOnItem,
  },
  CopyButton: copyButtonOnItem,
  ActionGroup: {
    className: styles.action,
  },
  Content: {
    className: dynamic((p) => getStyleForContentSlot(p.slot)),
    onMouseDown: dynamic((p) => contentProps[p.slot ?? "top"]?.onMouseDown),
    onPointerDown: dynamic((p) => contentProps[p.slot ?? "top"]?.onPointerDown),
  },
  Avatar: {
    className: styles.avatar,
  },
  Heading: {
    className: styles.heading,
    level: 5,
    size: "xs",
    elementType: "span",
    Badge: { className: styles.badge },
    AlertBadge: { className: styles.badge },
    Button: buttonOnItem,
    CopyButton: copyButtonOnItem,
  },
  Text: {
    className: styles.text,
    Button: buttonOnItem,
    CopyButton: copyButtonOnItem,
  },
  Link: {
    unstyled: true,
  },
};

/** @flr-generate all */
export const ListItemViewContent = (props: ListItemViewContentProps) => {
  const {
    children,
    avatar,
    title,
    subTitle,
    button,
    bottom,
    checkbox,
    viewMode,
    s,
    m,
    l,
  } = props;

  const className = clsx(
    styles.view,
    viewMode === "tiles" ? styles.tileView : styles.listView,
  );

  const header = (
    <div className={styles.header}>
      <div className={styles.checkboxContainer}>{checkbox}</div>
      {avatar}
      <div className={styles.title}>
        {title}
        <div className={styles.subTitle}>{subTitle}</div>
      </div>
    </div>
  );

  const innerListContent = (
    <>
      {header}
      {children}
    </>
  );

  const listColumnsContentView = (
    <ColumnLayout
      s={s}
      m={m}
      l={l}
      className={clsx(styles.content, styles.columnLayout)}
    >
      {innerListContent}
    </ColumnLayout>
  );

  const listDefaultContentView = (
    <div className={styles.content}>{innerListContent}</div>
  );

  const listView = (
    <>
      <div className={styles.contentWrapper}>
        {s || m || l ? listColumnsContentView : listDefaultContentView}
        {button}
      </div>
      {bottom}
    </>
  );

  const tilesViews = (
    <>
      <div className={styles.avatarContainer}>{avatar}</div>
      <div className={styles.content}>
        <div className={styles.header}>
          <div className={styles.checkboxContainer}>{checkbox}</div>
          <div className={styles.title}>
            {title}
            <div className={styles.subTitle}>{subTitle}</div>
          </div>
          {button}
        </div>
        {children}
        {bottom}
      </div>
    </>
  );

  return (
    <div className={className}>
      <PropsContextProvider props={propsContext}>
        {viewMode === "list" && listView}
        {viewMode === "tiles" && tilesViews}
      </PropsContextProvider>
    </div>
  );
};

export default ListItemViewContent;
