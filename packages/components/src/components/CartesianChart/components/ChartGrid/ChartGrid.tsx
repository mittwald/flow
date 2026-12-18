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
    /** The color of the surface the grid sits on. @default "default" */
    color?: "default" | AlphaColor;
  };

/** @flr-generate all */
export const ChartGrid = flowComponent("ChartGrid", (props) => {
  const { vertical = false, color, ...rest } = props;
  const alphaColor = color && isAlphaColor(color) ? color : undefined;

  const designTokens = useDesignTokens();

  return (
    <Recharts.CartesianGrid
      vertical={vertical}
      {...rest}
      stroke={
        designTokens["cartesian-grid"][
          alphaColor ? (`color-${alphaColor}` as const) : "color"
        ].value
      }
      strokeWidth={designTokens["cartesian-grid"]["stroke-width"].value}
    />
  );
});

export const TypedChartGrid = () => ChartGrid as ComponentType<ChartGridProps>;

export default ChartGrid;
