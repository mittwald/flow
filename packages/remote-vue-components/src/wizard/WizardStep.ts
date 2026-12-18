import { WizardStepContent } from "@/auto-generated";
import { composition } from "@/lib/composition";
import { flattenChildren } from "@/overlays/childProps";
import { useComponentUsage } from "@/composables/useComponentUsage";
import {
  injectWizardContext,
  wizardStepContextKey,
  wizardStepTitlePlacementKey,
} from "@/wizard/context";
import { WizardStepTitle } from "@/wizard/WizardStepTitle";
import { defineComponent, h, onMounted, provide, ref, useId } from "vue";

const TitlePlacement = defineComponent({
  name: "WizardStepTitlePlacement",
  setup(_props, { slots }) {
    provide(wizardStepTitlePlacementKey, true);
    return () => slots.default?.();
  },
});

composition(TitlePlacement);

/**
 * One step of a `Wizard`. Only the current step is mounted, so a step loads its
 * data when it is reached — an `async setup()` inside it suspends the step.
 */
export const WizardStep = defineComponent({
  name: "WizardStep",

  props: {
    /** The id of the step — what `goTo`, `defaultStep` and `onStepChange` use. */
    id: { type: String, required: true },
    /**
     * Once the user has moved on from this step, neither it nor any step before
     * it can be returned to — for a step that cannot be undone, like placing an
     * order.
     */
    preventReturn: { type: Boolean, default: false },
  },

  setup(props, { slots }) {
    onMounted(useComponentUsage("WizardStep"));

    const wizard = injectWizardContext();
    if (!wizard) {
      throw new Error("WizardStep must be used inside a Wizard");
    }

    const titleId = useId();
    const focusRequest = ref(0);
    provide(wizardStepContextKey, { id: props.id, titleId });

    /*
     * Inside the wizard's `Suspense`, a mounted hook waits for the step's
     * content to resolve — the moment React's step reports itself.
     */
    onMounted(() => {
      wizard.shownStep.value = props.id;
      if (wizard.controller.state.reportStepRendered(props.id).moveFocus) {
        focusRequest.value++;
      }
    });

    return () => {
      const children = flattenChildren(slots.default?.());
      const title = children.filter((child) => child.type === WizardStepTitle);
      const content = children.filter(
        (child) => child.type !== WizardStepTitle,
      );

      return h(
        WizardStepContent,
        {
          "aria-labelledby": title.length > 0 ? titleId : undefined,
          focusRequest: focusRequest.value,
        },
        () => [h(TitlePlacement, null, () => title), ...content],
      );
    };
  },
});

composition(WizardStep);

export default WizardStep;
