import { type PropsWithChildren, useId } from "react";
import styles from "./LabeledValue.module.scss";
import clsx from "clsx";
import type { PropsContext } from "@/lib/propsContext";
import { PropsContextProvider } from "@/lib/propsContext";
import {
  type AlphaColor,
  isAlphaColor,
  type PropsWithClassName,
} from "@/lib/types/props";
import type { FlowComponentProps } from "@/lib/componentFactory/flowComponent";
import { flowComponent } from "@/lib/componentFactory/flowComponent";

export interface LabeledValueProps
  extends PropsWithChildren, PropsWithClassName, FlowComponentProps {
  /** The color of the label and the value. @default "default" */
  color?: "default" | AlphaColor;
}

/** @flr-generate all */
export const LabeledValue = flowComponent(
  "LabeledValue",
  (props) => {
    const { children, className, color = "default", ref } = props;

    const contentColor = isAlphaColor(color) ? color : undefined;
    const rootClassName = clsx(
      styles.labeledValue,
      contentColor && styles[contentColor],
      className,
    );

    const labelId = useId();

    const propsContext: PropsContext = {
      Label: {
        className: styles.label,
        elementType: "span",
        id: labelId,
      },
      CopyButton: {
        className: styles.button,
        variant: "plain",
        size: "s",
      },
      Button: {
        className: styles.button,
        size: "s",
      },
      Link: {
        color: contentColor,
        inline: true,
      },
      Text: {
        color: contentColor,
      },
    };

    return (
      <div
        ref={ref}
        className={rootClassName}
        role="group"
        aria-labelledby={labelId}
      >
        <PropsContextProvider props={propsContext}>
          {children}
        </PropsContextProvider>
      </div>
    );
  },
  { type: "layout", passContentColor: true },
);

export default LabeledValue;
