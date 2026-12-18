import Action from "@/components/Action";
import Button from "@/components/Button";
import buttonStyles from "@/components/Button/Button.module.scss";
import styles from "@/components/Wizard/Wizard.module.scss";
import Heading from "@/components/Heading";
import Label from "@/components/Label";
import { Modal } from "@/components/Modal";
import TextField from "@/components/TextField";
import {
  Wizard,
  WizardStep,
  WizardStepList,
  WizardStepTitle,
  useWizardController,
} from "@/components/Wizard";
import { Field, Form, SubmitButton } from "@/integrations/react-hook-form";
import { use, useState, type FC } from "react";
import { I18nProvider } from "react-aria";
import { useForm } from "react-hook-form";
import { render } from "vitest-browser-react";
import { page, userEvent } from "vitest/browser";

const next = (
  <Action wizard="next">
    <Button>Next</Button>
  </Action>
);

const back = (
  <Action wizard="previous">
    <Button>Back</Button>
  </Action>
);

const heading = (name: string) =>
  page.getByRole("heading", { name, exact: true });

test("onStepChange is called with the new and the previous step", async () => {
  const onStepChange = vi.fn();

  await render(
    <Wizard onStepChange={onStepChange}>
      <WizardStep id="crew">
        <WizardStepTitle>Crew</WizardStepTitle>
        {next}
      </WizardStep>
      <WizardStep id="cargo">
        <WizardStepTitle>Cargo</WizardStepTitle>
        {back}
      </WizardStep>
    </Wizard>,
  );

  await page.getByRole("button", { name: "Next" }).click();
  await expect.element(heading("Cargo")).toBeVisible();
  expect(onStepChange).toHaveBeenLastCalledWith("cargo", "crew");

  await page.getByRole("button", { name: "Back" }).click();
  await expect.element(heading("Crew")).toBeVisible();
  expect(onStepChange).toHaveBeenLastCalledWith("crew", "cargo");
});

test("a step rendered conditionally joins the steps where it is written", async () => {
  const App: FC = () => {
    const [withCargo, setWithCargo] = useState(false);

    return (
      <Wizard>
        <WizardStepList aria-label="Steps" />
        <WizardStep id="crew">
          <WizardStepTitle>Crew</WizardStepTitle>
          <Button onPress={() => setWithCargo(true)}>Add cargo</Button>
          {next}
        </WizardStep>
        {withCargo && (
          <WizardStep id="cargo">
            <WizardStepTitle>Cargo</WizardStepTitle>
          </WizardStep>
        )}
        <WizardStep id="launch">
          <WizardStepTitle>Launch</WizardStepTitle>
        </WizardStep>
      </Wizard>
    );
  };

  await render(<App />);
  await page.getByRole("button", { name: "Add cargo" }).click();
  await page.getByRole("button", { name: "Next" }).click();
  await expect.element(heading("Cargo")).toBeVisible();
});

test("the wizard starts over when it mounts again", async () => {
  const App: FC = () => {
    const [isShown, setIsShown] = useState(true);

    return (
      <>
        <Button onPress={() => setIsShown((shown) => !shown)}>Toggle</Button>
        {isShown && (
          <Wizard>
            <WizardStep id="crew">
              <WizardStepTitle>Crew</WizardStepTitle>
              {next}
            </WizardStep>
            <WizardStep id="cargo">
              <WizardStepTitle>Cargo</WizardStepTitle>
            </WizardStep>
          </Wizard>
        )}
      </>
    );
  };

  await render(<App />);
  await page.getByRole("button", { name: "Next" }).click();
  await expect.element(heading("Cargo")).toBeVisible();

  await page.getByRole("button", { name: "Toggle" }).click();
  await page.getByRole("button", { name: "Toggle" }).click();
  await expect.element(heading("Crew")).toBeVisible();
});

test("a title outside a step's direct children warns", async () => {
  const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);

  await render(
    <Wizard>
      <WizardStep id="crew">
        <div>
          <WizardStepTitle>Crew</WizardStepTitle>
        </div>
      </WizardStep>
    </Wizard>,
  );

  await expect.element(heading("Crew")).toBeVisible();
  expect(warn).toHaveBeenCalledWith(expect.stringContaining("WizardStepTitle"));
  warn.mockRestore();
});

