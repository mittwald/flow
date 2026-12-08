import type { AlphaColor } from "@/lib/types/props";
import { type PropsWithChildren } from "react";
import type { Key } from "react-aria-components";
import * as Aria from "react-aria-components";
import { Button } from "@/components/Button";
import { IconChevronDown } from "@/components/Icon/components/icons";
import { Options } from "@/components/Options";
import type { PropsContext } from "@/lib/propsContext";
import { PropsContextProvider } from "@/lib/propsContext";
import clsx from "clsx";
import styles from "./ComboBox.module.scss";
import locales from "./locales/*.locale.json";
import { useLocalizedStringFormatter } from "@/components/TranslationProvider/useLocalizedStringFormatter";
import type { FlowComponentProps } from "@/lib/componentFactory/flowComponent";
import { flowComponent } from "@/lib/componentFactory/flowComponent";
import { getOptionsTunnelProps } from "@/components/Option/optionsTunnel";
import { useOverlayController } from "@/lib/controller";
import type { OptionsProps } from "@/components/Options/Options";
import { useFieldComponent } from "@/lib/hooks/useFieldComponent";
import { UiComponentTunnelExit } from "@/components/UiComponentTunnel/UiComponentTunnelExit";

export interface ComboBoxProps
  extends
    Omit<Aria.ComboBoxProps<never>, "children" | "onChange">,
    Pick<Aria.InputProps, "placeholder">,
    Pick<OptionsProps, "renderEmptyState">,
    PropsWithChildren,
    FlowComponentProps<HTMLInputElement> {
  /** The color of the label, the description and the control. @default "default" */
  color?: "default" | AlphaColor;
  /** Called with the key of the selected option whenever the selection changes. */
  onChange?: (value: string) => void;
}

/** @flr-generate all */
export const ComboBox = flowComponent(
  "ComboBox",
  (props) => {
    const {
      children,
      className,
      menuTrigger = "focus",
      onChange,
      onOpenChange,
      onSelectionChange,
      placeholder,
      ref,
      renderEmptyState,
      ...rest
    } = props;

    const {
      FieldErrorView,
      FieldErrorCaptureContext,
      wrapperProps,
      controlProps,
      fieldPropsContext,
      skeletonProps,
    } = useFieldComponent(props, "ComboBox");

    const stringFormatter = useLocalizedStringFormatter(locales, "ComboBox");

    const rootClassName = clsx(
      wrapperProps.className,
      styles.comboBox,
      className,
    );

    const propsContext: PropsContext = {
      Option: {
        tunnel: getOptionsTunnelProps("ComboBox"),
      },
      ...fieldPropsContext,
    };

    const handleSelectionChange = (key: Key | null) => {
      if (key === null) {
        return;
      }
      onChange?.(String(key));
      onSelectionChange?.(key);
    };

    const controller = useOverlayController("ComboBox", {
      reuseControllerFromContext: false,
    });

    return (
      <Aria.ComboBox
        menuTrigger={menuTrigger}
        className={rootClassName}
        {...rest}
        {...controlProps}
        {...skeletonProps}
        onSelectionChange={handleSelectionChange}
        onOpenChange={(isOpen, menuTrigger) => {
          controller.setOpen(isOpen);
          onOpenChange?.(isOpen, menuTrigger);
        }}
      >
        <PropsContextProvider props={propsContext}>
          <FieldErrorCaptureContext>
            <div className={styles.input}>
              <Aria.Input placeholder={placeholder} ref={ref} />
              <Button
                className={styles.toggle}
                aria-label={stringFormatter.format("showOptions")}
                variant="plain"
                color="secondary"
              >
                <IconChevronDown />
              </Button>
            </div>

            {children}

            <Options
              controller={controller}
              onOpenChange={() => {
                // cut-off to avoid double controller state changes
              }}
              renderEmptyState={renderEmptyState}
            >
              <UiComponentTunnelExit id="options" component="ComboBox" />
            </Options>
          </FieldErrorCaptureContext>
          <FieldErrorView />
        </PropsContextProvider>
      </Aria.ComboBox>
    );
  },
  { inheritContentColor: true },
);

export default ComboBox;
