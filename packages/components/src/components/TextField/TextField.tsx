import {
  flowComponent,
  type FlowComponentProps,
} from "@/lib/componentFactory/flowComponent";
import * as Aria from "react-aria-components";
import { type PropsWithChildren, useState } from "react";
import { useControlledHostValueProps } from "@/lib/remote/useControlledHostValueProps";
import { type PropsContext, PropsContextProvider } from "@/lib/propsContext";
import { useFieldComponent } from "@/lib/hooks/useFieldComponent";
import styles from "./TextField.module.scss";
import { FieldDescription } from "@/components/FieldDescription";
import locales from "./locales/*.locale.json";
import { Button } from "@/components/Button";
import { IconHide, IconShow } from "@/components/Icon/components/icons";
import clsx from "clsx";
import { useLocalizedStringFormatter } from "@/components/TranslationProvider";
import { UiComponentTunnelExit } from "@/components/UiComponentTunnel/UiComponentTunnelExit";
import type { AlphaColor } from "@/lib/types/props";

export interface TextFieldProps
  extends
    PropsWithChildren<Omit<Aria.TextFieldProps, "children">>,
    Pick<Aria.InputProps, "placeholder">,
    FlowComponentProps<HTMLInputElement> {
  /** Whether a character count should be displayed inside the field description. */
  showCharacterCount?: boolean;
  /**
   * The color of the surface the field sits on. Colors the label and the
   * description; the field keeps its own surface.
   *
   * @default "default"
   */
  color?: "default" | AlphaColor;
}

/** @flr-generate all */
export const TextField = flowComponent("TextField", (props) => {
  const {
    className,
    showCharacterCount,
    form,
    placeholder,
    ref,
    type: typeFromProps,
    children,
    onChange,
    color: ignoredColor,
    ...rest
  } = useControlledHostValueProps(props, "");

  const [charactersCount, setCharactersCount] = useState(
    props.defaultValue?.length ?? props.value?.length ?? 0,
  );

  const [type, setType] = useState(typeFromProps);

  const {
    FieldErrorView,
    FieldErrorCaptureContext,
    fieldPropsContext,
    wrapperProps,
    controlProps,
    skeletonProps,
  } = useFieldComponent(props, "TextField");

  const rootClassName = clsx(wrapperProps.className, className);

  const propsContext: PropsContext = {
    Button: {
      className: styles.button,
      variant: "plain",
      color: "secondary",
      tunnel: {
        id: "button",
        component: "TextField",
      },
    },
    CopyButton: {
      className: styles.button,
      tunnel: {
        id: "button",
        component: "TextField",
      },
    },
    ...fieldPropsContext,
  };

  const handleChange = (v: string) => {
    if (showCharacterCount) {
      setCharactersCount(v.length);
    }
    if (onChange) {
      onChange(v);
    }
  };

  const translation = useLocalizedStringFormatter(locales, "TextField");

  const charactersCountDescription = translation.format("characters", {
    count: charactersCount,
    maxCount: props.maxLength ?? 0,
  });

  const isPasswordHidden = type === "password";

  const togglePasswordVisibility = () =>
    setType(isPasswordHidden ? "text" : "password");

  const passwordVisibilityButton = (
    <Button
      color="secondary"
      variant="plain"
      className={styles.button}
      onPress={togglePasswordVisibility}
      aria-label={translation.format(
        isPasswordHidden ? "password.show" : "password.hide",
      )}
    >
      {isPasswordHidden ? <IconShow /> : <IconHide />}
    </Button>
  );

  return (
    <Aria.TextField
      {...rest}
      {...controlProps}
      {...skeletonProps}
      className={rootClassName}
      onChange={handleChange}
      type={type}
    >
      <PropsContextProvider props={propsContext}>
        <FieldErrorCaptureContext>
          {children}
          <div className={styles.inputContainer}>
            <Aria.Input
              form={form}
              placeholder={placeholder}
              className={styles.input}
              ref={ref}
            />
            <UiComponentTunnelExit id="button" component="TextField" />
            {typeFromProps === "password" && passwordVisibilityButton}
          </div>
          {showCharacterCount && (
            <FieldDescription>{charactersCountDescription}</FieldDescription>
          )}
        </FieldErrorCaptureContext>
        <FieldErrorView />
      </PropsContextProvider>
    </Aria.TextField>
  );
});

export default TextField;
