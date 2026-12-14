import type { AlphaColor } from "@/lib/types/props";
import * as Aria from "react-aria-components";
import styles from "./TextArea.module.scss";
import type { FlowComponentProps } from "@/lib/componentFactory/flowComponent";
import { flowComponent } from "@/lib/componentFactory/flowComponent";
import { useObjectRef } from "@react-aria/utils";
import { useFieldComponent } from "@/lib/hooks/useFieldComponent";
import { PropsContextProvider } from "@/lib/propsContext";
import clsx from "clsx";
import {
  type PropsWithChildren,
  useEffect,
  useLayoutEffect,
  useState,
} from "react";
import { useControlledHostValueProps } from "@/lib/remote/useControlledHostValueProps";
import { useLocalizedStringFormatter } from "@/components/TranslationProvider/useLocalizedStringFormatter";
import locales from "./locales/*.locale.json";
import { FieldDescription } from "@/components/FieldDescription";
import { useWarnDeprecation } from "@/components/DeprecationWarningProvider";

export interface TextAreaProps
  extends
    PropsWithChildren<Omit<Aria.TextFieldProps, "children">>,
    Pick<Aria.TextAreaProps, "placeholder" | "rows" | "aria-hidden">,
    FlowComponentProps<HTMLTextAreaElement> {
  /** The color of the label, the description and the control. @default "default" */
  color?: "default" | AlphaColor;
  /** Whether a character count should be displayed inside the field description. */
  showCharacterCount?: boolean;
  /**
   * Whether the text area should grow if its content gets longer than its
   * initial height.
   */
  autoResizeMaxRows?: number;
  /** Allows the user to manually resize the textArea horizontally. */
  allowResize?: boolean | "horizontal" | "vertical";
  /** @deprecated Use `allowResize` instead. */
  allowHorizontalResize?: boolean;
  /** @deprecated Use `allowResize` instead. */
  allowVerticalResize?: boolean;
}

/** @flr-generate all */
export const TextArea = flowComponent(
  "TextArea",
  (props) => {
    const warnDeprecation = useWarnDeprecation();
    const {
      children,
      placeholder,
      rows = 5,
      autoResizeMaxRows = rows,
      ref,
      allowVerticalResize,
      allowHorizontalResize,
      showCharacterCount,
      className,
      onChange,
      isReadOnly,
      value,
      ...rest
    } = useControlledHostValueProps(props, "");

    if (allowHorizontalResize !== undefined) {
      warnDeprecation(
        "The 'allowHorizontalResize' prop is deprecated and will be removed in a future release. Use 'allowResize' instead.",
      );
    }
    if (allowVerticalResize !== undefined) {
      warnDeprecation(
        "The 'allowVerticalResize' prop is deprecated and will be removed in a future release. Use 'allowResize' instead.",
      );
    }

    const {
      FieldErrorView,
      FieldErrorCaptureContext,
      fieldPropsContext,
      wrapperProps,
      controlProps,
      skeletonProps,
    } = useFieldComponent(props, "TextArea");

    let { allowResize } = props;
    if (allowVerticalResize) {
      allowResize = "vertical";
    } else if (allowHorizontalResize) {
      allowResize = "horizontal";
    }

    const rootClassName = clsx(wrapperProps.className, className);

    const inputClassName = clsx(
      styles.input,
      typeof allowResize === "boolean" && allowResize ? styles.resize : null,
      allowResize === "horizontal"
        ? styles.horizontalResize
        : allowResize === "vertical"
          ? styles.verticalResize
          : null,
    );

    const handleChange = (v: string) => {
      if (isReadOnly) {
        return;
      }

      if (onChange) {
        onChange(v);
      }
    };

    const translation = useLocalizedStringFormatter(locales, "TextArea");

    // Derived, so that a value the field never saw typed is counted as well.
    const charactersCountDescription = translation.format("characters", {
      count: value.length,
      maxCount: props.maxLength ?? 0,
    });

    const localRef = useObjectRef(ref);

    const [resized, setResized] = useState(false);

    const autoResizable = rows !== autoResizeMaxRows;

    const verticallyResizable =
      allowResize && (!autoResizable || (autoResizable && resized));

    useEffect(() => {
      const textarea = localRef.current;
      if (!textarea) return;

      const startHeight = textarea.offsetHeight;
      let tracking = false;

      const handleMouseDown = () => {
        tracking = true;
      };

      const handleMouseMove = () => {
        if (!tracking || resized) return;

        const currentHeight = textarea.offsetHeight;

        if (currentHeight !== startHeight) {
          setResized(true);
          tracking = false;
        }
      };

      const handleMouseUp = () => {
        tracking = false;
      };

      window.addEventListener("mousedown", handleMouseDown);
      window.addEventListener("mousemove", handleMouseMove);
      window.addEventListener("mouseup", handleMouseUp);

      return () => {
        window.removeEventListener("mousedown", handleMouseDown);
        window.removeEventListener("mousemove", handleMouseMove);
        window.removeEventListener("mouseup", handleMouseUp);
      };
      // eslint-disable-next-line react-hooks/exhaustive-deps -- the ref object follows the forwarded ref, which callers may pass inline
    }, [resized]);

    /*
     * The height depends on the rendered content, so it cannot be a style. It is
     * synced to the value instead of to the `change` event, because a value the
     * field never saw typed — an initial value, or a draft loaded into a
     * controlled field — has to resize it just the same.
     */
    useLayoutEffect(() => {
      const textArea = localRef.current;
      if (!textArea || !autoResizable || verticallyResizable) {
        return;
      }
      // https://stackoverflow.com/a/60795884
      textArea.style.height = "0px";
      // + 2 to add border height
      textArea.style.height = `${textArea.scrollHeight + 2}px`;
      // eslint-disable-next-line react-hooks/exhaustive-deps -- the ref object follows the forwarded ref, which callers may pass inline
    }, [value, autoResizable, verticallyResizable]);

    return (
      <Aria.TextField
        {...rest}
        {...controlProps}
        {...skeletonProps}
        value={value}
        className={rootClassName}
        onChange={handleChange}
      >
        <PropsContextProvider props={fieldPropsContext}>
          <FieldErrorCaptureContext>{children}</FieldErrorCaptureContext>
          <Aria.TextArea
            rows={rows}
            {...(isReadOnly ? { "data-readonly": true } : {})}
            aria-readonly={isReadOnly}
            aria-hidden={props["aria-hidden"]}
            placeholder={placeholder}
            className={inputClassName}
            ref={localRef}
            style={{
              "--text-area--rows": rows,
              "--text-area--max-rows": verticallyResizable
                ? undefined
                : autoResizeMaxRows,
            }}
          />
          {showCharacterCount && (
            <FieldDescription>{charactersCountDescription}</FieldDescription>
          )}
          <FieldErrorView />
        </PropsContextProvider>
      </Aria.TextField>
    );
  },
  { inheritContentColor: true },
);

export default TextArea;
