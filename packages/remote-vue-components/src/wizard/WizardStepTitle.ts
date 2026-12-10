import { Heading } from "@/auto-generated";
import { composition } from "@/lib/composition";
import { readProp } from "@/lib/propKeys";
import { watchMobxValue } from "@/lib/mobxSelector";
import { useComponentUsage } from "@/composables/useComponentUsage";
import {
  injectWizardContext,
  wizardStepContextKey,
  wizardStepTitlePlacementKey,
} from "@/wizard/context";
import { wizardStyles } from "@/wizard/styles";
import { defineComponent, h, inject, normalizeClass, onMounted } from "vue";

type HeadingLevel = 1 | 2 | 3 | 4 | 5 | 6;

/**
 * The title of a `WizardStep` — a direct child of it. It labels the step and
 * takes the focus when the step is reached. With a `WizardStepList`, the list
 * shows it, and the title itself is only there for screen readers.
 */
export const WizardStepTitle = defineComponent({
  name: "WizardStepTitle",

  inheritAttrs: false,

  setup(_props, { attrs, slots }) {
    onMounted(useComponentUsage("WizardStepTitle"));

    const step = inject(wizardStepContextKey, undefined);
    const isPlaced = inject(wizardStepTitlePlacementKey, false);
    const wizard = injectWizardContext();
    const isShownInStepList = watchMobxValue(
      () => wizard?.controller.state.hasStepList ?? false,
    );

    if (!isPlaced) {
      console.warn(
        "WizardStepTitle must be a direct child of a WizardStep, or it labels nothing.",
      );
    }

    return () => {
      const headingAttrs: Record<string, unknown> = { ...attrs };
      delete headingAttrs.style;
      return h(
        Heading,
        {
          ...headingAttrs,
          level: (readProp(attrs, "level") as HeadingLevel | undefined) ?? 3,
          class: normalizeClass([
            wizardStyles.stepTitle,
            isShownInStepList.value && wizardStyles.stepTitleHidden,
            attrs.class,
          ]),
          ...(isPlaced && step ? { id: step.titleId } : {}),
          tabIndex: -1,
        },
        () => slots.default?.(),
      );
    };
  },
});

composition(WizardStepTitle);

export default WizardStepTitle;
