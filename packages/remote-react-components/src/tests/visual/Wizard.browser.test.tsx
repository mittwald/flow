import { crossVersion, testEnvironments } from "@/tests/lib/environments";
import * as LocalReactHookForm from "@mittwald/flow-react-components/react-hook-form";
import { useForm } from "react-hook-form";
import { expect, test } from "vitest";
import { page } from "vitest/browser";

type TestEnvironment = (typeof testEnvironments)[number];

const runsInHarness = testEnvironments.some(
  (environment) => !["Local", "Remote"].includes(String(environment)),
);

const reactHookFormOf = async (environment: TestEnvironment) =>
  String(environment) === "Local"
    ? LocalReactHookForm
    : await import("@/integrations/react-hook-form");

const wizardSince = "1.9.0";

test.skipIf(crossVersion({ below: wizardSince })).each(testEnvironments)(
  "Wizard (%s)",
  async ({
    testScreenshot,
    render,
    components: {
      Action,
      ActionGroup,
      Button,
      Text,
      Wizard,
      WizardStep,
      WizardStepList,
      WizardStepTitle,
    },
  }) => {
    await render(
      <Wizard>
        <WizardStepList aria-label="Steps" />
        <WizardStep id="crew">
          <WizardStepTitle>Crew</WizardStepTitle>
          <Text>Assemble the crew.</Text>
          <ActionGroup>
            <Action wizard="next">
              <Button>Next</Button>
            </Action>
          </ActionGroup>
        </WizardStep>
        <WizardStep id="cargo">
          <WizardStepTitle>Cargo</WizardStepTitle>
          <Text>Load the cargo.</Text>
          <ActionGroup>
            <Action wizard="previous">
              <Button>Back</Button>
            </Action>
            <Action wizard="next">
              <Button>Next</Button>
            </Action>
          </ActionGroup>
        </WizardStep>
        <WizardStep id="launch">
          <WizardStepTitle>Launch</WizardStepTitle>
        </WizardStep>
      </Wizard>,
    );

    await page.getByRole("button", { name: "Next" }).click();
    await expect
      .element(page.getByRole("heading", { name: "Cargo" }))
      .toHaveFocus();

    await testScreenshot("Wizard");
  },
);

test.skipIf(crossVersion({ below: wizardSince })).each(testEnvironments)(
  "Wizard in Modal (%s)",
  async ({
    testScreenshot,
    render,
    components: {
      Action,
      ActionGroup,
      Button,
      Content,
      Modal,
      ModalTrigger,
      Text,
      Wizard,
      WizardStep,
      WizardStepList,
      WizardStepTitle,
    },
  }) => {
    await render(
      <ModalTrigger>
        <Button>Open</Button>
        <Modal offCanvas>
          <Wizard>
            <WizardStepList aria-label="Steps" />
            <WizardStep id="crew">
              <WizardStepTitle>Crew</WizardStepTitle>
              <Content>
                <Text>Assemble the crew.</Text>
              </Content>
              <ActionGroup>
                <Action wizard="next">
                  <Button>Next</Button>
                </Action>
              </ActionGroup>
            </WizardStep>
            <WizardStep id="cargo">
              <WizardStepTitle>Cargo</WizardStepTitle>
            </WizardStep>
          </Wizard>
        </Modal>
      </ModalTrigger>,
    );

    await page.getByRole("button", { name: "Open" }).click();
    await expect
      .element(page.getByRole("heading", { name: "Crew" }))
      .toBeVisible();

    await testScreenshot("Wizard in Modal");
  },
);

test.skipIf(runsInHarness).each(testEnvironments)(
  "Wizard in Modal with Form (%s)",
  async (environment) => {
    const {
      testScreenshot,
      render,
      components: {
        Action,
        ActionGroup,
        Button,
        Content,
        Modal,
        ModalTrigger,
        Text,
        Wizard,
        WizardStep,
        WizardStepList,
        WizardStepTitle,
      },
    } = environment;
    const { Form } = await reactHookFormOf(environment);

    const TestModal = () => {
      const form = useForm();

      return (
        <ModalTrigger>
          <Button>Open</Button>
          <Modal offCanvas>
            <Form form={form} onSubmit={() => undefined}>
              <Wizard>
                <WizardStepList aria-label="Steps" />
                <WizardStep id="crew">
                  <WizardStepTitle>Crew</WizardStepTitle>
                  <Content>
                    <Text>Assemble the crew.</Text>
                  </Content>
                  <ActionGroup>
                    <Action wizard="next">
                      <Button>Next</Button>
                    </Action>
                  </ActionGroup>
                </WizardStep>
                <WizardStep id="cargo">
                  <WizardStepTitle>Cargo</WizardStepTitle>
                </WizardStep>
              </Wizard>
            </Form>
          </Modal>
        </ModalTrigger>
      );
    };

    await render(<TestModal />);

    await page.getByRole("button", { name: "Open" }).click();
    await expect
      .element(page.getByRole("heading", { name: "Crew" }))
      .toBeVisible();

    await testScreenshot("Wizard in Modal");
  },
);
