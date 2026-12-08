import type { AlphaColor } from "@/lib/types/props";
import { type PropsWithChildren } from "react";
import type { Key } from "react-aria-components";
import * as Aria from "react-aria-components";
import type { PropsContext } from "@/lib/propsContext";
import { PropsContextProvider } from "@/lib/propsContext";
import styles from "./Select.module.scss";
import clsx from "clsx";
import { IconChevronDown } from "@/components/Icon/components/icons";
import type { FlowComponentProps } from "@/lib/componentFactory/flowComponent";
import { flowComponent } from "@/lib/componentFactory/flowComponent";
import { Options } from "@/components/Options";
import { getOptionsTunnelProps } from "@/components/Option/optionsTunnel";
import type { PropsWithClassName } from "@/lib/types/props";
import { useOverlayController } from "@/lib/controller";
import { useFieldComponent } from "@/lib/hooks/useFieldComponent";
import { UiComponentTunnelExit } from "@/components/UiComponentTunnel/UiComponentTunnelExit";
import { useWarnDeprecation } from "@/components/DeprecationWarningProvider";

export interface SelectProps
  extends
    PropsWithChildren<
      Omit<
        Aria.SelectProps<string, "single" | "multiple">,
        "children" | "className" | "ref"
      >
    >,
    FlowComponentProps<HTMLButtonElement>,
    PropsWithClassName {
  /** The color of the label, the description and the control. @default "default" */
  color?: "default" | AlphaColor;
  /** Handler that is called when the selected value changes. */
  onChange?: (value: Key | Key[] | null) => void;
  /** @deprecated Use `onChange` instead. */
  onSelectionChange?: (value: Key | Key[] | null) => void;
  /** Whether the component is read only. */
  isReadOnly?: boolean;
}

/** @flr-generate all */
export const Select = flowComponent(
  "Select",
  (props) => {
    const {
      children,
      className,
      onChange,
      onSelectionChange,
      isReadOnly,
      ref,
      ...rest
    } = props;

    const warnDeprecation = useWarnDeprecation();
    if (onSelectionChange !== undefined) {
      warnDeprecation(
        "The 'onSelectionChange' prop is deprecated and will be removed in a future release. Use 'onChange' instead.",
      );
    }

    const {
      FieldErrorView,
      fieldPropsContext,
      wrapperProps,
      controlProps,
      FieldErrorCaptureContext,
      skeletonProps,
    } = useFieldComponent(props, "Select");

    const rootClassName = clsx(
      wrapperProps.className,
      styles.select,
      className,
    );

    const propsContext: PropsContext = {
      Option: {
        tunnel: getOptionsTunnelProps("Select"),
      },
      ...fieldPropsContext,
    };

    const controller = useOverlayController("Select", {
      reuseControllerFromContext: false,
    });
    const isOpen = controller.useIsOpen();

    return (
      <Aria.Select
        {...rest}
        {...controlProps}
        {...skeletonProps}
        className={rootClassName}
        onChange={(value) => {
          if (!isReadOnly) {
            onChange?.(value);
            onSelectionChange?.(value);
          }
        }}
        onOpenChange={(isOpen) => !isReadOnly && controller.setOpen(isOpen)}
        isOpen={isOpen}
        data-readonly={isReadOnly}
      >
        <FieldErrorCaptureContext>
          <PropsContextProvider props={propsContext}>
            <Aria.Button
              data-readonly={isReadOnly}
              className={styles.toggle}
              ref={ref}
            >
              <Aria.SelectValue>
                {({ selectedText, isPlaceholder }) =>
                  isPlaceholder || !selectedText ? undefined : selectedText
                }
              </Aria.SelectValue>
              <IconChevronDown />
            </Aria.Button>
            {children}
            <Options controller={controller}>
              <UiComponentTunnelExit id="options" component="Select" />
            </Options>
          </PropsContextProvider>
        </FieldErrorCaptureContext>
        <FieldErrorView />
      </Aria.Select>
    );
  },
  { inheritContentColor: true },
);

export default Select;
