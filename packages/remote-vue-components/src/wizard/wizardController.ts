import {
  WizardState,
  type WizardStateOptions,
  type WizardStepChangeHandler,
  type WizardStepId,
} from "@mittwald/flow-components-base";
import { watchMobxValue } from "@/lib/mobxSelector";
import {
  inject,
  markRaw,
  onScopeDispose,
  provide,
  type InjectionKey,
  type Raw,
  type Ref,
} from "vue";

export type {
  WizardStepChangeHandler,
  WizardStepId,
} from "@mittwald/flow-components-base";

export type CreateWizardControllerOptions = WizardStateOptions;

/**
 * The Vue counterpart of Flow's `WizardController`: the state is `WizardState`
 * from `@mittwald/flow-components-base`, the one React's controller runs on;
 * this adds refs.
 */
export interface WizardController extends Raw<Record<never, never>> {
  /** The shared state, for a `Wizard` and the actions inside it. */
  state: WizardState;
  /** The step the user sees — while the next step loads, the one before it. */
  currentStep: Readonly<Ref<WizardStepId | undefined>>;
  canGoBack: Readonly<Ref<boolean>>;
  next: () => Promise<void>;
  previous: () => Promise<void>;
  goTo: (step: WizardStepId) => Promise<void>;
  reset: () => void;
  /** Registers a handler; it is removed with the calling component. */
  onStepChange: (handler: WizardStepChangeHandler) => void;
}

/** Must be called in a component's `setup()`, like `watchMobxValue`. */
export const createWizardController = (
  options: CreateWizardControllerOptions = {},
): WizardController => {
  const state = new WizardState(options);

  return markRaw({
    state,
    currentStep: watchMobxValue(() => state.shownStep),
    canGoBack: watchMobxValue(() => state.canGoBack),
    next: state.next,
    previous: state.previous,
    goTo: state.goTo,
    reset: state.reset,
    onStepChange: (handler: WizardStepChangeHandler) => {
      onScopeDispose(state.addOnStepChange(handler));
    },
  });
};

const wizardControllerKey: InjectionKey<WizardController> = Symbol(
  "flowWizardController",
);

export const provideWizardController = (controller: WizardController): void =>
  provide(wizardControllerKey, controller);

export const injectWizardController = (): WizardController | undefined =>
  inject(wizardControllerKey, undefined);

export interface UseWizardControllerOptions extends CreateWizardControllerOptions {
  /** @default true */
  reuseControllerFromContext?: boolean;
}

/**
 * Inside a `Wizard`, its controller; outside, a new one to pass to a `Wizard` —
 * Flow's `useWizardController`.
 */
export const useWizardController = (
  options: UseWizardControllerOptions = {},
): WizardController => {
  const { reuseControllerFromContext = true, onStepChange, ...rest } = options;
  const fromContext = reuseControllerFromContext
    ? injectWizardController()
    : undefined;
  const controller = fromContext ?? createWizardController(rest);

  if (onStepChange) {
    controller.onStepChange(onStepChange);
  }

  return controller;
};
