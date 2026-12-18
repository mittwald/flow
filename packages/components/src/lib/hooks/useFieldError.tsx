import React, {
  type FC,
  type PropsWithChildren,
  useMemo,
  useState,
} from "react";
import {
  dynamic,
  type PropsContext,
  PropsContextProvider,
} from "@/lib/propsContext";
import formFieldStyles from "@/components/FormField/FormField.module.scss";
import ClearPropsContext from "@/lib/propsContext/components/ClearPropsContext";
import { useProps } from "@/lib/hooks/useProps";
import { UiComponentTunnelExit } from "@/components/UiComponentTunnel/UiComponentTunnelExit";
import type { FlowComponentName } from "@/components/propTypes";
import { FieldErrorRenderedContext } from "@/lib/hooks/fieldErrorRenderedContext";
import type { AlphaColor } from "@/lib/types/props";

export interface FieldErrorViewProps {
  /** Holds a fallback error back, e.g. while the field validates on its own. */
  withoutFallback?: boolean;
}

export interface UseFieldErrorOptions {
  fieldErrorId: string;
  tunnelId?: string;
  component: FlowComponentName;
  color?: AlphaColor;
}

export const useFieldError = (options: UseFieldErrorOptions) => {
  const fieldErrorProps = useProps("FieldError", {});
  const currentTunnelId = fieldErrorProps.tunnel?.id;
  const tunnelId =
    options.tunnelId ?? currentTunnelId ?? `${options.fieldErrorId}.fieldError`;
  const fallbackTunnelId = `${tunnelId}.fallback`;

  const fieldErrorCapturePropsContext: PropsContext = {
    FieldError: {
      id: options.fieldErrorId,
      tunnel: dynamic((props) => ({
        id: props.isFallback ? fallbackTunnelId : tunnelId,
        component: options.component,
      })),
      className: formFieldStyles.fieldError,
      color: options.color,
    },
  };

  const [renderedFieldErrorId, setRenderedFieldErrorId] = useState<string>();

  const FieldErrorCaptureContext: FC<PropsWithChildren> = useMemo(
    () => (props) => {
      return (
        <PropsContextProvider
          props={fieldErrorCapturePropsContext}
          dependencies={[tunnelId, options.color]}
        >
          {props.children}
        </PropsContextProvider>
      );
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps -- the props context is new each render and only changes with tunnelId
    [tunnelId, options.color],
  );

  // Keep the component identity stable: a new one per render makes React
  // remount the error on every render of the field (each keystroke).
  const FieldErrorView: FC<FieldErrorViewProps> = useMemo(
    () =>
      ({ withoutFallback }) => {
        if (currentTunnelId) {
          return null;
        }

        return (
          <FieldErrorRenderedContext value={setRenderedFieldErrorId}>
            <UiComponentTunnelExit id={tunnelId} component={options.component}>
              {(children) => {
                const childrenArray = React.Children.toArray(children);
                return (
                  <UiComponentTunnelExit
                    id={fallbackTunnelId}
                    component={options.component}
                  >
                    {(fallbackChildren) => {
                      const fallbackChildrenArray =
                        React.Children.toArray(fallbackChildren);
                      return (
                        <ClearPropsContext>
                          {childrenArray[0] ??
                            (withoutFallback ? null : fallbackChildrenArray[0])}
                        </ClearPropsContext>
                      );
                    }}
                  </UiComponentTunnelExit>
                );
              }}
            </UiComponentTunnelExit>
          </FieldErrorRenderedContext>
        );
      },
    [currentTunnelId, fallbackTunnelId, tunnelId, options.component],
  );

  return {
    FieldErrorCaptureContext,
    FieldErrorView,
    /**
     * The id of the error while one is rendered for this field. A nested field
     * (a `Checkbox` inside a `CheckboxButton`) renders its error at the outer
     * one, so only the outer field ever gets an id here.
     */
    renderedFieldErrorId,
  } as const;
};
