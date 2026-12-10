import {
  useWizardContext,
  wizardStepContext,
  wizardStepTitlePlacementContext,
} from "@/components/Wizard/lib/context";
import {
  flattenChildren,
  isElementOfType,
} from "@/components/Wizard/lib/children";
import { WizardStepTitle } from "@/components/Wizard/components/WizardStepTitle/WizardStepTitle";
import { flowComponent } from "@/lib/componentFactory/flowComponent";
import WizardStepContentView from "@/views/WizardStepContentView";
import invariant from "invariant";
import {
  useEffect,
  useId,
  useState,
  type FC,
  type PropsWithChildren,
} from "react";

export interface WizardStepProps extends PropsWithChildren {
  /** The id of the step — what `goTo`, `defaultStep` and `onStepChange` use. */
  id: string;
  /**
   * Once the user has moved on from this step, neither it nor any step before
   * it can be returned to — for a step that cannot be undone, like placing an
   * order.
   */
  preventReturn?: boolean;
}

/** Reports the step as shown once everything before it has rendered. */
const RenderedReporter: FC<{ onRendered: () => void }> = ({ onRendered }) => {
  useEffect(onRendered, [onRendered]);
  return null;
};

/**
 * One step of a `Wizard`. Only the current step is mounted, so a step loads its
 * data when it is reached.
 *
 * @flowStatus beta, new
 */
export const WizardStep = flowComponent(
  "WizardStep",
  (props) => {
    const { id, children } = props;
    const wizard = useWizardContext();
    invariant(wizard, "WizardStep must be used inside a Wizard");

    const titleId = useId();
    const [focusRequest, setFocusRequest] = useState(0);
    const [onRendered] = useState(() => () => {
      if (wizard.controller.reportStepRendered(id).moveFocus) {
        setFocusRequest((request) => request + 1);
      }
    });

    const flatChildren = flattenChildren(children);
    const title = flatChildren.filter((child) =>
      isElementOfType(child, WizardStepTitle),
    );
    const content = flatChildren.filter(
      (child) => !isElementOfType(child, WizardStepTitle),
    );

    return (
      <wizardStepContext.Provider value={{ id, titleId }}>
        <WizardStepContentView
          aria-labelledby={title.length > 0 ? titleId : undefined}
          focusRequest={focusRequest}
        >
          <wizardStepTitlePlacementContext.Provider value>
            {title}
          </wizardStepTitlePlacementContext.Provider>
          {content}
          <RenderedReporter onRendered={onRendered} />
        </WizardStepContentView>
      </wizardStepContext.Provider>
    );
  },
  { type: "provider" },
);

export default WizardStep;
