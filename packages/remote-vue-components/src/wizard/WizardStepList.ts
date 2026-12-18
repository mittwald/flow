import { WizardStepListContent } from "@/auto-generated";
import { composition } from "@/lib/composition";
import { watchMobxValue } from "@/lib/mobxSelector";
import { useComponentUsage } from "@/composables/useComponentUsage";
import { injectWizardContext } from "@/wizard/context";
import {
  defineComponent,
  h,
  normalizeClass,
  onBeforeUnmount,
  onMounted,
} from "vue";

/**
 * The steps of the surrounding `Wizard`, numbered. A step the user has already
 * visited can be selected to return to it.
 */
export const WizardStepList = defineComponent({
  name: "WizardStepList",

  setup(_props, { attrs }) {
    onMounted(useComponentUsage("WizardStepList"));

    const wizard = injectWizardContext();
    if (!wizard) {
      throw new Error("WizardStepList must be used inside a Wizard");
    }
    const { controller } = wizard;

    let disposeStepList = (): void => undefined;
    onMounted(() => {
      disposeStepList = controller.state.mountStepList();
    });
    onBeforeUnmount(() => disposeStepList());

    const completedSteps = watchMobxValue(() => [
      ...controller.state.completedSteps,
    ]);
    const selectableSteps = watchMobxValue(() => [
      ...controller.state.selectableSteps,
    ]);

    return () =>
      h(WizardStepListContent, {
        ...attrs,
        class: normalizeClass(attrs.class),
        steps: wizard.steps.value.map(({ id, titleText }) => ({
          id,
          title: titleText,
        })),
        currentStep: wizard.shownStep.value ?? wizard.renderedStep.value,
        completedSteps: completedSteps.value,
        selectableSteps: selectableSteps.value,
        onStepSelect: (step: string) => void controller.goTo(step),
      });
  },
});

composition(WizardStepList);

export default WizardStepList;
