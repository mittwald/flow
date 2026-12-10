import { composition } from "@/lib/composition";
import { watchMobxValue } from "@/lib/mobxSelector";
import { readBooleanProp, readProp } from "@/lib/propKeys";
import { defaultSlotOf, flattenChildren } from "@/overlays/childProps";
import { useComponentUsage } from "@/composables/useComponentUsage";
import { wizardContextKey, type WizardRenderedStep } from "@/wizard/context";
import {
  createWizardController,
  provideWizardController,
  type WizardController,
  type WizardStepChangeHandler,
} from "@/wizard/wizardController";
import { WizardStep } from "@/wizard/WizardStep";
import { WizardStepTitle } from "@/wizard/WizardStepTitle";
import {
  cloneVNode,
  computed,
  defineComponent,
  h,
  isVNode,
  onBeforeUnmount,
  onMounted,
  onUpdated,
  provide,
  ref,
  shallowRef,
  Suspense,
  type PropType,
  watch,
  type VNode,
} from "vue";

const getTextContent = (node: unknown): string => {
  if (typeof node === "string" || typeof node === "number") {
    return String(node);
  }
  if (Array.isArray(node)) {
    return node.map(getTextContent).join("");
  }
  if (!isVNode(node)) {
    return "";
  }
  if (typeof node.children === "string") {
    return node.children;
  }
  if (Array.isArray(node.children)) {
    return getTextContent(node.children);
  }
  return getTextContent(defaultSlotOf(node.children)?.());
};

const parseStep = (step: VNode): WizardRenderedStep => {
  const children = flattenChildren(defaultSlotOf(step.children)?.());
  const title = children.find((child) => child.type === WizardStepTitle);

  return {
    id: String(readProp(step.props, "id")),
    titleText: title ? getTextContent(defaultSlotOf(title.children)?.()) : "",
    preventReturn: readBooleanProp(step.props, "preventReturn") === true,
  };
};

/**
 * Guides the user through a task in a few steps, one at a time. Only the
 * current step is mounted; `<Action wizard="next">` and `<Action
 * wizard="previous">` move between them.
 */
export const Wizard = defineComponent({
  name: "Wizard",

  props: {
    /**
     * A controller from `useWizardController`, to move between steps or read
     * the current step from outside the wizard.
     */
    controller: {
      type: Object as PropType<WizardController>,
      default: undefined,
    },
    /**
     * The step shown first, and again when the wizard mounts anew. Omitted, the
     * first step. Ignored when a `controller` is passed — set it there.
     */
    defaultStep: { type: String, default: undefined },
    /** Called with the new and the previous step whenever the step changes. */
    onStepChange: {
      type: Function as PropType<WizardStepChangeHandler>,
      default: undefined,
    },
    /**
     * Lets the user select any step in the `WizardStepList`, also one not
     * reached yet. Steps locked by `preventReturn` stay locked.
     */
    allowsSelectingIncompleteSteps: { type: Boolean, default: false },
  },

  setup(props, { slots }) {
    onMounted(useComponentUsage("Wizard"));

    const ownController = createWizardController({
      defaultStep: props.defaultStep,
    });
    const controller = computed(() => props.controller ?? ownController);
    const currentController = (): WizardController => controller.value;

    const steps = shallowRef<WizardRenderedStep[]>([]);
    const renderedStep = ref<string>();
    const shownStep = ref<string>();

    const wizardContext = {
      get controller() {
        return currentController();
      },
      steps,
      renderedStep,
      shownStep,
    };
    provide(wizardContextKey, wizardContext);
    provideWizardController(
      new Proxy({} as WizardController, {
        get: (_target, key) => Reflect.get(currentController(), key) as unknown,
      }),
    );

    watch(
      controller,
      (current, _previous, onCleanup) =>
        onCleanup(
          current.state.addOnStepChange((...args) =>
            props.onStepChange?.(...args),
          ),
        ),
      { immediate: true },
    );
    let disposeMount = (): void => undefined;
    let mountedController: WizardController | undefined;

    const syncController = (): void => {
      const current = currentController();
      current.state.setAllowsSelectingIncompleteSteps(
        props.allowsSelectingIncompleteSteps,
      );
      current.state.setSteps(
        steps.value.map(({ id, titleText, preventReturn }) => ({
          id,
          title: titleText,
          preventReturn,
        })),
      );
      if (mountedController !== current) {
        disposeMount();
        disposeMount = current.state.mount();
        mountedController = current;
      }
    };

    onMounted(syncController);
    onUpdated(syncController);
    onBeforeUnmount(() => {
      disposeMount();
    });

    const requestedStep = watchMobxValue(
      () => currentController().state.requestedStep,
    );

    return () => {
      const children = flattenChildren(slots.default?.());
      const stepNodes = children.filter((child) => child.type === WizardStep);
      steps.value = stepNodes.map(parseStep);

      const rendered = currentController().state.resolveStep(
        steps.value,
        requestedStep.value,
      );
      renderedStep.value = rendered;

      const stepNode = stepNodes.find(
        (child) => readProp(child.props, "id") === rendered,
      );
      const step = stepNode ? cloneVNode(stepNode, { key: rendered }) : null;

      /*
       * Vue's `Suspense` keeps the step on screen while the next one resolves
       * — React's transition. A step that does not suspend resolves at once.
       */
      const placedStep = h(Suspense, null, { default: () => step });

      const firstStepIndex = children.findIndex(
        (child) => child.type === WizardStep,
      );

      return children.flatMap((child, index) =>
        child.type !== WizardStep
          ? [child]
          : index === firstStepIndex
            ? [placedStep]
            : [],
      );
    };
  },
});

composition(Wizard);

export default Wizard;
