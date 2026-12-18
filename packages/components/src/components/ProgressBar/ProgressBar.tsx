import * as Aria from "react-aria-components";
import type { PropsWithChildren } from "react";
import styles from "./ProgressBar.module.scss";
import clsx from "clsx";
import type { PropsContext } from "@/lib/propsContext";
import { PropsContextProvider } from "@/lib/propsContext";
import { ProgressBarValue } from "@/components/ProgressBar/components/ProgressBarValue";
import { ProgressBarBar } from "@/components/ProgressBar/components/ProgressBarBar";
import { ProgressBarLegend } from "@/components/ProgressBar/components/ProgressBarLegend";
import type { CategoricalWithCustomColor } from "@/lib/tokens/CategoricalColors";
import {
  flowComponent,
  type FlowComponentProps,
} from "@/lib/componentFactory/flowComponent";
import { type AlphaColor, isAlphaColor, type Status } from "@/lib/types/props";
import { useSkeletonMode } from "@/components/SkeletonMode/skeletonModeContext";

export interface ProgressBarProps
  extends
    PropsWithChildren<Omit<Aria.ProgressBarProps, "children">>,
    FlowComponentProps {
  /** The status the progress bar is colored by. */
  status?: Exclude<Status, "unavailable">;
  /** Whether the max value should be displayed. */
  showMaxValue?: boolean;
  /** The size variant of the progress bar. @default "m" */
  size?: "s" | "m" | "l";
  /** Divides the fill of the progress bar into segments */
  segments?: {
    value: number;
    title: string;
    /**
     * The color of the segment. Default: the categorical color at the segment's
     * position.
     *
     * @deprecatedValues sea-green, palatinate-blue, tangerine, magenta,
     *   tropical-indigo, malachite, azure, yellow, alloy-orange, lime
     */
    color?: CategoricalWithCustomColor;
    valueText?: string;
  }[];
  /** Whether the legend component is shown when segments are used. @default true */
  showLegend?: boolean;
  /** The color of the label and the value. @default "default" */
  color?: "default" | AlphaColor;
}

/** @flr-generate all */
export const ProgressBar = flowComponent(
  "ProgressBar",
  (props) => {
    const {
      children,
      className,
      status = "info",
      showMaxValue,
      size = "m",
      segments,
      value,
      formatOptions,
      showLegend = true,
      maxValue,
      valueLabel,
      color = "default",
      ...rest
    } = props;

    const isSkeleton = useSkeletonMode();

    const rootClassName = clsx(
      styles.progressBar,
      styles[`size-${size}`],
      styles[status],
      isAlphaColor(color) && styles[color],
      isSkeleton && styles.skeleton,
      className,
    );

    const propsContext: PropsContext = {
      Label: {
        className: styles.label,
        unstyled: true,
      },
      Text: {
        color: isAlphaColor(color) ? color : undefined,
      },
    };

    const segmentsTotalValue = segments
      ? segments.map((s) => s.value).reduce((a, b) => a + b, 0)
      : undefined;

    return (
      <Aria.ProgressBar
        className={rootClassName}
        value={segmentsTotalValue ?? value}
        formatOptions={formatOptions}
        maxValue={maxValue}
        {...rest}
        inert={isSkeleton || undefined}
      >
        {({ percentage }) => (
          <PropsContextProvider props={propsContext}>
            {children}

            <ProgressBarValue
              showMaxValue={showMaxValue}
              maxValue={maxValue}
              formatOptions={formatOptions}
              value={segmentsTotalValue ?? value}
              valueLabel={valueLabel}
            />

            <ProgressBarBar percentage={percentage} segments={segments} />

            <ProgressBarLegend
              showLegend={showLegend}
              segments={segments}
              formatOptions={formatOptions}
            />
          </PropsContextProvider>
        )}
      </Aria.ProgressBar>
    );
  },
  { passContentColor: true },
);

export default ProgressBar;
