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
import { useCartesianChartContext } from "@/components/CartesianChart/context";
import { useDesignTokens } from "@/lib/theming";
import { type AlphaColor, isAlphaColor } from "@/lib/types/props";
import { useTickLabelWidth } from "@/components/CartesianChart/hooks/useTickLabelWidth";

export type YAxisProps<
  TData extends ChartDataValue = ChartDataValue,
  TDataKey extends DataKey<TData> = DataKey<TData>,
  TDataMatch = DataKeyValue<TData, TDataKey>,
> = Omit<FlowComponentProps, "ref"> &
  Pick<
    Recharts.YAxisProps,
    | "className"
    | "orientation"
    | "allowDecimals"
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
    tickFormatter?: (value: TDataMatch, index: number) => string;
    /**
     * The width of the axis in pixels. `"auto"` sizes the axis to its widest
     * tick label. Defaults to `"auto"` for a category axis (e.g. with `layout`
     * set to `"vertical"`) and to `60` otherwise. Pin a number to align the
     * plot areas of synchronized charts.
     */
    width?: number | "auto";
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
export const YAxis = flowComponent("YAxis", (props) => {
  const { domain, type = "auto", width, color, ...rest } = props;
  const alphaColor = color && isAlphaColor(color) ? color : undefined;

  const tokens = useDesignTokens();
  const { layout } = useCartesianChartContext();
  const tickLabels = useTickLabelWidth();

  const isCategoryAxis =
    type === "category" || (type === "auto" && layout === "vertical");
  const isAutoWidth =
    (width ?? (isCategoryAxis ? "auto" : undefined)) === "auto";

  const tickMargin = parseInt(tokens.axis.spacing.value);
  const tickSize = parseInt(tokens.axis["tick-size"].value);
  const tickFill =
    tokens.axis[alphaColor ? (`color-${alphaColor}` as const) : "color"].value;

  /*
   * Recharts' own `"auto"` stays in charge until the labels are measured, so
   * the first frame is close already.
   */
  const autoWidth =
    tickLabels.width === undefined
      ? "auto"
      : tickLabels.width + tickSize + tickMargin;

  /*
   * Recharts' default tick label, plus the measuring ref. Recharts passes a
   * numeric axis width on to the label, which wraps once the text is wider —
   * so the label drops it, as it does with `"auto"`.
   */
  const measuredTick = (tickProps: Recharts.YAxisTickContentProps) => {
    const { payload, index, tickFormatter } = tickProps;
    const value = `${tickFormatter ? tickFormatter(payload.value, index) : payload.value}${rest.unit ?? ""}`;
    return (
      <Recharts.Text
        {...tickProps}
        ref={tickLabels.labelRef}
        className="recharts-cartesian-axis-tick-value"
        fill={tickFill}
        width={undefined}
      >
        {value}
      </Recharts.Text>
    );
  };

  return (
    <Recharts.YAxis
      {...rest}
      allowDataOverflow
      domain={domain}
      type={type}
      width={isAutoWidth ? autoWidth : width}
      fontSize={tokens.axis["font-size"].value}
      tick={isAutoWidth ? measuredTick : { fill: tickFill }}
      stroke={
        alphaColor ? tokens.axis[`line-color-${alphaColor}`].value : undefined
      }
      tickMargin={tickMargin}
      tickSize={tickSize}
    />
  );
});

export { TypedYAxis } from "./types";

export default YAxis;
