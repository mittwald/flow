import type { AlphaColor } from "@/lib/types/props";
import { type PropsWithChildren } from "react";
import clsx from "clsx";
import { PropsContextProvider } from "@/lib/propsContext";
import * as Aria from "react-aria-components";
import { DateInput } from "./components/DateInput";
import { Popover } from "@/components/Popover/Popover";
import { useOverlayController } from "@/lib/controller";
import {
  flowComponent,
  type FlowComponentProps,
} from "@/lib/componentFactory/flowComponent";
import { Calendar } from "@/components/Calendar";
import { useFieldComponent } from "@/lib/hooks/useFieldComponent";
import styles from "./DatePicker.module.scss";
import { useControlledHostValueProps } from "@/lib/remote/useControlledHostValueProps";

export interface DatePickerProps<T extends Aria.DateValue = Aria.DateValue>
  extends
    PropsWithChildren<Omit<Aria.DatePickerProps<T>, "children" | "ref">>,
    FlowComponentProps<HTMLSpanElement> {
  /** The color of the label, the description and the control. @default "default" */
  color?: "default" | AlphaColor;
}

/** @flr-generate all */
export const DatePicker = flowComponent(
  "DatePicker",
  (props) => {
    // `null` is what react-aria's date picker state uses for "no date"
    const { children, className, onChange, onOpenChange, ref, ...rest } =
      useControlledHostValueProps(props, null);

    const popoverController = useOverlayController("Popover", {
      reuseControllerFromContext: false,
    });
    const {
      FieldErrorView,
      FieldErrorCaptureContext,
      wrapperProps,
      controlProps,
      fieldPropsContext,
      skeletonProps,
    } = useFieldComponent(props, "DatePicker");

    const rootClassName = clsx(wrapperProps.className, className);

    return (
      <Aria.DatePicker
        {...rest}
        {...controlProps}
        {...skeletonProps}
        className={rootClassName}
        onOpenChange={(v) => popoverController.setOpen(v)}
        isOpen={popoverController.isOpen}
        onChange={(value) => {
          if (onChange) {
            onChange(value);
          }
          popoverController.close();
        }}
      >
        <FieldErrorCaptureContext>
          <DateInput isDisabled={props.isDisabled} ref={ref} />
          <PropsContextProvider props={fieldPropsContext}>
            {children}
          </PropsContextProvider>
          <Popover
            placement="bottom end"
            isDialogContent
            controller={popoverController}
            onOpenChange={onOpenChange}
          >
            <Calendar className={styles.calendar} />
          </Popover>
        </FieldErrorCaptureContext>
        <FieldErrorView />
      </Aria.DatePicker>
    );
  },
  { inheritContentColor: true },
);

export default DatePicker;
