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
import { useLocalizedStringFormatter } from "@/components/TranslationProvider";
import { VisuallyHidden } from "react-aria";
import locales from "../../locales/*.locale.json";
import clsx from "clsx";
import {
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type RefObject,
} from "react";
import styles from "../../Wizard.module.scss";

/**
 * Whether every step shows its whole title. Measured in that layout, then put
 * back before the browser paints.
 */
const fitsWithAllTitles = (list: HTMLElement): boolean => {
  const wasCondensed = list.classList.contains(styles.condensed);
  list.classList.remove(styles.condensed);
  const fits =
    list.scrollWidth <= list.clientWidth &&
    Array.from(list.querySelectorAll(`.${styles.stepListItemTitle}`)).every(
      (title) => title.scrollWidth <= title.clientWidth,
    );
  if (wasCondensed) {
    list.classList.add(styles.condensed);
  }
  return fits;
};

/** Whether the list has to drop the titles of the other steps to fit. */
const useIsCondensed = (
  listRef: RefObject<HTMLDivElement | null>,
  dependencies: unknown[],
): boolean => {
  const [isCondensed, setIsCondensed] = useState(false);

  useLayoutEffect(() => {
    const list = listRef.current;
    if (!list) {
      return;
    }
    const update = () => setIsCondensed(!fitsWithAllTitles(list));

    update();
    const observer = new ResizeObserver(update);
    observer.observe(list);
    for (const title of list.querySelectorAll(`.${styles.stepListItemTitle}`)) {
      observer.observe(title);
    }
    return () => observer.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- the steps decide what is measured
  }, dependencies);

  return isCondensed;
};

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

    const stringFormatter = useLocalizedStringFormatter(locales, "Wizard");
    const idPrefix = useId();
    const listRef = useRef<HTMLDivElement>(null);
    const isCondensed = useIsCondensed(listRef, [
      steps.map((step) => `${step.id}:${step.title}`).join("\n"),
      currentStep,
    ]);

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
        <AriaWizardStepList
          ref={listRef}
          aria-label={ariaLabel}
          className={clsx(styles.stepList, isCondensed && styles.condensed)}
        >
          {steps.map((step, index) => {
            const stateId = `${idPrefix}-${index}-state`;
            const titleId = `${idPrefix}-${index}-title`;
            const isCurrent = step.id === currentStep;
            const isCompleted = completedSteps.includes(step.id);
            /*
             * react-aria announces the state in English only. An aria-label
             * suppresses its text, and aria-labelledby, which wins over the
             * label, names the step with Flow's own.
             */
            const labelProps = isCurrent
              ? {}
              : {
                  "aria-label": step.title,
                  "aria-labelledby": `${stateId} ${titleId}`,
                };
            return (
              <AriaWizardStep
                key={step.id}
                id={step.id}
                className={styles.stepListItem}
                {...labelProps}
              >
                {({ stepNumber }) => (
                  <>
                    {!isCurrent && (
                      <VisuallyHidden elementType="span" id={stateId}>
                        {stringFormatter.format(
                          isCompleted
                            ? "stepList.completed"
                            : "stepList.notCompleted",
                        )}
                      </VisuallyHidden>
                    )}
                    <span className={styles.stepNumber} aria-hidden>
                      {isCompleted && !isCurrent ? (
                        <IconCheck size="s" />
                      ) : (
                        stepNumber
                      )}
                    </span>
                    <span id={titleId} className={styles.stepListItemTitle}>
                      {step.title}
                    </span>
                  </>
                )}
              </AriaWizardStep>
            );
          })}
        </AriaWizardStepList>
      </AriaWizard>
    );
  },
);

export default WizardStepListContent;
