import {
  WizardState,
  type WizardStateOptions,
  type WizardStepChangeHandler,
} from "@mittwald/flow-components-base";
import useSelector from "@/lib/mobx/useSelector";
import { useStatic } from "@/lib/hooks/useStatic";
import { useEffect, useRef } from "react";

export type {
  WizardStepChangeHandler,
  WizardStepId,
} from "@mittwald/flow-components-base";

export type WizardControllerOptions = WizardStateOptions;

/**
 * The state is `WizardState` from `@mittwald/flow-components-base`, shared with
 * every remote binding; this adds the hooks.
 */
export class WizardController extends WizardState {
  public static useNew(
    options: WizardControllerOptions = {},
  ): WizardController {
    const { onStepChange, ...rest } = options;
    const controller = useStatic(() => new WizardController(rest));
    controller.useOnStepChange(onStepChange);
    return controller;
  }

  /** Registers a handler for as long as the calling component is mounted. */
  public useOnStepChange(handler: WizardStepChangeHandler | undefined): void {
    const latestHandler = useRef(handler);
    latestHandler.current = handler;
    const hasHandler = handler !== undefined;
    const { addOnStepChange } = this;

    useEffect(() => {
      if (!hasHandler) {
        return;
      }
      return addOnStepChange((...args) => latestHandler.current?.(...args));
    }, [addOnStepChange, hasHandler]);
  }

  /** The step the user sees — while the next step loads, the one before it. */
  public useCurrentStep() {
    return useSelector(() => this.shownStep);
  }

  public useCanGoBack() {
    return useSelector(() => this.canGoBack);
  }
}
