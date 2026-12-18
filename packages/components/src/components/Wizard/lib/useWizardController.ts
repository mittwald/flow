import { useWizardContext } from "@/components/Wizard/lib/context";
import {
  WizardController,
  type WizardControllerOptions,
} from "@/components/Wizard/lib/WizardController";

export interface UseWizardControllerOptions extends WizardControllerOptions {
  /** @default true */
  reuseControllerFromContext?: boolean;
}

/**
 * Inside a `Wizard`, its controller; outside, a new one to pass to a `Wizard` —
 * and to read the current step from, e.g. for the surrounding modal's size.
 */
export const useWizardController = (
  options: UseWizardControllerOptions = {},
): WizardController => {
  const { reuseControllerFromContext = true, onStepChange, ...rest } = options;
  const newController = WizardController.useNew(rest);
  const controllerFromContext = useWizardContext()?.controller;

  const controller =
    reuseControllerFromContext && controllerFromContext
      ? controllerFromContext
      : newController;

  controller.useOnStepChange(onStepChange);

  return controller;
};
