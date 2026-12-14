import {
  flowComponent,
  type FlowComponentProps,
} from "@/lib/componentFactory/flowComponent";
import type { ComponentType } from "react";
import * as Recharts from "recharts";
import { useDesignTokens } from "@/lib/theming";
import { type AlphaColor, isAlphaColor } from "@/lib/types/props";

export type ChartGridProps = Omit<FlowComponentProps, "ref"> &
  Pick<
    Recharts.CartesianGridProps,
    "className" | "vertical" | "horizontal" | "strokeDasharray"
  > & {
    children?: never;
    /** The content color of a surface the chart sits on. @default "default" */
    color?: "default" | AlphaColor;
  };

/** @flr-generate all */
export const ChartGrid = flowComponent("ChartGrid", (props) => {
  const { vertical = false, color = "default", ...rest } = props;

  const designTokens = useDesignTokens();
  const gridTokens = designTokens["cartesian-grid"];
  const stroke = isAlphaColor(color)
    ? gridTokens[`color-${color}`].value
    : gridTokens.color.value;

  return (
    <Recharts.CartesianGrid
      vertical={vertical}
      {...rest}
      stroke={stroke}
      strokeWidth={designTokens["cartesian-grid"]["stroke-width"].value}
    />
  );
});

export const TypedChartGrid = () => ChartGrid as ComponentType<ChartGridProps>;

export default ChartGrid;
