import type { PropsWithChildren } from "react";
import type { FlowComponentProps } from "@/lib/componentFactory/flowComponent";
import { flowComponent } from "@/lib/componentFactory/flowComponent";
import * as Aria from "react-aria-components";
import clsx from "clsx";
import styles from "./Slider.module.scss";
import type { PropsContext } from "@/lib/propsContext";
import { PropsContextProvider } from "@/lib/propsContext";
import { Button } from "@/components/Button";
import { IconMinus, IconPlus } from "@/components/Icon/components/icons";
import locales from "./locales/*.locale.json";
import { useLocalizedStringFormatter } from "@/components/TranslationProvider/useLocalizedStringFormatter";
import { useObjectRef } from "@react-aria/utils";
import { useFieldComponent } from "@/lib/hooks/useFieldComponent";
import { UiComponentTunnelExit } from "@/components/UiComponentTunnel/UiComponentTunnelExit";
import { SkeletonTextContent } from "@/components/SkeletonMode/components/SkeletonTextContent";
import { type AlphaColor, isAlphaColor } from "@/lib/types/props";

export interface SliderProps
  extends
    FlowComponentProps<HTMLInputElement>,
    PropsWithChildren<Aria.SliderProps>,
    Pick<Aria.SliderThumbProps, "name"> {
  /** Whether the marker for the initial value should be visible */
  showInitialMarker?: boolean;
  /** Whether the component is read only. */
  isReadOnly?: boolean;
  /** Whether the component is invalid. */
  isInvalid?: boolean;
  /** Hide Buttons, Label and Value */
  sliderOnly?: boolean;
  /** The color of the slider and its texts. @default "default" */
  color?: "default" | AlphaColor;
}

/** @flr-generate all */
export const Slider = flowComponent(
  "Slider",
  (props) => {
    const {
      className,
      children,
      name,
      isDisabled,
      defaultValue,
      showInitialMarker,
      isReadOnly,
      ref,
      step,
      sliderOnly,
      color,
      // Reaches the thumb through `controlProps` – react-aria would add it a
      // second time from the slider.
      "aria-describedby": ignoredAriaDescribedBy,
      ...rest
    } = props;

    const alphaColor = color && isAlphaColor(color) ? color : undefined;

    const rootClassName = clsx(
      styles.slider,
      isDisabled && styles.disabled,
      alphaColor && styles[alphaColor],
      className,
    );

    const {
      FieldErrorView,
      FieldErrorCaptureContext,
      fieldPropsContext,
      wrapperProps,
      controlProps,
      skeletonProps,
    } = useFieldComponent(props, "Slider");

    const stringFormatter = useLocalizedStringFormatter(locales, "Slider");

    const objectRef = useObjectRef(ref);

    const propsContext: PropsContext = {
      ...fieldPropsContext,
      Label: {
        tunnel: {
          id: "label",
          component: "Slider",
        },
        ...fieldPropsContext.Label,
        className: styles.label,
        color: alphaColor,
      },
    };

    const trackPropsContext: PropsContext = {
      Button: {
        isPending: false,
        isFailed: false,
        isSucceeded: false,
        isReadOnly: isReadOnly,
        excludeFromTabOrder: true,
        isDisabled,
        variant: "plain",
        color: alphaColor ?? "secondary",
        size: "s",
      },
    };

    const renderTrack = ({ state }: Aria.SliderTrackRenderProps) => {
      const stepButtons = (
        <>
          <Button
            onPress={() => state.decrementThumb(0, step)}
            aria-label={stringFormatter.format("decrement")}
            className={styles.decrement}
          >
            <IconMinus />
          </Button>
          <Button
            onPress={() => state.incrementThumb(0, step)}
            aria-label={stringFormatter.format("increment")}
            className={styles.increment}
          >
            <IconPlus />
          </Button>
        </>
      );

      const initialMarker = showInitialMarker &&
        typeof defaultValue === "number" && (
          <div
            className={styles.initialMarker}
            style={{
              "--slider--initial-value": state.getValuePercent(defaultValue),
            }}
          />
        );

      return (
        <PropsContextProvider props={trackPropsContext}>
          {!sliderOnly && stepButtons}

          <div
            className={styles.fill}
            style={{
              "--slider--value": state.getThumbPercent(0),
            }}
          />

          {initialMarker}
          <Aria.SliderThumb
            inputRef={objectRef}
            aria-describedby={controlProps["aria-describedby"]}
            name={name}
            className={styles.handle}
            isDisabled={isReadOnly}
          />
        </PropsContextProvider>
      );
    };

    return (
      <div {...skeletonProps} className={wrapperProps.className}>
        <Aria.Slider
          {...rest}
          className={rootClassName}
          isDisabled={isDisabled}
          defaultValue={defaultValue}
          step={step}
        >
          <PropsContextProvider props={propsContext}>
            <FieldErrorCaptureContext>{children}</FieldErrorCaptureContext>

            {!sliderOnly && (
              <div className={styles.text}>
                <Aria.SliderOutput className={styles.value}>
                  {({ defaultChildren }) => (
                    <SkeletonTextContent defaultWidth="2em">
                      {defaultChildren}
                    </SkeletonTextContent>
                  )}
                </Aria.SliderOutput>{" "}
                <UiComponentTunnelExit id="label" component="Slider" />
              </div>
            )}

            <Aria.SliderTrack className={styles.track}>
              {renderTrack}
            </Aria.SliderTrack>
            <FieldErrorView />
          </PropsContextProvider>
        </Aria.Slider>
      </div>
    );
  },
  { passContentColor: true },
);

export default Slider;
