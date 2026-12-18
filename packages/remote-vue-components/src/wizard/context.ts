import type { WizardController } from "@/wizard/wizardController";
import { inject, type InjectionKey, type Ref } from "vue";

export interface WizardRenderedStep {
  id: string;
  titleText: string;
  preventReturn: boolean;
}

export interface WizardContext {
  controller: WizardController;
  steps: Readonly<Ref<WizardRenderedStep[]>>;
  /** The step the wizard renders — the requested one, resolved. */
  renderedStep: Readonly<Ref<string | undefined>>;
  /** The step on screen — behind the requested one while it loads. */
  shownStep: Ref<string | undefined>;
}

export const wizardContextKey: InjectionKey<WizardContext> =
  Symbol("flowWizard");

export const injectWizardContext = (): WizardContext | undefined =>
  inject(wizardContextKey, undefined);

export interface WizardStepContext {
  id: string;
  titleId: string;
}

export const wizardStepContextKey: InjectionKey<WizardStepContext> =
  Symbol("flowWizardStep");

export const wizardStepTitlePlacementKey: InjectionKey<boolean> = Symbol(
  "flowWizardStepTitlePlacement",
);
