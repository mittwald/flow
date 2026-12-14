import type { AlphaColor } from "@/lib/types/props";
import type { PropsWithChildren } from "react";
import * as Aria from "react-aria-components";
import styles from "./SearchField.module.scss";
import clsx from "clsx";
import { type PropsContext, PropsContextProvider } from "@/lib/propsContext";
import type { FlowComponentProps } from "@/lib/componentFactory/flowComponent";
import { flowComponent } from "@/lib/componentFactory/flowComponent";
import { Button } from "@/components/Button";
import { IconClose, IconSearch } from "@/components/Icon/components/icons";
import locales from "./locales/*.locale.json";
import { useLocalizedStringFormatter } from "@/components/TranslationProvider/useLocalizedStringFormatter";
import { useFieldComponent } from "@/lib/hooks/useFieldComponent";
import { useControlledHostValueProps } from "@/lib/remote/useControlledHostValueProps";
import { UiComponentTunnelExit } from "@/components/UiComponentTunnel/UiComponentTunnelExit";

export interface SearchFieldProps
  extends
    PropsWithChildren<Omit<Aria.SearchFieldProps, "children">>,
    FlowComponentProps<HTMLInputElement> {
  /** The color of the label, the description and the control. @default "default" */
  color?: "default" | AlphaColor;
}

/** @flr-generate all */
export const SearchField = flowComponent(
  "SearchField",
  (props) => {
    const { children, className, ref, ...rest } = useControlledHostValueProps(
      props,
      "",
    );

    const {
      FieldErrorView,
      FieldErrorCaptureContext,
      wrapperProps,
      controlProps,
      fieldPropsContext,
      skeletonProps,
    } = useFieldComponent(props, "SearchField");

    const rootClassName = clsx(
      wrapperProps.className,
      styles.searchField,
      className,
    );

    const stringFormatter = useLocalizedStringFormatter(locales, "SearchField");
    const searchText = stringFormatter.format(`search`);

    const propsContext: PropsContext = {
      Kbd: {
        isDisabled: props.isDisabled,
        tunnel: {
          id: "kbd",
          component: "SearchField",
        },
        className: styles.kbd,
      },
      ...fieldPropsContext,
    };

    return (
      <Aria.SearchField
        {...rest}
        {...controlProps}
        {...skeletonProps}
        aria-label={searchText}
        className={rootClassName}
      >
        <PropsContextProvider props={propsContext}>
          <FieldErrorCaptureContext>{children}</FieldErrorCaptureContext>

          <div className={styles.inputContainer}>
            <IconSearch className={styles.searchIcon} />
            <Aria.Input
              placeholder={searchText}
              className={styles.input}
              ref={ref}
            />
            <UiComponentTunnelExit id="kbd" component="SearchField" />
            <Button
              className={styles.clearButton}
              variant="plain"
              color="secondary"
            >
              <IconClose />
            </Button>
          </div>
        </PropsContextProvider>
        <FieldErrorView />
      </Aria.SearchField>
    );
  },
  { inheritContentColor: true },
);

export default SearchField;
