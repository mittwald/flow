import { useFormValidation } from "@react-aria/form";
import { useFormValidationState } from "@react-stately/form";
import { type PropsWithChildren, useCallback, useId, useState } from "react";
import type * as Aria from "react-aria-components";
import { FieldErrorContext } from "react-aria-components";
import type { FileInputOnChangeHandler } from "@/components/FileField/components/FileInput";
import { FileInput } from "@/components/FileField/components/FileInput";
import type { FlowComponentProps } from "@/lib/componentFactory/flowComponent";
import { flowComponent } from "@/lib/componentFactory/flowComponent";
import { type PropsContext, PropsContextProvider } from "@/lib/propsContext";
import { useObjectRef } from "@react-aria/utils";
import { joinIds, useFieldComponent } from "@/lib/hooks/useFieldComponent";
import styles from "./FileField.module.scss";
import clsx from "clsx";

export interface FileFieldProps
  extends
    PropsWithChildren,
    FlowComponentProps<HTMLInputElement>,
    Pick<Aria.InputProps, "accept" | "multiple" | "name" | "aria-describedby">,
    Pick<
      Aria.TextFieldProps,
      "isRequired" | "isInvalid" | "validationBehavior" | "isDisabled"
    > {
  /** Handler that is called when the file input changes. */
  onChange?: FileInputOnChangeHandler;
  /** Whether the component is read only. */
  isReadOnly?: boolean;
}

/** @flr-generate all */
export const FileField = flowComponent(
  "FileField",
  (props) => {
    const {
      children,
      ref,
      isRequired,
      isInvalid,
      isDisabled,
      validationBehavior,
      onChange,
      isReadOnly,
      ...restInputProps
    } = props;

    const {
      FieldErrorView,
      FieldErrorCaptureContext,
      wrapperProps,
      controlProps,
      fieldPropsContext,
      skeletonProps,
    } = useFieldComponent(props, "FileField");

    const inputRef = useObjectRef(ref);

    const labelId = useId();
    const descriptionId = useId();
    const [hasLabel, setHasLabel] = useState(false);
    const [hasDescription, setHasDescription] = useState(false);
    const labelRef = useCallback((element: Element | null) => {
      setHasLabel(!!element);
    }, []);
    const descriptionRef = useCallback((element: Element | null) => {
      setHasDescription(!!element);
    }, []);

    const propsContext: PropsContext = {
      ...fieldPropsContext,
      Label: { ...fieldPropsContext.Label, id: labelId, ref: labelRef },
      FieldDescription: {
        ...fieldPropsContext.FieldDescription,
        id: descriptionId,
        ref: descriptionRef,
      },
    };

    const formValidationState = useFormValidationState({
      value: undefined,
      validationBehavior,
      isInvalid,
    });

    useFormValidation({ validationBehavior }, formValidationState, inputRef);

    const inputProps = {
      ...restInputProps,
      "aria-describedby": joinIds(
        hasDescription && descriptionId,
        controlProps["aria-describedby"],
      ),
      "aria-labelledby": hasLabel ? labelId : undefined,
      "aria-invalid": formValidationState.displayValidation.isInvalid,
      value: undefined,
    };

    const handleChange: FileInputOnChangeHandler = (fileList) => {
      if (fileList && onChange) {
        onChange(fileList);
      }
    };

    return (
      <div
        {...skeletonProps}
        className={clsx(wrapperProps.className, styles.fileField)}
      >
        <FieldErrorContext.Provider
          value={formValidationState.displayValidation}
        >
          <FieldErrorCaptureContext>
            <PropsContextProvider props={propsContext}>
              <div
                data-readonly={isReadOnly}
                data-required={!!isRequired || undefined}
                data-invalid={
                  formValidationState.displayValidation.isInvalid || undefined
                }
              >
                <FileInput
                  ref={inputRef}
                  isReadOnly={isReadOnly}
                  onChange={isReadOnly ? undefined : handleChange}
                  isDisabled={isDisabled}
                  {...inputProps}
                >
                  {children}
                </FileInput>
              </div>
            </PropsContextProvider>
          </FieldErrorCaptureContext>
          <FieldErrorView />
        </FieldErrorContext.Provider>
      </div>
    );
  },
  { inheritContentColor: true },
);
export default FileField;
