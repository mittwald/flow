import {
  IconCheckboxChecked,
  IconCheckboxEmpty,
  IconCheckboxIndeterminate,
} from "@/components/Icon/components/icons";
import type { FlowComponentProps } from "@/lib/componentFactory/flowComponent";
import { flowComponent } from "@/lib/componentFactory/flowComponent";
import clsx from "clsx";
import type { PropsWithChildren } from "react";
import * as Aria from "react-aria-components";
import styles from "./Checkbox.module.scss";
import { useFieldComponent } from "@/lib/hooks/useFieldComponent";
import { PropsContextProvider } from "@/lib/propsContext";
import { type AlphaColor, isAlphaColor } from "@/lib/types/props";
import { useObjectRef } from "react-aria";
import { SkeletonRawText } from "@/components/SkeletonMode/components/SkeletonRawText";
import {
  SkeletonModeReset,
  useSkeletonMode,
} from "@/components/SkeletonMode/skeletonModeContext";

export interface CheckboxProps
  extends
    PropsWithChildren<
      Omit<Aria.CheckboxProps, "children" | "ref" | "inputRef">
    >,
    FlowComponentProps<HTMLInputElement> {
  /** The class name of the underlying input element. */
  inputClassName?: string;
  /** The color of the box and the label. @default "default" */
  color?: "default" | AlphaColor;
}

/** @flr-generate all */
export const Checkbox = flowComponent(
  "Checkbox",
  (props) => {
    const {
      children,
      className,
      ref,
      inputClassName,
      color = "default",
      ...rest
    } = props;

    const {
      FieldErrorView,
      FieldErrorCaptureContext,
      fieldPropsContext,
      wrapperProps,
      controlProps,
      skeletonProps,
    } = useFieldComponent(props, "Checkbox");

    const inputRef = useObjectRef(ref);
    const isSkeleton = useSkeletonMode();

    const checkedIcon = <IconCheckboxChecked className={styles.icon} />;
    const indeterminateIcon = (
      <IconCheckboxIndeterminate className={styles.icon} />
    );
    const emptyIcon = <IconCheckboxEmpty className={styles.icon} />;

    const renderIcon = (isSelected: boolean, isIndeterminate: boolean) => {
      const icon = isSelected
        ? checkedIcon
        : isIndeterminate
          ? indeterminateIcon
          : emptyIcon;

      const skeletonIcon = (
        <span className={styles.skeletonIcon}>
          <SkeletonModeReset>{icon}</SkeletonModeReset>
        </span>
      );

      return isSkeleton ? skeletonIcon : icon;
    };

    return (
      <div
        {...skeletonProps}
        className={clsx(
          wrapperProps.className,
          styles.checkbox,
          isAlphaColor(color) && styles[color],
          className,
        )}
      >
        <FieldErrorCaptureContext>
          <Aria.Checkbox
            {...rest}
            aria-describedby={controlProps["aria-describedby"]}
            inputRef={inputRef}
            className={clsx(styles.input, inputClassName)}
          >
            {({ isSelected, isIndeterminate }) => (
              <PropsContextProvider props={fieldPropsContext}>
                {renderIcon(isSelected, isIndeterminate)}
                <SkeletonRawText>{children}</SkeletonRawText>
              </PropsContextProvider>
            )}
          </Aria.Checkbox>
        </FieldErrorCaptureContext>
        <FieldErrorView />
      </div>
    );
  },
  { passContentColor: true },
);

export default Checkbox;
