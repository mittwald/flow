import { type PropsWithChildren } from "react";
import * as Aria from "react-aria-components";
import styles from "./Switch.module.scss";
import clsx from "clsx";
import { IconCheck, IconClose } from "@/components/Icon/components/icons";
import type { FlowComponentProps } from "@/lib/componentFactory/flowComponent";
import { flowComponent } from "@/lib/componentFactory/flowComponent";
import { useFieldComponent } from "@/lib/hooks/useFieldComponent";
import { type PropsContext, PropsContextProvider } from "@/lib/propsContext";
import labelStyles from "@/components/Label/Label.module.scss";
import { useObjectRef } from "react-aria";
import { SkeletonRawText } from "@/components/SkeletonMode/components/SkeletonRawText";
import { type AlphaColor, isAlphaColor } from "@/lib/types/props";

export interface SwitchProps
  extends
    PropsWithChildren<Omit<Aria.SwitchProps, "children" | "inputRef">>,
    FlowComponentProps<HTMLInputElement> {
  /**
   * Whether the label should appear before or after the switch. @default
   * "trailing"
   */
  labelPosition?: "leading" | "trailing";
  /** The color of the switch and its label. @default "default" */
  color?: "default" | AlphaColor;
}

/** @flr-generate all */
export const Switch = flowComponent(
  "Switch",
  (props) => {
    const {
      children,
      className,
      labelPosition = "trailing",
      ref,
      color,
      ...rest
    } = props;

    const alphaColor = color && isAlphaColor(color) ? color : undefined;

    const rootClassName = clsx(
      styles.switch,
      labelPosition !== "trailing" && styles[`label-${labelPosition}`],
      alphaColor && styles[alphaColor],
      className,
    );

    const objectRef = useObjectRef(ref);

    const {
      FieldErrorView,
      FieldErrorCaptureContext,
      fieldPropsContext,
      wrapperProps,
      controlProps,
      skeletonProps,
    } = useFieldComponent(props, "Switch");

    const propsContext: PropsContext = {
      ...fieldPropsContext,
      Label: {
        ...fieldPropsContext.Label,
        optional: false,
        className: styles.label,
        color: alphaColor,
      },
    };

    return (
      <div {...skeletonProps} className={wrapperProps.className}>
        <FieldErrorCaptureContext>
          <Aria.Switch
            {...rest}
            aria-describedby={controlProps["aria-describedby"]}
            className={rootClassName}
            inputRef={objectRef}
          >
            {({ isSelected }) => (
              <PropsContextProvider props={propsContext}>
                <div className={styles.track}>
                  <div className={styles.handle}>
                    {isSelected ? (
                      <IconCheck size="s" />
                    ) : (
                      <IconClose size="s" />
                    )}
                  </div>
                </div>
                <div className={labelStyles.label}>
                  <SkeletonRawText>{children}</SkeletonRawText>
                </div>
              </PropsContextProvider>
            )}
          </Aria.Switch>
        </FieldErrorCaptureContext>
        <FieldErrorView />
      </div>
    );
  },
  { passContentColor: true },
);

export default Switch;
