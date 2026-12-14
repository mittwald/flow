import type { AlphaColor } from "@/lib/types/props";
import type { PropsWithChildren } from "react";
import clsx from "clsx";
import { PropsContextProvider } from "@/lib/propsContext";
import * as Aria from "react-aria-components";
import { Popover } from "@/components/Popover";
import { type DateRangePresets, RangeCalendar } from "@/components/Calendar";
import { DateRangeInput } from "./components/DateRangeInput";
import { useOverlayController } from "@/lib/controller";
import {
  flowComponent,
  type FlowComponentProps,
} from "@/lib/componentFactory/flowComponent";
import { useFieldComponent } from "@/lib/hooks/useFieldComponent";
import { useControlledHostValueProps } from "@/lib/remote/useControlledHostValueProps";
import type { RangeValue } from "react-aria";
import type { DateValue } from "@internationalized/date";
import styles from "./DateRangePicker.module.scss";

export interface DateRangePickerProps<T extends Aria.DateValue = Aria.DateValue>
  extends
    PropsWithChildren<Omit<Aria.DateRangePickerProps<T>, "children" | "ref">>,
    FlowComponentProps<HTMLSpanElement> {
  /** The color of the label, the description and the control. @default "default" */
  color?: "default" | AlphaColor;
  /**
   * Whether the calendar offers presets to pick a range with one click. Pass an
   * array to replace the built-in presets with your own.
   *
   * @default false
   */
  withDatePickerPresets?: boolean | DateRangePresets;
}

/** @flr-generate all */
export const DateRangePicker = flowComponent(
  "DateRangePicker",
  (props) => {
    // `null` is what react-aria's date range picker state uses for "no range"
    const {
      children,
      className,
      onChange,
      onOpenChange,
      ref,
      withDatePickerPresets = false,
      ...rest
    } = useControlledHostValueProps(props, null);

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
    } = useFieldComponent(props, "DateRangePicker");

    const rootClassName = clsx(wrapperProps.className, className);

    const onDatePickerChange = (value: RangeValue<DateValue> | null) => {
      if (onChange) {
        onChange(value);
      }
      popoverController.close();
    };

    return (
      <Aria.DateRangePicker
        {...rest}
        {...skeletonProps}
        aria-describedby={controlProps["aria-describedby"]}
        className={rootClassName}
        onOpenChange={(v) => popoverController.setOpen(v)}
        isOpen={popoverController.isOpen}
        onChange={onDatePickerChange}
      >
        <FieldErrorCaptureContext>
          <DateRangeInput isDisabled={props.isDisabled} ref={ref} />
          <PropsContextProvider props={fieldPropsContext}>
            {children}
          </PropsContextProvider>
          <Popover
            placement="bottom end"
            isDialogContent
            controller={popoverController}
            onOpenChange={onOpenChange}
          >
            <RangeCalendar
              withDatePickerPresets={withDatePickerPresets}
              className={styles.calendar}
            />
          </Popover>
        </FieldErrorCaptureContext>
        <FieldErrorView />
      </Aria.DateRangePicker>
    );
  },
  { inheritContentColor: true },
);

export default DateRangePicker;
