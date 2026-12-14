import { type AlphaColor, isAlphaColor } from "@/lib/types/props";
import type { PropsWithChildren } from "react";
import styles from "./RadioGroup.module.scss";
import * as Aria from "react-aria-components";
import clsx from "clsx";
import type { PropsContext } from "@/lib/propsContext";
import { PropsContextProvider } from "@/lib/propsContext";
import type { ColumnLayoutProps } from "@/components/ColumnLayout";
import { ColumnLayout } from "@/components/ColumnLayout";
import type { FlowComponentProps } from "@/lib/componentFactory/flowComponent";
import { flowComponent } from "@/lib/componentFactory/flowComponent";
import { useObjectRef } from "@react-aria/utils";
import { useMakeFocusable } from "@/lib/hooks/dom/useMakeFocusable";
import { useFieldComponent } from "@/lib/hooks/useFieldComponent";
import { UiComponentTunnelExit } from "@/components/UiComponentTunnel/UiComponentTunnelExit";

export interface RadioGroupProps
  extends
    PropsWithChildren<Omit<Aria.RadioGroupProps, "children">>,
    FlowComponentProps,
    Pick<ColumnLayoutProps, "s" | "m" | "l"> {
  /** The color of the label, the description and the control. @default "default" */
  color?: "default" | AlphaColor;
}

/** @flr-generate all */
export const RadioGroup = flowComponent(
  "RadioGroup",
  (props) => {
    const { children, className, s, m, l, ref, ...rest } = props;

    const {
      FieldErrorView,
      FieldErrorCaptureContext,
      wrapperProps,
      controlProps,
      fieldPropsContext,
      skeletonProps,
    } = useFieldComponent(props, "RadioGroup");

    const rootClassName = clsx(wrapperProps.className, className);
    const propsContext: PropsContext = {
      RadioButton: {
        tunnel: {
          id: "radioButtons",
          component: "RadioGroup",
        },
      },
      Radio: {
        ...(isAlphaColor(props.color) && { color: props.color }),
        tunnel: {
          id: "radios",
          component: "RadioGroup",
        },
      },
      ...fieldPropsContext,
    };

    const localRadioRef = useObjectRef(ref);
    useMakeFocusable(localRadioRef);

    return (
      <Aria.RadioGroup
        {...rest}
        {...skeletonProps}
        aria-describedby={controlProps["aria-describedby"]}
        className={rootClassName}
        ref={localRadioRef}
      >
        <FieldErrorCaptureContext>
          <PropsContextProvider props={propsContext}>
            <ColumnLayout s={s} m={m} l={l} className={styles.radioGroup}>
              <UiComponentTunnelExit id="radioButtons" component="RadioGroup" />
            </ColumnLayout>

            <ColumnLayout
              s={s ?? [1]}
              m={m ?? [1]}
              l={l ?? [1]}
              rowGap="s"
              className={styles.radioGroup}
            >
              <UiComponentTunnelExit id="radios" component="RadioGroup" />
            </ColumnLayout>

            {children}
          </PropsContextProvider>
        </FieldErrorCaptureContext>
        <FieldErrorView />
      </Aria.RadioGroup>
    );
  },
  { inheritContentColor: true },
);

export default RadioGroup;