test("the submit button stays pending while the next step loads", async () => {
  let resolveCargo = (): void => undefined;
  const cargo = new Promise<void>((resolve) => (resolveCargo = resolve));

  const Cargo: FC = () => {
    use(cargo);
    return <WizardStepTitle>Cargo</WizardStepTitle>;
  };

  const CrewForm: FC<{ onNext: () => Promise<void> }> = ({ onNext }) => {
    const form = useForm({ defaultValues: { name: "Han" } });
    return (
      <Form form={form} onSubmit={() => onNext}>
        <Field name="name">
          <TextField>
            <Label>Name</Label>
          </TextField>
        </Field>
        <SubmitButton>Next</SubmitButton>
      </Form>
    );
  };

  const App: FC = () => {
    const wizard = useWizardController();
    return (
      <Wizard controller={wizard}>
        <WizardStep id="crew">
          <WizardStepTitle>Crew</WizardStepTitle>
          <CrewForm onNext={wizard.next} />
        </WizardStep>
        <WizardStep id="cargo">
          <Cargo />
        </WizardStep>
      </Wizard>
    );
  };

  await render(<App />);
  const submit = page.getByRole("button", { name: "Next" });
  await userEvent.click(submit);
  await expect.element(submit).toHaveClass(buttonStyles.isSucceeded);
  await expect
    .element(submit, { timeout: 5000 })
    .toHaveClass(buttonStyles.isPending);
  await expect.element(heading("Crew")).toBeVisible();

  resolveCargo();
  await expect.element(heading("Cargo")).toBeVisible();
});

test("useCurrentStep keeps the shown step while the next one loads", async () => {
  let resolveCargo = (): void => undefined;
  const cargo = new Promise<void>((resolve) => (resolveCargo = resolve));

  const Cargo: FC = () => {
    use(cargo);
    return <WizardStepTitle>Cargo</WizardStepTitle>;
  };

  const App: FC = () => {
    const wizard = useWizardController();
    const currentStep = wizard.useCurrentStep();
    return (
      <>
        <output>{currentStep}</output>
        <Wizard controller={wizard}>
          <WizardStep id="crew">
            <WizardStepTitle>Crew</WizardStepTitle>
            {next}
          </WizardStep>
          <WizardStep id="cargo">
            <Cargo />
          </WizardStep>
        </Wizard>
      </>
    );
  };

  await render(<App />);
  const currentStep = page.getByRole("status");
  await expect.element(currentStep).toHaveTextContent("crew");

  await page.getByRole("button", { name: "Next" }).click();
  await expect
    .element(page.getByRole("button", { name: "Next" }))
    .toHaveClass(buttonStyles.isPending);
  await expect.element(currentStep).toHaveTextContent("crew");

  resolveCargo();
  await expect.element(heading("Cargo")).toBeVisible();
  await expect.element(currentStep).toHaveTextContent("cargo");
});

test("with a step list, the step title is only there for screen readers", async () => {
  const App: FC<{ withStepList: boolean }> = ({ withStepList }) => (
    <Wizard>
      {withStepList && <WizardStepList aria-label="Steps" />}
      <WizardStep id="crew">
        <WizardStepTitle>Crew</WizardStepTitle>
      </WizardStep>
    </Wizard>
  );
  const screen = await render(<App withStepList={false} />);
  const title = heading("Crew");
  await expect.element(title).not.toHaveClass(styles.stepTitleHidden);

  await screen.rerender(<App withStepList />);
  await expect.element(title).toHaveClass(styles.stepTitleHidden);
  await expect.element(title).toHaveAccessibleName("Crew");
});

test("the step list names each step's state in the user's language", async () => {
  await render(
    <I18nProvider locale="de-DE">
      <Wizard>
        <WizardStepList aria-label="Schritte" />
        <WizardStep id="crew">
          <WizardStepTitle>Crew</WizardStepTitle>
          {next}
        </WizardStep>
        <WizardStep id="cargo">
          <WizardStepTitle>Cargo</WizardStepTitle>
        </WizardStep>
        <WizardStep id="launch">
          <WizardStepTitle>Launch</WizardStepTitle>
        </WizardStep>
      </Wizard>
    </I18nProvider>,
  );
  await page.getByRole("button", { name: "Next" }).click();

  const steps = page.getByRole("tablist").getByRole("tab");
  await expect.element(steps.nth(0)).toHaveAccessibleName("Abgeschlossen Crew");
  await expect.element(steps.nth(1)).toHaveAccessibleName("Cargo");
  await expect
    .element(steps.nth(2))
    .toHaveAccessibleName("Nicht abgeschlossen Launch");
  await expect
    .element(page.getByRole("tablist"))
    .not.toHaveTextContent(/Completed/);
});

