import {
  type AlphaColor,
  isAlphaColor,
  type PropsWithElementType,
} from "@/lib/types/props";
import clsx from "clsx";
import styles from "./CounterBadge.module.scss";
import type { FlowComponentProps } from "@/lib/componentFactory/flowComponent";
import { flowComponent } from "@/lib/componentFactory/flowComponent";
import { useSkeletonMode } from "@/components/SkeletonMode/skeletonModeContext";

export interface CounterBadgeProps
  extends PropsWithElementType<"span">, FlowComponentProps {
  /** The number displayed inside the badge. */
  count?: number;
  /** The color of the badge. @default "default" */
  color?: "default" | AlphaColor;
}

/** @flr-generate all */
export const CounterBadge = flowComponent("CounterBadge", (props) => {
  const { className, count, ref, color, ...rest } = props;

  const isSkeleton = useSkeletonMode();

  const rootClassName = clsx(
    styles.counterBadge,
    color && isAlphaColor(color) && styles[color],
    isSkeleton && styles.skeleton,
    className,
  );

  const content = count && count > 99 ? "99+" : count;

  return (
    <span
      className={rootClassName}
      {...rest}
      aria-hidden
      ref={ref}
      inert={isSkeleton || undefined}
      data-digits={content === undefined ? 0 : String(content).length}
    >
      {content}
    </span>
  );
});

export default CounterBadge;
