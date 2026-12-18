import {
  flowComponent,
  type FlowComponentProps,
} from "@/lib/componentFactory/flowComponent";
import * as Recharts from "recharts";
import type {
  ChartDataValue,
  DataKey,
  DataKeyValue,
} from "@/components/CartesianChart/types";
import { useDesignTokens } from "@/lib/theming";
import { type AlphaColor, isAlphaColor } from "@/lib/types/props";

export type XAxisProps<
  TData extends ChartDataValue = ChartDataValue,
  TDataKey extends DataKey<TData> = DataKey<TData>,
  TDataKeyValue = DataKeyValue<TData, TDataKey>,
> = Omit<FlowComponentProps, "ref"> &
  Pick<
    Recharts.XAxisProps,
    | "className"
    | "orientation"
    | "allowDecimals"
    | "allowDataOverflow"
    | "interval"
    | "minTickGap"
    | "scale"
    | "type"
    | "domain"
    | "hide"
    | "unit"
  > & {
    children?: never;
    dataKey?: TDataKey;
    tickFormatter?: (value: TDataKeyValue, index: number) => string;
    /** The color of the surface the axis sits on. @default "default" */
    color?: "default" | AlphaColor;
  };

/**
 * `tickFormatter` is deliberately not part of the remote surface. A function
 * property crosses the boundary as a thread proxy whose call returns a Promise,
 * and recharts concatenates the formatter's result straight into the tick label
 * — so remotely every tick rendered `[object Promise]`. Dropping it from the
 * remote surface leaves the raw value there; the prop keeps working locally.
 *
 * @flr-generate all
 * @flr-ignore-props tickFormatter
 */
export const XAxis = flowComponent("XAxis", (props) => {
  const { type = "auto", color, ...rest } = props;

  const tokens = useDesignTokens();
  const alphaColor = color && isAlphaColor(color) ? color : undefined;

  return (
    <Recharts.XAxis
      {...rest}
      type={type}
      fontSize={tokens.axis["font-size"].value}
      tick={{
        fill: tokens.axis[
          alphaColor ? (`color-${alphaColor}` as const) : "color"
        ].value,
      }}
      stroke={
        alphaColor ? tokens.axis[`line-color-${alphaColor}`].value : undefined
      }
      tickMargin={parseInt(tokens.axis.spacing.value)}
      tickSize={parseInt(tokens.axis["tick-size"].value)}
    />
  );
});

export { TypedXAxis } from "./types";

export default XAxis;