test("a selectable step condensed to its number shows its title in a tooltip", async () => {
  await render(
    <div style={{ width: 240 }}>
      <Wizard>
        <WizardStepList aria-label="Steps" />
        <WizardStep id="crew">
          <WizardStepTitle>Assemble the crew</WizardStepTitle>
          {next}
        </WizardStep>
        <WizardStep id="cargo">
          <WizardStepTitle>Load the cargo</WizardStepTitle>
        </WizardStep>
        <WizardStep id="launch">
          <WizardStepTitle>Launch the rocket</WizardStepTitle>
        </WizardStep>
      </Wizard>
    </div>,
  );
  await page.getByRole("button", { name: "Next" }).click();
  const steps = page.getByRole("tablist").getByRole("tab");

  await userEvent.hover(steps.nth(0));
  await expect
    .element(page.getByRole("tooltip"))
    .toHaveTextContent("Assemble the crew");
  await userEvent.unhover(steps.nth(0));
  await expect.element(page.getByRole("tooltip")).not.toBeInTheDocument();

  (steps.nth(1).element() as HTMLElement).focus();
  await userEvent.keyboard("{ArrowLeft}");
  await expect.element(steps.nth(0)).toHaveFocus();
  await expect.element(heading("Load the cargo")).toBeInTheDocument();
  await expect
    .element(page.getByRole("tooltip"))
    .toHaveTextContent("Assemble the crew");
  await userEvent.keyboard("{Escape}");
  await expect.element(page.getByRole("tooltip")).not.toBeInTheDocument();
  (steps.nth(0).element() as HTMLElement).blur();

  // The current step keeps its title; a step not reached yet cannot be selected.
  for (const index of [1, 2]) {
    await userEvent.hover(steps.nth(index));
    await new Promise((resolve) => setTimeout(resolve, 600));
    await expect.element(page.getByRole("tooltip")).not.toBeInTheDocument();
  }

  await expect
    .element(steps.nth(0))
    .toHaveAccessibleName("Completed Assemble the crew");
  await expect.element(steps.nth(0)).not.toHaveAttribute("aria-describedby");
});

test("a step with preventReturn cannot be returned to, nor any step before it", async () => {
  await render(
    <Wizard>
      <WizardStepList aria-label="Steps" />
      <WizardStep id="crew">
        <WizardStepTitle>Crew</WizardStepTitle>
        {next}
      </WizardStep>
      <WizardStep id="order" preventReturn>
        <WizardStepTitle>Order</WizardStepTitle>
        {next}
      </WizardStep>
      <WizardStep id="done">
        <WizardStepTitle>Done</WizardStepTitle>
        {back}
      </WizardStep>
    </Wizard>,
  );

  await page.getByRole("button", { name: "Next" }).click();
  await expect.element(heading("Order")).toHaveFocus();
  await page.getByRole("button", { name: "Next" }).click();
  await expect.element(heading("Done")).toHaveFocus();

  await expect
    .element(page.getByRole("button", { name: "Back" }))
    .not.toBeInTheDocument();
  for (const name of ["Crew", "Order"]) {
    const stepItem = page
      .getByText(name, { exact: true })
      .element()
      .closest(`.${styles.stepListItem}`);
    expect(stepItem).toHaveAttribute("data-disabled");
  }
});

test("with allowsSelectingIncompleteSteps, a step not reached yet can be selected", async () => {
  await render(
    <Wizard allowsSelectingIncompleteSteps>
      <WizardStepList aria-label="Steps" />
      <WizardStep id="crew">
        <WizardStepTitle>Crew</WizardStepTitle>
      </WizardStep>
      <WizardStep id="cargo">
        <WizardStepTitle>Cargo</WizardStepTitle>
      </WizardStep>
      <WizardStep id="launch">
        <WizardStepTitle>Launch</WizardStepTitle>
      </WizardStep>
    </Wizard>,
  );

  await page.getByText("Launch", { exact: true }).click();
  await expect.element(heading("Launch")).toHaveFocus();
});

test("in a modal without a heading of its own, the step title is the modal's title", async () => {
  await render(
    <Modal isDefaultOpen>
      <Wizard>
        <WizardStep id="crew">
          <WizardStepTitle>Crew</WizardStepTitle>
          {next}
        </WizardStep>
        <WizardStep id="cargo">
          <WizardStepTitle>Cargo</WizardStepTitle>
        </WizardStep>
      </Wizard>
    </Modal>,
  );

  await expect
    .element(page.getByRole("dialog", { name: "Crew" }))
    .toBeVisible();
  await page.getByRole("button", { name: "Next" }).click();
  await expect
    .element(page.getByRole("heading", { name: "Cargo" }))
    .toHaveFocus();
  await expect
    .element(page.getByRole("dialog", { name: "Cargo" }))
    .toBeVisible();
});

test("a modal heading of its own stays the modal's title", async () => {
  await render(
    <Modal isDefaultOpen>
      <Heading>Prepare launch</Heading>
      <Wizard>
        <WizardStep id="crew">
          <WizardStepTitle>Crew</WizardStepTitle>
        </WizardStep>
      </Wizard>
    </Modal>,
  );

  await expect
    .element(page.getByRole("dialog", { name: "Prepare launch" }))
    .toBeVisible();
  await expect.element(heading("Crew")).toBeInTheDocument();
});
