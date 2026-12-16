import type { PropsWithClassName } from "@/lib/types/props";
import {
  flowComponent,
  type FlowComponentProps,
} from "@/lib/componentFactory/flowComponent";
import clsx from "clsx";
import { useEffect, type PropsWithChildren } from "react";
import { useObjectRef } from "react-aria";
import styles from "../../Wizard.module.scss";

export interface WizardStepContentProps
  extends
    PropsWithChildren,
    PropsWithClassName,
    FlowComponentProps<HTMLDivElement> {
  /** The id of the element that names the step. */
  "aria-labelledby"?: string;
  /**
   * A counter the wizard increments whenever the step has to take the focus —
   * once the step has rendered, not when the container arrives.
   */
  focusRequest?: number;
}

const moveFocusIntoStep = (container: HTMLElement): void => {
  const invalidField = container.querySelector<HTMLElement>(
    '[aria-invalid="true"]',
  );
  const titleId = container.getAttribute("aria-labelledby");
  const title = titleId
    ? container.querySelector<HTMLElement>(`#${CSS.escape(titleId)}`)
    : null;
  const target = invalidField ?? title ?? container;
  const isInDialog = container.closest('[role="dialog"]') !== null;

  target.focus({ preventScroll: !isInDialog });
  if (!isInDialog) {
    container.scrollIntoView({ block: "nearest" });
  }
};

/**
 * The step a wizard shows. Rendered on the host, so it can move the focus
 * there: a remote wizard has no DOM to focus.
 *
 * @flr-generate all
 * @internal
 */
export const WizardStepContent = flowComponent(
  "WizardStepContent",
  (props) => {
    const { children, className, focusRequest = 0, ref, ...rest } = props;
    const containerRef = useObjectRef(ref);

    useEffect(() => {
      if (focusRequest > 0 && containerRef.current) {
        moveFocusIntoStep(containerRef.current);
      }
    }, [focusRequest, containerRef]);

    return (
      <div
        role="group"
        tabIndex={-1}
        {...rest}
        ref={containerRef}
        className={clsx(styles.step, className)}
      >
        {children}
      </div>
    );
  },
  { type: "layout" },
);

export default WizardStepContent;
