import { createContext, useContext, type ReactNode } from "react";
import type { WizardController } from "@/components/Wizard/lib/WizardController";
import type { WizardStepId } from "@mittwald/flow-components-base";

export interface WizardRenderedStep {
  id: WizardStepId;
  title?: ReactNode;
  /** The title as plain text — what the step list shows. */
  titleText: string;
  preventReturn?: boolean;
}

export interface WizardContext {
  controller: WizardController;
  /** The step on screen — behind the requested one while it loads. */
  renderedStep: WizardStepId | undefined;
  steps: WizardRenderedStep[];
}

export const wizardContext = createContext<WizardContext | undefined>(
  undefined,
);

export const useWizardContext = (): WizardContext | undefined =>
  useContext(wizardContext);

export interface WizardStepContext {
  id: WizardStepId;
  titleId: string;
}

export const wizardStepContext = createContext<WizardStepContext | undefined>(
  undefined,
);

/** Whether a `WizardStepTitle` sits where its `WizardStep` reads it. */
export const wizardStepTitlePlacementContext = createContext(false);
