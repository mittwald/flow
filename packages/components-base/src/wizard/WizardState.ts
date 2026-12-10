import {
  action,
  computed,
  makeObservable,
  observable,
  runInAction,
} from "mobx";

export type WizardStepId = string;

export interface WizardStepDescriptor {
  id: WizardStepId;
  /** The plain text the step list shows for this step. */
  title?: string;
  /** Once left, neither this step nor any before it can be returned to. */
  preventReturn?: boolean;
}

export type WizardStepChangeHandler = (
  step: WizardStepId,
  previousStep: WizardStepId | undefined,
) => unknown;

export interface WizardStateOptions {
  /** The step shown first, and again after a reset. Omitted, the first step. */
  defaultStep?: WizardStepId;
  onStepChange?: WizardStepChangeHandler;
}

interface PendingNavigation {
  step: WizardStepId;
  resolve: () => void;
}

const sameSteps = (
  a: readonly WizardStepDescriptor[],
  b: readonly WizardStepDescriptor[],
): boolean =>
  a.length === b.length &&
  a.every(
    (step, index) =>
      step.id === b[index]?.id &&
      step.title === b[index]?.title &&
      !!step.preventReturn === !!b[index]?.preventReturn,
  );

/**
 * Which step of a wizard is shown, and how the user got there.
 *
 * The steps are whatever the binding currently renders, in render order — a
 * conditional step is a conditional child, so the list changes at runtime and
 * every rule here reads it fresh. `previous` follows the history, not the
 * order: a step that was skipped is not returned to.
 *
 * A navigation resolves once the binding reports the new step as rendered
 * (`reportStepRendered`), so an `Action` stays pending while the next step
 * loads. Without a mounted binding nothing would ever report, so it resolves
 * right away.
 */
export class WizardState {
  public steps: readonly WizardStepDescriptor[] = [];
  public requestedStep: WizardStepId | undefined;
  public renderedStep: WizardStepId | undefined;
  public history: readonly WizardStepId[] = [];
  public completedSteps: ReadonlySet<WizardStepId> = new Set();
  public allowsSelectingIncompleteSteps = false;

  private readonly defaultStep: WizardStepId | undefined;
  private readonly stepChangeHandlers = new Set<WizardStepChangeHandler>();
  private pendingNavigation: PendingNavigation | undefined;
  private focusRequestedFor: WizardStepId | undefined;
  private mountCount = 0;
  private stepListCount = 0;

  public constructor(options: WizardStateOptions = {}) {
    makeObservable<this, "stepListCount">(this, {
      stepListCount: observable,
      hasStepList: computed,
      steps: observable.ref,
      requestedStep: observable,
      renderedStep: observable,
      history: observable.ref,
      completedSteps: observable.ref,
      allowsSelectingIncompleteSteps: observable,
      returnableSteps: computed,
      currentStep: computed,
      shownStep: computed,
      currentStepIndex: computed,
      nextStep: computed,
      previousStep: computed,
      canGoBack: computed,
      isFirstStep: computed,
      isLastStep: computed,
      selectableSteps: computed,
      setSteps: action,
      setAllowsSelectingIncompleteSteps: action,
      next: action.bound,
      previous: action.bound,
      goTo: action.bound,
      reset: action.bound,
      reportStepRendered: action,
    });
    this.defaultStep = options.defaultStep;
    if (options.onStepChange) {
      this.stepChangeHandlers.add(options.onStepChange);
    }
  }

  private hasStep(step: WizardStepId | undefined): step is WizardStepId {
    return step !== undefined && this.steps.some((s) => s.id === step);
  }

  /**
   * The requested step while it is rendered, else the default step, else the
   * first one. Before the binding has reported any steps, the requested or
   * default step as it is.
   */
  public get currentStep(): WizardStepId | undefined {
    return this.resolveStep(this.steps, this.requestedStep);
  }

  /**
   * `currentStep` for steps the binding is about to render — it resolves the
   * step during a render, before it may report the steps.
   *
   * @internal
   */
  public resolveStep(
    steps: readonly Pick<WizardStepDescriptor, "id">[],
    requested: WizardStepId | undefined,
  ): WizardStepId | undefined {
    const has = (step: WizardStepId | undefined): step is WizardStepId =>
      step !== undefined && steps.some((s) => s.id === step);

    if (steps.length === 0) {
      return requested ?? this.defaultStep;
    }
    if (has(requested)) {
      return requested;
    }
    if (has(this.defaultStep)) {
      return this.defaultStep;
    }
    return steps[0]?.id;
  }

  /**
   * The step the user sees: `currentStep` once the binding has rendered it.
   * While the next step loads, the one before it.
   */
  public get shownStep(): WizardStepId | undefined {
    return this.hasStep(this.renderedStep)
      ? this.renderedStep
      : this.currentStep;
  }

  public get currentStepIndex(): number {
    return this.steps.findIndex((s) => s.id === this.currentStep);
  }

  public get nextStep(): WizardStepId | undefined {
    const index = this.currentStepIndex;
    return index < 0 ? undefined : this.steps[index + 1]?.id;
  }

  /** Where `previous` goes: the last step in the history that still exists. */
  public get previousStep(): WizardStepId | undefined {
    return this.returnableSteps.at(-1);
  }

  public get canGoBack(): boolean {
    return this.previousStep !== undefined;
  }

  public get isFirstStep(): boolean {
    return this.currentStepIndex <= 0;
  }

  public get isLastStep(): boolean {
    return this.currentStepIndex === this.steps.length - 1;
  }

