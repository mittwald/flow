import type { AlphaColor } from "@/lib/types/props";
import {
  flowComponent,
  type FlowComponentProps,
} from "@/lib/componentFactory/flowComponent";
import type { PropsWithContainerBreakpointSize } from "@/lib/types/props";
import { type PropsWithChildren } from "react";
import * as Aria from "react-aria-components";
import styles from "./SegmentedControl.module.scss";
import { getContainerBreakpointSizeClassName } from "@/lib/getContainerBreakpointSizeClassName";
import { type PropsContext } from "@/lib/propsContext";
import { PropsContextProvider } from "@/lib/propsContext";
import clsx from "clsx";
import { useObjectRef } from "@react-aria/utils";
import { useMakeFocusable } from "@/lib/hooks/dom/useMakeFocusable";
import { useFieldComponent } from "@/lib/hooks/useFieldComponent";
import { UiComponentTunnelExit } from "@/components/UiComponentTunnel/UiComponentTunnelExit";
import { useWarnDeprecation } from "@/components/DeprecationWarningProvider";

export interface SegmentedControlProps
  extends
    PropsWithChildren<Omit<Aria.RadioGroupProps, "children" | "ref">>,
    FlowComponentProps<HTMLDivElement>,
    PropsWithContainerBreakpointSize {
  /** The color of the label, the description and the control. @default "default" */
  color?: "default" | AlphaColor;
}

/**
 * @deprecated Use `Tabs` to switch content, or `RadioGroup` to select a value.
 * @flr-generate all
 */
export const SegmentedControl = flowComponent(
  "SegmentedControl",
  (props) => {
    const warnDeprecation = useWarnDeprecation();
    warnDeprecation(
      "The 'SegmentedControl' component is deprecated and will be removed in a future release. Use 'Tabs' instead when it switches content, or 'RadioGroup' instead when it sets a value.",
    );

    const {
      children,
      className,
      containerBreakpointSize = "m",
      ref,
      ...rest
    } = props;

    const {
      FieldErrorView,
      fieldPropsContext,
      wrapperProps,
      controlProps,
      FieldErrorCaptureContext,
      skeletonProps,
    } = useFieldComponent(props, "SegmentedControl");

    const rootClassName = clsx(
      wrapperProps.className,
      styles.segmentedControlContainer,
      styles[getContainerBreakpointSizeClassName(containerBreakpointSize)],
      className,
    );

    const propsContext: PropsContext = {
      Segment: {
        tunnel: {
          id: "segments",
          component: "SegmentedControl",
        },
        className: styles.segment,
      },
      ...fieldPropsContext,
    };

    const objectRef = useObjectRef(ref);
    useMakeFocusable(objectRef);

    return (
      <Aria.RadioGroup
        {...rest}
        {...skeletonProps}
        aria-describedby={controlProps["aria-describedby"]}
        className={rootClassName}
        ref={objectRef}
      >
        <FieldErrorCaptureContext>
          <PropsContextProvider dependencies={["segment"]} props={propsContext}>
            <div className={styles.segmentedControl}>
              <div className={styles.segments}>
                <UiComponentTunnelExit
                  id="segments"
                  component="SegmentedControl"
                />
              </div>
            </div>
            {children}
          </PropsContextProvider>
        </FieldErrorCaptureContext>
        <FieldErrorView />
      </Aria.RadioGroup>
    );
  },
  { inheritContentColor: true },
);

export default SegmentedControl;
