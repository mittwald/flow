import {
  Children,
  type PropsWithChildren,
  type ReactElement,
  type ReactNode,
} from "react";
import styles from "./Rating.module.scss";
import clsx from "clsx";
import * as Aria from "react-aria-components";
import { RatingSegment } from "@/components/Rating/components/RatingSegment";
import {
  flowComponent,
  type FlowComponentProps,
} from "@/lib/componentFactory/flowComponent";
import { type PropsContext, PropsContextProvider } from "@/lib/propsContext";
import { useFieldComponent } from "@/lib/hooks/useFieldComponent";
import { useObjectRef } from "@react-aria/utils";
import { useMakeFocusable } from "@/lib/hooks/dom/useMakeFocusable";
import { UiComponentTunnelExit } from "@/components/UiComponentTunnel/UiComponentTunnelExit";
import { RatingSegmentContextProvider } from "@/components/Rating/context";
import {
  SkeletonModeReset,
  useSkeletonMode,
} from "@/components/SkeletonMode/skeletonModeContext";
import { type AlphaColor, isAlphaColor } from "@/lib/types/props";

export interface RatingProps
  extends
    FlowComponentProps,
    PropsWithChildren,
    Omit<Aria.RadioGroupProps, "children" | "value" | "defaultValue"> {
  /**
   * The value sets the amount of filled stars. Decimals are rounded to the
   * nearest whole star. @default 0
   */
  value?: number;
  /**
   * The defaultValue sets the amount of default filled stars. Decimals are
   * rounded to the nearest whole star. @default 0
   */
  defaultValue?: number;
  /** The size of the component. @default "m" */
  size?: "s" | "m";
  /**
   * The number of segments the rating consists of. Ignored when the rating has
   * `RatingSegment` children — those define the number of segments themselves.
   *
   * @default 5
   */
  maxValue?: number;
  /**
   * How the segments are filled. `cumulative` fills every segment up to the
   * value, `single` fills only the selected segment.
   *
   * @default "cumulative"
   */
  fill?: "cumulative" | "single";
  /** An alternative icon for the empty state */
  iconEmpty?: ReactElement;
  /** An alternative icon for the filled state */
  iconFilled?: ReactElement;
  /** The color of the label and the stars. @default "default" */
  color?: "default" | AlphaColor;
}

const segmentsTunnelId = "segments";

// Segment values are whole numbers, so a decimal would match no segment.
const toSegmentValue = (value?: number) =>
  value === undefined ? undefined : Math.round(value).toString();

/**
 * @flr-generate all
 * @flr-slot-props iconEmpty, iconFilled
 */
export const Rating = flowComponent(
  "Rating",
  (props) => {
    const {
      value,
      defaultValue,
      size = "m",
      maxValue = 5,
      fill = "cumulative",
      className,
      children,
      ref,
      iconEmpty,
      iconFilled,
      color = "default",
      ...rest
    } = props;

    const {
      FieldErrorView,
      FieldErrorCaptureContext,
      wrapperProps,
      controlProps,
      fieldPropsContext,
    } = useFieldComponent(props, "Rating");

    const isSkeleton = useSkeletonMode();

    const rootClassName = clsx(
      styles.rating,
      styles[`size-${size}`],
      styles[`fill-${fill}`],
      isSkeleton && styles.skeleton,
      isAlphaColor(color) && styles[color],
      wrapperProps.className,
      className,
    );

    const localRef = useObjectRef(ref);

    useMakeFocusable(localRef);

    const segmentProps = { size, iconEmpty, iconFilled };

    const propsContext: PropsContext = {
      ...fieldPropsContext,
      RatingSegment: {
        ...segmentProps,
        tunnel: { id: segmentsTunnelId, component: "Rating" },
      },
    };

    const defaultSegments = Array.from({ length: maxValue }, (_, index) => (
      <RatingSegment key={index} {...segmentProps} />
    ));

    const renderSegments = (tunnelChildren: ReactNode) => {
      const tunneledSegments = Children.toArray(tunnelChildren);
      const segments =
        tunneledSegments.length > 0 ? tunneledSegments : defaultSegments;

      return segments.map((segment, index) => (
        <RatingSegmentContextProvider
          key={index}
          value={{ value: index + 1, count: segments.length }}
        >
          {segment}
        </RatingSegmentContextProvider>
      ));
    };

    return (
      <Aria.RadioGroup
        {...rest}
        aria-describedby={controlProps["aria-describedby"]}
        className={rootClassName}
        value={toSegmentValue(value)}
        defaultValue={toSegmentValue(defaultValue)}
        ref={localRef}
        inert={isSkeleton || undefined}
      >
        <FieldErrorCaptureContext>
          <PropsContextProvider
            props={propsContext}
            dependencies={[size, iconEmpty, iconFilled]}
          >
            {children}
          </PropsContextProvider>
          <div className={styles.ratingSegments}>
            <SkeletonModeReset>
              <UiComponentTunnelExit id={segmentsTunnelId} component="Rating">
                {renderSegments}
              </UiComponentTunnelExit>
            </SkeletonModeReset>
          </div>
        </FieldErrorCaptureContext>
        <FieldErrorView />
      </Aria.RadioGroup>
    );
  },
  { inheritContentColor: true },
);

export default Rating;
