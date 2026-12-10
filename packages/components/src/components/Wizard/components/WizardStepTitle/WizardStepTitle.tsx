import type { HeadingProps } from "@/components/Heading";
import {
  useWizardContext,
  wizardStepContext,
  wizardStepTitlePlacementContext,
} from "@/components/Wizard/lib/context";
import { flowComponent } from "@/lib/componentFactory/flowComponent";
import useSelector from "@/lib/mobx/useSelector";
import {
  dynamic,
  PropsContextProvider,
  type PropsContext,
} from "@/lib/propsContext";
import HeadingView from "@/views/HeadingView";
import clsx from "clsx";
import { useContext, useEffect } from "react";
import styles from "../../Wizard.module.scss";

export type WizardStepTitleProps = Omit<HeadingProps, "id" | "tabIndex">;

/**
 * The title of a wizard step. It names the step, takes the focus when the step
 * appears and is what `WizardStepList` shows. With a step list, the list shows
 * it, and the title itself is only there for screen readers. Place it directly
 * inside `WizardStep` — the wizard reads it there, also for steps it does not
 * render.
 *
 * @flowStatus beta, new
 */
export const WizardStepTitle = flowComponent(
  "WizardStepTitle",
  (props) => {
    const { className, ref, ...rest } = props;
    const step = useContext(wizardStepContext);
    const isPlacedInStep = useContext(wizardStepTitlePlacementContext);
    const controller = useWizardContext()?.controller;
    const isShownInStepList = useSelector(
      () => controller?.hasStepList ?? false,
      [controller],
    );

    useEffect(() => {
      if (!isPlacedInStep) {
        console.warn(
          "WizardStepTitle must be a direct child of WizardStep. Placed anywhere else, it neither names the step nor appears in the WizardStepList.",
        );
      }
    }, [isPlacedInStep]);

    /*
     * Placed directly in a step, the title can sit among a modal's own
     * children, whose props context would make it the modal's header.
     */
    const propsContext: PropsContext = {
      Heading: {
        className: clsx(
          styles.stepTitle,
          isShownInStepList && styles.stepTitleHidden,
          className,
        ),
        level: dynamic((p) => p.level ?? 3),
        children: dynamic((p) => p.children),
      },
    };

    return (
      <PropsContextProvider
        props={propsContext}
        dependencies={[className, isShownInStepList]}
      >
        <HeadingView {...rest} ref={ref} id={step?.titleId} tabIndex={-1} />
      </PropsContextProvider>
    );
  },
  { type: "layout" },
);

export default WizardStepTitle;
