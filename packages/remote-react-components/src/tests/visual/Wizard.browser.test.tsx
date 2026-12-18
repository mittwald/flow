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

const wizardSince = "1.10.0-next.2";

test.skipIf(crossVersion({ below: wizardSince })).each(testEnvironments)(
  "Wizard (%s)",
  async ({
    testScreenshot,
    render,
    components: {
      Action,
      ActionGroup,
      Button,
      Flex,
      Text,
      Wizard,
      WizardStep,
      WizardStepList,
      WizardStepTitle,
    },
  }) => {
    await render(
      <Flex direction="column" gap="xl">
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
        </Wizard>
        {/* preventReturn locks Ship and Order, allowsSelectingIncompleteSteps
            unlocks Launch. */}
        <Wizard allowsSelectingIncompleteSteps>
          <WizardStepList aria-label="Order steps" />
          <WizardStep id="ship">
            <WizardStepTitle>Ship</WizardStepTitle>
            <Action wizard="next">
              <Button>Choose ship</Button>
            </Action>
          </WizardStep>
          <WizardStep id="order" preventReturn>
            <WizardStepTitle>Order</WizardStepTitle>
            <Action wizard="next">
              <Button>Order ship</Button>
            </Action>
          </WizardStep>
          <WizardStep id="pilots">
            <WizardStepTitle>Pilots</WizardStepTitle>
            <Text>Assign the pilots.</Text>
          </WizardStep>
          <WizardStep id="launch">
            <WizardStepTitle>Launch</WizardStepTitle>
          </WizardStep>
        </Wizard>
        {/* A flex item grows to its content; the list condenses anyway, and a
            title too long on its own is truncated. */}
        <Flex>
          <Wizard>
            <WizardStepList aria-label="Configuration steps" />
            <WizardStep id="hosting">
              <WizardStepTitle>
                Choose a hosting plan with the CPU, the memory, the storage and
                every other resource your project will ever need
              </WizardStepTitle>
            </WizardStep>
            <WizardStep id="resources">
              <WizardStepTitle>Configure the resources</WizardStepTitle>
            </WizardStep>
            <WizardStep id="domains">
              <WizardStepTitle>Connect your domains</WizardStepTitle>
            </WizardStep>
            <WizardStep id="mailboxes">
              <WizardStepTitle>Set up the mailboxes</WizardStepTitle>
            </WizardStep>
            <WizardStep id="summary">
              <WizardStepTitle>Review your order</WizardStepTitle>
            </WizardStep>
          </Wizard>
        </Flex>
      </Flex>,
    );

    await page.getByRole("button", { name: "Choose ship" }).click();
    await page.getByRole("button", { name: "Order ship" }).click();
    await expect
      .element(page.getByRole("heading", { name: "Pilots" }))
      .toHaveFocus();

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
      Heading,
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
          <Heading>Prepare launch</Heading>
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

test.skipIf(crossVersion({ below: wizardSince })).each(testEnvironments)(
  "Wizard in Modal without Heading (%s)",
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
      WizardStepTitle,
    },
  }) => {
    await render(
      <ModalTrigger>
        <Button>Open</Button>
        <Modal offCanvas>
          <Wizard>
            <WizardStep id="crew">
              <WizardStepTitle>Assemble the crew</WizardStepTitle>
              <Content>
                <Text>Pick the pilots for the launch.</Text>
              </Content>
              <ActionGroup>
                <Action wizard="next">
                  <Button>Next</Button>
                </Action>
              </ActionGroup>
            </WizardStep>
            <WizardStep id="cargo">
              <WizardStepTitle>Load the cargo</WizardStepTitle>
            </WizardStep>
          </Wizard>
        </Modal>
      </ModalTrigger>,
    );

    await page.getByRole("button", { name: "Open" }).click();
    await expect
      .element(page.getByRole("dialog", { name: "Assemble the crew" }))
      .toBeVisible();

    await testScreenshot("Wizard in Modal without Heading");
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
        Heading,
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
            <Heading>Prepare launch</Heading>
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
