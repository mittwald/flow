import {
  WizardStep,
  type WizardStepProps,
} from "@/components/Wizard/components/WizardStep/WizardStep";
import { WizardStepTitle } from "@/components/Wizard/components/WizardStepTitle/WizardStepTitle";
import {
  flattenChildren,
  getTextContent,
  isElementOfType,
} from "@/components/Wizard/lib/children";
import {
  wizardContext,
  type WizardContext,
  type WizardRenderedStep,
} from "@/components/Wizard/lib/context";
import {
  WizardController,
  type WizardStepChangeHandler,
} from "@/components/Wizard/lib/WizardController";
import {
  flowComponent,
  type FlowComponentProps,
} from "@/lib/componentFactory/flowComponent";
import type { WizardStepDescriptor } from "@mittwald/flow-components-base";
import { autorun } from "mobx";
import {
  startTransition,
  useEffect,
  useLayoutEffect,
  useState,
  type PropsWithChildren,
  type ReactElement,
  type ReactNode,
} from "react";

export interface WizardProps extends PropsWithChildren, FlowComponentProps {
  /**
   * A controller from `useWizardController`, to move between steps or read the
   * current step from outside the wizard.
   */
  controller?: WizardController;
  /**
   * The step shown first, and again when the wizard mounts anew. Omitted, the
   * first step. Ignored when a `controller` is passed — set it there.
   */
  defaultStep?: string;
  /** Called with the new and the previous step whenever the step changes. */
  onStepChange?: WizardStepChangeHandler;
  /**
   * Lets the user select any step in the `WizardStepList`, also one not reached
   * yet. Steps locked by `preventReturn` stay locked.
   *
   * @default false
   */
  allowsSelectingIncompleteSteps?: boolean;
}

const parseStep = (step: ReactElement<WizardStepProps>): WizardRenderedStep => {
  const { id, preventReturn, children } = step.props;
  const titleElement = flattenChildren(children).find((child) =>
    isElementOfType<PropsWithChildren>(child, WizardStepTitle),
  );
  const title: ReactNode = titleElement?.props.children;

  return { id, title, titleText: getTextContent(title), preventReturn };
};

/**
 * Follows the requested step in a transition, so React keeps the previous step
 * on screen while the next one suspends.
 */
const useTransitionedRequestedStep = (
  controller: WizardController,
): string | undefined => {
  const [step, setStep] = useState(controller.requestedStep);

  useEffect(
    () =>
      autorun(() => {
        const requested = controller.requestedStep;
        startTransition(() => setStep(requested));
      }),
    [controller],
  );

  return step;
};

/**
 * Guides the user through a task in a few steps, one at a time. Only the
 * current step is mounted; `<Action wizard="next">` and `<Action
 * wizard="previous">` move between them.
 *
 * @flowStatus beta, new
 */
export const Wizard = flowComponent(
  "Wizard",
  (props) => {
    const {
      children,
      controller: controllerFromProps,
      defaultStep,
      onStepChange,
      allowsSelectingIncompleteSteps = false,
    } = props;

    const ownController = WizardController.useNew({ defaultStep });
    const controller = controllerFromProps ?? ownController;
    controller.useOnStepChange(onStepChange);

    useEffect(() => controller.mount(), [controller]);

    const flatChildren = flattenChildren(children);
    const steps = flatChildren
      .filter((child) => isElementOfType<WizardStepProps>(child, WizardStep))
      .map(parseStep);

    useLayoutEffect(() => {
      controller.setAllowsSelectingIncompleteSteps(
        allowsSelectingIncompleteSteps,
      );
      controller.setSteps(
        steps.map(({ id, titleText, preventReturn }): WizardStepDescriptor => ({
          id,
          title: titleText,
          preventReturn,
        })),
      );
    });

    const transitionedStep = useTransitionedRequestedStep(controller);
    const renderedStep = controller.resolveStep(steps, transitionedStep);

    const context: WizardContext = {
      controller,
      renderedStep,
      steps,
    };

    const renderedChildren = flatChildren.map((child) =>
      isElementOfType<WizardStepProps>(child, WizardStep)
        ? child.props.id === renderedStep && (
            <WizardStep {...child.props} key={child.props.id} />
          )
        : child,
    );

    return (
      <wizardContext.Provider value={context}>
        {renderedChildren}
      </wizardContext.Provider>
    );
  },
  { type: "provider" },
);

export default Wizard;
