import { testEnvironments } from "@/tests/lib/environments";
import { rootContainerLocator } from "@/tests/lib/RootContainer";
import { use, useState, type FC, type PropsWithChildren } from "react";
import { expect, test } from "vitest";
import { page, userEvent } from "vitest/browser";

test.each(testEnvironments)(
  "the next step takes the focus with its title, the first one does not (%s)",
  async ({
    render,
    components: { Action, Button, Text, Wizard, WizardStep, WizardStepTitle },
  }) => {
    await render(
      <Wizard>
        <WizardStep id="first">
          <WizardStepTitle>Crew</WizardStepTitle>
          <Action wizard="next">
            <Button>Next</Button>
          </Action>
        </WizardStep>
        <WizardStep id="second">
          <WizardStepTitle>Cargo</WizardStepTitle>
          <Text>Load the cargo</Text>
        </WizardStep>
      </Wizard>,
    );

    await expect
      .element(page.getByRole("heading", { name: "Crew" }))
      .toBeVisible();
    expect(document.activeElement).toBe(rootContainerLocator.element());

    await page.getByRole("button", { name: "Next" }).click();

    await expect
      .element(page.getByRole("heading", { name: "Cargo" }))
      .toHaveFocus();
    await expect
      .element(page.getByRole("group", { name: "Cargo" }))
      .toBeVisible();
  },
);

test.each(testEnvironments)(
  "an invalid field in the next step takes the focus (%s)",
  async ({
    render,
    components: {
      Action,
      Button,
      Label,
      TextField,
      Wizard,
      WizardStep,
      WizardStepTitle,
    },
  }) => {
    await render(
      <Wizard>
        <WizardStep id="first">
          <WizardStepTitle>Crew</WizardStepTitle>
          <Action wizard="next">
            <Button>Next</Button>
          </Action>
        </WizardStep>
        <WizardStep id="second">
          <WizardStepTitle>Cargo</WizardStepTitle>
          <TextField isInvalid>
            <Label>Weight</Label>
          </TextField>
        </WizardStep>
      </Wizard>,
    );

    await page.getByRole("button", { name: "Next" }).click();

    await expect
      .element(page.getByRole("textbox", { name: "Weight" }))
      .toHaveFocus();
  },
);

test.each(testEnvironments)(
  "a step that loads takes the focus once it is shown (%s)",
  async ({
    render,
    components: {
      Action,
      Button,
      Label,
      TextField,
      Wizard,
      WizardStep,
      WizardStepTitle,
    },
  }) => {
    const Loading: FC<PropsWithChildren<{ promise: Promise<unknown> }>> = (
      props,
    ) => {
      use(props.promise);
      return props.children;
    };

    let resolve: () => void = () => undefined;
    const loaded = new Promise<void>((r) => (resolve = r));

    await render(
      <Wizard>
        <WizardStep id="first">
          <WizardStepTitle>Crew</WizardStepTitle>
          <Action wizard="next">
            <Button>Next</Button>
          </Action>
        </WizardStep>
        <WizardStep id="second">
          <WizardStepTitle>Cargo</WizardStepTitle>
          <Loading promise={loaded}>
            <TextField isInvalid>
              <Label>Weight</Label>
            </TextField>
          </Loading>
        </WizardStep>
      </Wizard>,
    );

    await page.getByRole("button", { name: "Next" }).click();
    /* The previous step stays while the next one loads. */
    await expect
      .element(page.getByRole("heading", { name: "Crew" }))
      .toBeVisible();

    resolve();

    await expect
      .element(page.getByRole("textbox", { name: "Weight" }))
      .toHaveFocus();
  },
);

test.each(testEnvironments)(
  "the back action follows the history and is hidden on the first step (%s)",
  async ({
    render,
    components: {
      Action,
      ActionGroup,
      Button,
      Wizard,
      WizardStep,
      WizardStepTitle,
    },
  }) => {
    await render(
      <Wizard>
        <WizardStep id="first">
          <WizardStepTitle>Crew</WizardStepTitle>
          <ActionGroup>
            <Action wizard="next">
              <Button>Next</Button>
            </Action>
            <Action wizard="previous">
              <Button>Back</Button>
            </Action>
          </ActionGroup>
        </WizardStep>
        <WizardStep id="second">
          <WizardStepTitle>Cargo</WizardStepTitle>
          <ActionGroup>
            <Action wizard="previous">
              <Button>Back</Button>
            </Action>
          </ActionGroup>
        </WizardStep>
      </Wizard>,
    );

    await expect
      .element(page.getByRole("heading", { name: "Crew" }))
      .toBeVisible();
    await expect
      .element(page.getByRole("button", { name: "Back" }))
      .not.toBeInTheDocument();

    await page.getByRole("button", { name: "Next" }).click();
    await page.getByRole("button", { name: "Back" }).click();

    await expect
      .element(page.getByRole("heading", { name: "Crew" }))
      .toHaveFocus();
  },
);

test.each(testEnvironments)(
  "the step list returns to a completed step, not to an upcoming one (%s)",
  async ({
    render,
    components: {
      Action,
      Button,
      Wizard,
      WizardStep,
      WizardStepList,
      WizardStepTitle,
    },
  }) => {
    await render(
      <Wizard>
        <WizardStepList aria-label="Steps" />
        <WizardStep id="first">
          <WizardStepTitle>Crew</WizardStepTitle>
          <Action wizard="next">
            <Button>Next</Button>
          </Action>
        </WizardStep>
        <WizardStep id="second">
          <WizardStepTitle>Cargo</WizardStepTitle>
          <Action wizard="next">
            <Button>Next</Button>
          </Action>
        </WizardStep>
        <WizardStep id="third">
          <WizardStepTitle>Launch</WizardStepTitle>
        </WizardStep>
      </Wizard>,
    );

    const tab = (name: string) => page.getByRole("tab", { name });

    await expect
      .element(tab("Launch"))
      .toHaveAttribute("aria-disabled", "true");
    await page.getByRole("button", { name: "Next" }).click();
    await expect
      .element(page.getByRole("heading", { name: "Cargo" }))
      .toHaveFocus();

    await userEvent.click(tab("Completed Crew"));

    await expect
      .element(page.getByRole("heading", { name: "Crew" }))
      .toBeVisible();
  },
);

test.each(testEnvironments)(
  "a controller outside the wizard reads the current step (%s)",
  async ({ render, components }) => {
    const {
      Action,
      Button,
      Heading,
      Wizard,
      WizardStep,
      WizardStepTitle,
      useWizardController,
    } = components;

    const App: FC = () => {
      const wizard = useWizardController();
      const step = wizard.useCurrentStep();
      const [changes, setChanges] = useState(0);
      wizard.useOnStepChange(() => setChanges((c) => c + 1));

      return (
        <>
          <Heading>
            Step {step}, {changes} changes
          </Heading>
          <Wizard controller={wizard}>
            <WizardStep id="first">
              <WizardStepTitle>Crew</WizardStepTitle>
              <Action wizard="next">
                <Button>Next</Button>
              </Action>
            </WizardStep>
            <WizardStep id="second">
              <WizardStepTitle>Cargo</WizardStepTitle>
            </WizardStep>
          </Wizard>
        </>
      );
    };

    await render(<App />);
    await expect
      .element(page.getByRole("heading", { name: "Step first, 0 changes" }))
      .toBeVisible();
    await page.getByRole("button", { name: "Next" }).click();
    await expect
      .element(page.getByRole("heading", { name: "Step second, 1 changes" }))
      .toBeVisible();
  },
);
