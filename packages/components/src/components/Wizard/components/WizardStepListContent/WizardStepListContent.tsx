import type { PropsWithClassName } from "@/lib/types/props";
import {
  flowComponent,
  type FlowComponentProps,
} from "@/lib/componentFactory/flowComponent";
import {
  Wizard as AriaWizard,
  WizardStep as AriaWizardStep,
  WizardStepList as AriaWizardStepList,
} from "react-aria-components/Wizard";
import { IconCheck } from "@/components/Icon/components/icons";
import clsx from "clsx";
import styles from "../../Wizard.module.scss";

export interface WizardStepListContentStep {
  id: string;
  title: string;
}

export interface WizardStepListContentProps
  extends PropsWithClassName, FlowComponentProps<HTMLDivElement> {
  /** The steps, in order. */
  steps?: WizardStepListContentStep[];
  /** The step on screen. */
  currentStep?: string;
  /** The steps shown as completed. */
  completedSteps?: string[];
  /** The steps a user can move back to. */
  selectableSteps?: string[];
  /** Called with the id of the step the user selected. */
  onStepSelect?: (step: string) => void;
  /** An accessible name for the step list. */
  "aria-label"?: string;
  children?: never;
}

/**
 * The step list of a wizard, rendered on the host from plain data.
 *
 * @flr-generate all
 * @internal
 */
export const WizardStepListContent = flowComponent(
  "WizardStepListContent",
  (props) => {
    const {
      steps = [],
      currentStep,
      completedSteps = [],
      selectableSteps = [],
      onStepSelect,
      className,
      ref,
      "aria-label": ariaLabel,
    } = props;

    const disabledSteps = steps
      .map((step) => step.id)
      .filter((id) => id !== currentStep && !selectableSteps.includes(id));

    return (
      <AriaWizard
        ref={ref}
        className={clsx(styles.stepNavigation, className)}
        selectedKey={currentStep ?? null}
        completedKeys={completedSteps}
        disabledKeys={disabledSteps}
        allowsSelectingIncompleteSteps
        onSelectionChange={(key) => onStepSelect?.(String(key))}
      >
        <AriaWizardStepList aria-label={ariaLabel} className={styles.stepList}>
          {steps.map((step) => (
            <AriaWizardStep
              key={step.id}
              id={step.id}
              className={styles.stepListItem}
            >
              {({ stepNumber, isCompleted, isCurrent }) => (
                <>
                  <span className={styles.stepNumber} aria-hidden>
                    {isCompleted && !isCurrent ? (
                      <IconCheck size="s" />
                    ) : (
                      stepNumber
                    )}
                  </span>
                  <span className={styles.stepListItemTitle}>{step.title}</span>
                </>
              )}
            </AriaWizardStep>
          ))}
        </AriaWizardStepList>
      </AriaWizard>
    );
  },
);

export default WizardStepListContent;