  /**
   * The steps the user can return to — the history, oldest first, from after
   * the last step that prevents a return.
   */
  public get returnableSteps(): WizardStepId[] {
    return this.history
      .slice(this.lastPreventingIndex + 1)
      .filter((step) => this.hasStep(step));
  }

  /**
   * The steps the user can select in a step list: the returnable ones, or —
   * with `allowsSelectingIncompleteSteps` — every step not locked by a step
   * that prevents a return.
   */
  public get selectableSteps(): WizardStepId[] {
    if (!this.allowsSelectingIncompleteSteps) {
      return this.returnableSteps;
    }
    const locked = new Set(this.history.slice(0, this.lastPreventingIndex + 1));
    return this.steps
      .map((step) => step.id)
      .filter((step) => step !== this.currentStep && !locked.has(step));
  }

  private get lastPreventingIndex(): number {
    return this.history.findLastIndex((step) =>
      this.steps.some((s) => s.id === step && s.preventReturn),
    );
  }

  /** @internal The binding passes the `Wizard` prop on. */
  public setAllowsSelectingIncompleteSteps(allows: boolean): void {
    this.allowsSelectingIncompleteSteps = allows;
  }

  /** @internal The binding reports what it renders, on every render. */
  public setSteps(steps: readonly WizardStepDescriptor[]): void {
    if (!sameSteps(this.steps, steps)) {
      this.steps = steps;
    }
  }

  public readonly addOnStepChange = (
    handler: WizardStepChangeHandler,
  ): (() => void) => {
    this.stepChangeHandlers.add(handler);
    return () => {
      this.stepChangeHandlers.delete(handler);
    };
  };

  public next(): Promise<void> {
    const target = this.nextStep;
    return target === undefined ? Promise.resolve() : this.goTo(target);
  }

  public previous(): Promise<void> {
    const target = this.previousStep;
    return target === undefined ? Promise.resolve() : this.goTo(target);
  }

  /**
   * Moves to any rendered step. A step in the history is a way back: the
   * history is cut there. Any other step is a way forward: the current step is
   * completed and joins the history.
   */
  public goTo(step: WizardStepId): Promise<void> {
    const current = this.currentStep;
    if (!this.hasStep(step) || step === current) {
      return Promise.resolve();
    }

    const historyIndex = this.history.indexOf(step);

    if (historyIndex >= 0) {
      this.history = this.history.slice(0, historyIndex);
    } else if (current !== undefined) {
      this.history = [...this.history, current];
      this.completedSteps = new Set([...this.completedSteps, current]);
    }

    return this.navigate(step, current);
  }

  /** Back to the default step, as if the wizard was never used. */
  public reset(): void {
    const current = this.currentStep;
    this.history = [];
    this.completedSteps = new Set();
    this.focusRequestedFor = undefined;
    this.requestedStep = this.defaultStep;
    this.renderedStep = undefined;
    this.resolvePendingNavigation();

    const resetTo = this.currentStep;
    if (resetTo !== undefined && resetTo !== current) {
      this.notifyStepChange(resetTo, current);
    }
  }

  private navigate(
    step: WizardStepId,
    previous: WizardStepId | undefined,
  ): Promise<void> {
    this.resolvePendingNavigation();
    this.requestedStep = step;
    this.focusRequestedFor = step;
    this.notifyStepChange(step, previous);

    if (this.mountCount === 0) {
      return Promise.resolve();
    }
    return new Promise<void>((resolve) => {
      this.pendingNavigation = { step, resolve };
    });
  }

  private notifyStepChange(
    step: WizardStepId,
    previous: WizardStepId | undefined,
  ): void {
    for (const handler of this.stepChangeHandlers) {
      handler(step, previous);
    }
  }

  private resolvePendingNavigation(): void {
    this.pendingNavigation?.resolve();
    this.pendingNavigation = undefined;
  }

  /**
   * The binding reports a step once it is rendered and shown — after its data
   * has loaded. Resolves the navigation to it and tells whether the step has to
   * take the focus: it does after a navigation, not when the wizard first shows
   * up.
   *
   * @internal
   */
  public reportStepRendered(step: WizardStepId): { moveFocus: boolean } {
    this.renderedStep = step;
    if (this.pendingNavigation?.step === step) {
      this.resolvePendingNavigation();
    }
    const moveFocus = this.focusRequestedFor === step;
    if (moveFocus) {
      this.focusRequestedFor = undefined;
    }
    return { moveFocus };
  }

  /**
   * Whether a step list shows the steps — their titles are then hidden
   * visually.
   */
  public get hasStepList(): boolean {
    return this.stepListCount > 0;
  }

  /**
   * Called by the binding when a step list mounts; the returned disposer
   * unregisters it.
   *
   * @internal
   */
  public mountStepList(): () => void {
    runInAction(() => this.stepListCount++);
    let disposed = false;
    return () => {
      if (!disposed) {
        disposed = true;
        runInAction(() => this.stepListCount--);
      }
    };
  }

  /**
   * Called by the binding when its wizard mounts. The returned disposer resets
   * the state once the last wizard using it has really gone — checked a
   * microtask later, so a remount in the same turn (React's strict mode, a
   * keyed re-render) keeps the state.
   *
   * @internal
   */
  public mount(): () => void {
    this.mountCount++;
    let disposed = false;
    return () => {
      if (disposed) {
        return;
      }
      disposed = true;
      this.mountCount--;
      void Promise.resolve().then(() => {
        if (this.mountCount === 0) {
          this.reset();
        }
      });
    };
  }
}
