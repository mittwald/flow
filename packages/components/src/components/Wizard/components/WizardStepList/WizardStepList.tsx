import type { PropsWithClassName } from "@/lib/types/props";
import { useWizardContext } from "@/components/Wizard/lib/context";
import {
  flowComponent,
  type FlowComponentProps,
} from "@/lib/componentFactory/flowComponent";
import useSelector from "@/lib/mobx/useSelector";
import WizardStepListContentView from "@/views/WizardStepListContentView";
import invariant from "invariant";
import { useLayoutEffect } from "react";

export interface WizardStepListProps
  extends PropsWithClassName, FlowComponentProps<HTMLDivElement> {
  /** An accessible name for the step list. */
  "aria-label"?: string;
  children?: never;
}

/**
 * Shows the steps of the surrounding `Wizard` and where the user is. Steps the
 * user has completed can be selected to return to them; moving forward is only
 * possible with the wizard's own actions.
 *
 * @flowStatus beta, new
 */
export const WizardStepList = flowComponent("WizardStepList", (props) => {
  const { className, ref, "aria-label": ariaLabel } = props;
  const wizard = useWizardContext();
  invariant(wizard, "WizardStepList must be used inside a Wizard");
  const { controller, steps, renderedStep } = wizard;

  useLayoutEffect(() => controller.mountStepList(), [controller]);

  const completedSteps = useSelector(
    () => Array.from(controller.completedSteps),
    [controller],
  );
  const selectableSteps = useSelector(
    () => controller.selectableSteps,
    [controller],
  );

  return (
    <WizardStepListContentView
      ref={ref}
      className={className}
      aria-label={ariaLabel}
      steps={steps.map((step) => ({ id: step.id, title: step.titleText }))}
      currentStep={renderedStep}
      completedSteps={completedSteps}
      selectableSteps={selectableSteps}
      onStepSelect={(step) => void controller.goTo(step)}
    />
  );
});

export default WizardStepList;
