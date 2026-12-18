import type { PropsWithChildren } from "react";
import * as Aria from "react-aria-components";
import clsx from "clsx";
import styles from "./DonutChart.module.scss";
import type { CategoricalWithCustomColor } from "@/lib/tokens/CategoricalColors";
import { DonutChartValue } from "@/components/DonutChart/components/DonutChartValue";
import { Donut, getDonutSize } from "@/components/DonutChart/components/Donut";
import { Wrap } from "@/components/Wrap";
import { DonutChartLegend } from "@/components/DonutChart/components/DonutChartLegend";
import { type AlphaColor, isAlphaColor, type Status } from "@/lib/types/props";
import { PropsContextProvider } from "@/lib/propsContext";
import { useSkeletonMode } from "@/components/SkeletonMode/skeletonModeContext";
import type { FlowComponentProps } from "@/lib/componentFactory/flowComponent";
import { flowComponent } from "@/lib/componentFactory/flowComponent";

export interface DonutChartSegment {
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
}

export interface DonutChartProps
  extends
    Omit<Aria.ProgressBarProps, "children" | "valueLabel">,
    PropsWithChildren,
    FlowComponentProps {
  /** The status the donut chart is colored by. */
  status?: Exclude<Status, "unavailable">;
  /** The size variant of the donut chart. @default "m" */
  size?: "m" | "l";
  /** Divides the fill of the donut chart into segments */
  segments?: DonutChartSegment[];
  /** Whether the legend component is shown when segments are used. @default true */
  showLegend?: boolean;
  /** The position of the legend. @default "right" */
  legendPosition?: "top" | "left" | "bottom" | "right";
  /** The color of the value and the legend. @default "default" */
  color?: "default" | AlphaColor;
}

/** @flr-generate all */
export const DonutChart = flowComponent(
  "DonutChart",
  (props) => {
    const {
      size = "m",
      status = "info",
      className,
      value,
      segments,
      maxValue,
      formatOptions,
      showLegend = true,
      legendPosition = "right",
      color = "default",
      children,
      ref,
      ...rest
    } = props;

    const rootClassName = clsx(
      styles.donutChart,
      size === "l" && styles["size-l"],
      styles[status],
      isAlphaColor(color) && styles[color],
      className,
    );

    const segmentsTotalValue = segments
      ? segments.map((s) => s.value).reduce((a, b) => a + b, 0)
      : undefined;

    const isSkeleton = useSkeletonMode();
    const donutSize = getDonutSize(size);

    const displayedValue = segmentsTotalValue ?? value;

    /* No svg: the donut is one round surface in its size. The legend follows
     the skeleton rules of its items. */
    const skeletonDonut = (
      <span
        className={clsx(styles.donutChart, styles.skeleton, className)}
        style={{ width: donutSize, height: donutSize }}
        aria-hidden
        inert
      />
    );

    const donut = (
      <Aria.ProgressBar
        className={rootClassName}
        value={displayedValue}
        {...rest}
        ref={ref}
      >
        <Donut
          value={displayedValue}
          segments={segments}
          size={size}
          maxValue={maxValue}
        />
        <DonutChartValue value={displayedValue} formatOptions={formatOptions}>
          {children}
        </DonutChartValue>
      </Aria.ProgressBar>
    );

    return (
      <Wrap if={showLegend && segments}>
        <div
          className={clsx(styles.donutChartContainer, styles[legendPosition])}
        >
          {isSkeleton ? skeletonDonut : donut}

          {showLegend && segments && (
            <PropsContextProvider
              props={{
                Text: { color: isAlphaColor(color) ? color : undefined },
              }}
            >
              <DonutChartLegend
                showLegend={showLegend}
                segments={segments}
                formatOptions={formatOptions}
              />
            </PropsContextProvider>
          )}
        </div>
      </Wrap>
    );
  },
  { passContentColor: true },
);

export default DonutChart;
