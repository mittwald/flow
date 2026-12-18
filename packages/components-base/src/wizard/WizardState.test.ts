import { describe, expect, test, vitest } from "vitest";
import { WizardState, type WizardStepDescriptor } from "./WizardState";

const steps = (...ids: (string | WizardStepDescriptor)[]) =>
  ids.map((id) => (typeof id === "string" ? { id } : id));

const createState = (
  ...args: ConstructorParameters<typeof WizardState>
): WizardState => {
  const state = new WizardState(...args);
  state.setSteps(steps("a", "b", "c"));
  return state;
};

describe("current step", () => {
  test("is the first step without a default", () => {
    expect(createState().currentStep).toBe("a");
  });

  test("is the default step", () => {
    expect(createState({ defaultStep: "b" }).currentStep).toBe("b");
  });

  test("falls back to the first step when the requested one is gone", () => {
    const state = createState();
    void state.goTo("c");
    state.setSteps(steps("a", "b"));
    expect(state.currentStep).toBe("a");
  });

  test("is the requested step before any step was reported", () => {
    expect(new WizardState({ defaultStep: "x" }).currentStep).toBe("x");
  });
});

describe("navigation", () => {
  test("next follows the render order", () => {
    const state = createState();
    void state.next();
    expect(state.currentStep).toBe("b");
    void state.next();
    expect(state.currentStep).toBe("c");
    void state.next();
    expect(state.currentStep).toBe("c");
    expect(state.isLastStep).toBe(true);
  });

  test("previous follows the history, not the order", () => {
    const state = createState();
    void state.goTo("c");
    expect(state.previousStep).toBe("a");
    void state.previous();
    expect(state.currentStep).toBe("a");
    expect(state.canGoBack).toBe(false);
  });

  test("going to a step in the history cuts the history there", () => {
    const state = createState();
    void state.next();
    void state.next();
    void state.goTo("a");
    expect(state.currentStep).toBe("a");
    expect(state.history).toEqual([]);
  });

  test("a conditional step that is not rendered is skipped", () => {
    const state = new WizardState();
    state.setSteps(steps("a", "c"));
    void state.next();
    expect(state.currentStep).toBe("c");
    state.setSteps(steps("a", "b", "c"));
    expect(state.previousStep).toBe("a");
  });

  test("a step that is no longer rendered is not returned to", () => {
    const state = createState();
    void state.next();
    void state.next();
    state.setSteps(steps("a", "c"));
    expect(state.previousStep).toBe("a");
  });

  test("an unknown step is ignored", () => {
    const state = createState();
    void state.goTo("x");
    expect(state.currentStep).toBe("a");
  });
});

describe("onStepChange", () => {
  test("is called with the new and the previous step", () => {
    const onStepChange = vitest.fn();
    const state = createState({ onStepChange });
    void state.next();
    void state.previous();
    expect(onStepChange.mock.calls).toEqual([
      ["b", "a"],
      ["a", "b"],
    ]);
  });

  test("is called on a reset that changes the step", () => {
    const onStepChange = vitest.fn();
    const state = createState({ onStepChange });
    state.reset();
    expect(onStepChange).not.toHaveBeenCalled();
    void state.next();
    state.reset();
    expect(onStepChange).toHaveBeenLastCalledWith("a", "b");
  });
});

describe("pending navigation", () => {
  test("resolves right away without a mounted wizard", async () => {
    await expect(createState().next()).resolves.toBeUndefined();
  });

  test("resolves once the step is reported as rendered", async () => {
    const state = createState();
    state.mount();
    let resolved = false;
    void state.next().then(() => (resolved = true));
    await Promise.resolve();
    expect(resolved).toBe(false);
    state.reportStepRendered("b");
    await Promise.resolve();
    expect(resolved).toBe(true);
  });

  test("a newer navigation resolves the older one", async () => {
    const state = createState();
    state.mount();
    const first = state.next();
    void state.next();
    await expect(first).resolves.toBeUndefined();
  });
});

describe("focus", () => {
  test("moves only after a navigation, once", () => {
    const state = createState();
    expect(state.reportStepRendered("a").moveFocus).toBe(false);
    void state.next();
    expect(state.reportStepRendered("b").moveFocus).toBe(true);
    expect(state.reportStepRendered("b").moveFocus).toBe(false);
  });
});

describe("mount", () => {
  test("resets the state once the last wizard is gone", async () => {
    const state = createState();
    const unmount = state.mount();
    void state.next();
    unmount();
    await Promise.resolve();
    expect(state.currentStep).toBe("a");
    expect(state.history).toEqual([]);
  });

  test("a remount in the same turn keeps the state", async () => {
    const state = createState();
    const unmount = state.mount();
    void state.next();
    unmount();
    state.mount();
    await Promise.resolve();
    expect(state.currentStep).toBe("b");
  });
});

describe("shown step", () => {
  test("stays on the previous step until the next one is rendered", () => {
    const state = createState();
    state.mount();
    state.reportStepRendered("a");
    void state.next();
    expect(state.currentStep).toBe("b");
    expect(state.shownStep).toBe("a");

    state.reportStepRendered("b");
    expect(state.shownStep).toBe("b");
  });

  test("is the current step before any step was rendered", () => {
    const state = createState();
    void state.next();
    expect(state.shownStep).toBe("b");
  });
});

describe("step list", () => {
  test("is there while one is mounted", () => {
    const state = createState();
    const disposeFirst = state.mountStepList();
    const disposeSecond = state.mountStepList();
    disposeFirst();
    disposeFirst();
    expect(state.hasStepList).toBe(true);
    disposeSecond();
    expect(state.hasStepList).toBe(false);
  });
});

describe("prevent return", () => {
  test("blocks the step and every step before it once left", () => {
    const state = new WizardState();
    state.setSteps(steps("a", { id: "b", preventReturn: true }, "c", "d"));
    void state.next();
    expect(state.selectableSteps).toEqual(["a"]);
    void state.next();
    void state.next();
    expect(state.currentStep).toBe("d");
    expect(state.selectableSteps).toEqual(["c"]);
    expect(state.previousStep).toBe("c");

    void state.previous();
    expect(state.canGoBack).toBe(false);
  });
});

describe("allows selecting incomplete steps", () => {
  test("makes every other step selectable, previous still follows the history", () => {
    const state = createState();
    expect(state.selectableSteps).toEqual([]);
    state.setAllowsSelectingIncompleteSteps(true);
    expect(state.selectableSteps).toEqual(["b", "c"]);

    void state.goTo("c");
    expect(state.selectableSteps).toEqual(["a", "b"]);
    expect(state.previousStep).toBe("a");
  });

  test("keeps the steps locked by preventReturn", () => {
    const state = new WizardState();
    state.setSteps(steps("a", { id: "b", preventReturn: true }, "c"));
    state.setAllowsSelectingIncompleteSteps(true);
    void state.next();
    void state.next();
    expect(state.selectableSteps).toEqual([]);
  });
});
