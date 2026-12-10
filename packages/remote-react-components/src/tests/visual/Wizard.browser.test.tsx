import { crossVersion, testEnvironments } from "@/tests/lib/environments";
import { expect, test } from "vitest";
import { page } from "vitest/browser";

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
