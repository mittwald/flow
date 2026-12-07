import type { FC, PropsWithChildren, Ref } from "react";
import { type ChangeEvent, useRef } from "react";
import * as Aria from "react-aria-components";
import { useObjectRef } from "@react-aria/utils";
import type { PropsContext } from "@/lib/propsContext";
import { PropsContextProvider } from "@/lib/propsContext";
import styles from "./FileInput.module.scss";
import { useVisuallyHidden } from "react-aria";

export type FileInputOnChangeHandler = (files: FileList | null) => void;

/** @internal */
export interface FileInputProps extends PropsWithChildren {
  onChange?: FileInputOnChangeHandler;
  isDisabled?: boolean;
  ref?: Ref<HTMLInputElement>;
  isReadOnly?: boolean;
  "aria-describedby"?: string;
}

/** @internal */
export const FileInput: FC<FileInputProps> = (props) => {
  const {
    children,
    isDisabled,
    onChange,
    isReadOnly,
    ref,
    "aria-describedby": ariaDescribedBy,
    ...restInputProps
  } = props;
  const inputRef = useObjectRef(ref);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const { visuallyHiddenProps } = useVisuallyHidden();

  const handlePress = () => {
    if (inputRef.current?.value) {
      inputRef.current.value = "";
      onChange?.(null);
    }
    inputRef.current?.click();
  };

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    onChange?.(event.target.files);
  };

  const propsContext: PropsContext = {
    Button: {
      ref: triggerRef,
      onPress: handlePress,
      className: styles.trigger,
      isDisabled,
      isReadOnly,
      "aria-describedby": ariaDescribedBy,
    },
    FieldDescription: { className: styles.fieldDescription },
  };

  return (
    <PropsContextProvider props={propsContext}>
      {children}
      <Aria.Input
        {...restInputProps}
        {...visuallyHiddenProps}
        type="file"
        tabIndex={-1}
        aria-hidden
        disabled={isDisabled}
        ref={inputRef}
        onChange={handleChange}
        onFocus={() => triggerRef.current?.focus()}
        onClick={(event) => event.stopPropagation()}
      />
    </PropsContextProvider>
  );
};
