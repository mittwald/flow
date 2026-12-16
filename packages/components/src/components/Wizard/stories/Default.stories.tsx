import type { Meta, StoryObj } from "@storybook/react";
import { Action } from "@/components/Action";
import { ActionGroup } from "@/components/ActionGroup";
import Button from "@/components/Button";
import Content from "@/components/Content";
import Heading from "@/components/Heading";
import Label from "@/components/Label";
import Modal, { ModalTrigger } from "@/components/Modal";
import { RadioButton, RadioGroup } from "@/components/RadioGroup";
import Text from "@/components/Text";
import TextField from "@/components/TextField";
import {
  useWizardController,
  Wizard,
  WizardStep,
  WizardStepList,
  WizardStepTitle,
  type WizardProps,
} from "@/components/Wizard";
import { Field, Form, SubmitButton } from "@/integrations/react-hook-form";
import { useForm } from "react-hook-form";
import { action } from "storybook/actions";

const steps = [
  <WizardStep key="squadron" id="squadron">
    <WizardStepTitle>Squadron</WizardStepTitle>
    <Content>
      <TextField>
        <Label>Squadron name</Label>
      </TextField>
    </Content>
    <ActionGroup>
      <Action wizard="next">
        <Button>Next</Button>
      </Action>
    </ActionGroup>
  </WizardStep>,
  <WizardStep key="pilots" id="pilots">
    <WizardStepTitle>Pilots</WizardStepTitle>
    <Content>
      <Text>Assign pilots to the squadron.</Text>
    </Content>
    <ActionGroup>
      <Action wizard="next">
        <Button>Next</Button>
      </Action>
      <Action wizard="previous">
        <Button>Back</Button>
      </Action>
    </ActionGroup>
  </WizardStep>,
  <WizardStep key="launch" id="launch">
    <WizardStepTitle>Launch</WizardStepTitle>
    <Content>
      <Text>The squadron is ready for launch.</Text>
    </Content>
    <ActionGroup>
      <Action wizard="previous">
        <Button>Back</Button>
      </Action>
    </ActionGroup>
  </WizardStep>,
];

const meta: Meta<typeof Wizard> = {
  title: "Navigation/Wizard",
  component: Wizard,
  parameters: {
    controls: { exclude: ["controller"] },
  },
  args: {
    onStepChange: action("onStepChange"),
    allowsSelectingIncompleteSteps: false,
  },
  render: (props) => (
    <Wizard {...props}>
      <WizardStepList aria-label="Steps" />
      {steps}
    </Wizard>
  ),
};
export default meta;

type Story = StoryObj<typeof Wizard>;

export const Default: Story = {};

export const PreventReturn: Story = {
  render: (props) => (
    <Wizard {...props}>
      <WizardStepList aria-label="Steps" />
      <WizardStep id="ship">
        <WizardStepTitle>Ship</WizardStepTitle>
        <Content>
          <Text>Choose a ship for the squadron.</Text>
        </Content>
        <ActionGroup>
          <Action wizard="next">
            <Button>Next</Button>
          </Action>
        </ActionGroup>
      </WizardStep>
      <WizardStep id="order" preventReturn>
        <WizardStepTitle>Order</WizardStepTitle>
        <Content>
          <Text>Once ordered, the ship cannot be changed.</Text>
        </Content>
        <ActionGroup>
          <Action wizard="next">
            <Button color="success">Order ship</Button>
          </Action>
          <Action wizard="previous">
            <Button>Back</Button>
          </Action>
        </ActionGroup>
      </WizardStep>
      <WizardStep id="crew">
        <WizardStepTitle>Crew</WizardStepTitle>
        <Content>
          <Text>Assign a crew to the ship.</Text>
        </Content>
        <ActionGroup>
          <Action wizard="next">
            <Button>Next</Button>
          </Action>
          <Action wizard="previous">
            <Button>Back</Button>
          </Action>
        </ActionGroup>
      </WizardStep>
      <WizardStep id="launch">
        <WizardStepTitle>Launch</WizardStepTitle>
        <Content>
          <Text>The ship is ready for launch.</Text>
        </Content>
        <ActionGroup>
          <Action wizard="previous">
            <Button>Back</Button>
          </Action>
        </ActionGroup>
      </WizardStep>
    </Wizard>
  ),
};

export const InModal: Story = {
  render: (props) => (
    <ModalTrigger>
      <Button>Create squadron</Button>
      <Modal offCanvas>
        <Heading>Create squadron</Heading>
        <Wizard {...props}>
          <WizardStepList aria-label="Steps" />
          {steps}
        </Wizard>
      </Modal>
    </ModalTrigger>
  ),
};

interface SquadronFormValues {
  name: string;
  leader: string;
}

const SquadronFormWizard = (props: WizardProps) => {
  const form = useForm<SquadronFormValues>({
    defaultValues: { name: "", leader: "" },
  });

  return (
    <ModalTrigger>
      <Button>Create squadron</Button>
      <Modal offCanvas>
        <Form form={form} onSubmit={action("onSubmit")}>
          <Heading>Create squadron</Heading>
          <Wizard {...props}>
            <WizardStepList aria-label="Steps" />
            <WizardStep id="squadron">
              <WizardStepTitle>Squadron</WizardStepTitle>
              <Content>
                <Field name="name">
                  <TextField>
                    <Label>Squadron name</Label>
                  </TextField>
                </Field>
              </Content>
              <ActionGroup>
                <Action wizard="next">
                  <Button>Next</Button>
                </Action>
              </ActionGroup>
            </WizardStep>
            <WizardStep id="leader">
              <WizardStepTitle>Leader</WizardStepTitle>
              <Content>
                <Field name="leader">
                  <TextField>
                    <Label>Squadron leader</Label>
                  </TextField>
                </Field>
              </Content>
              <ActionGroup>
                <SubmitButton>Create squadron</SubmitButton>
                <Action wizard="previous">
                  <Button>Back</Button>
                </Action>
              </ActionGroup>
            </WizardStep>
          </Wizard>
        </Form>
      </Modal>
    </ModalTrigger>
  );
};

export const InModalWithForm: Story = {
  render: (props) => <SquadronFormWizard {...props} />,
};

const apps = ["WordPress", "Joomla!", "Shopware", "Node.js"];

const InstallAppWizard = ({
  withModalHeading = true,
  ...props
}: WizardProps & { withModalHeading?: boolean }) => {
  const wizard = useWizardController();
  const currentStep = wizard.useCurrentStep();

  return (
    <ModalTrigger>
      <Button>Install app</Button>
      <Modal offCanvas size={currentStep === "configure" ? "s" : "m"}>
        {withModalHeading && <Heading>Install app</Heading>}
        <Wizard {...props} controller={wizard}>
          <WizardStep id="select">
            <WizardStepTitle>Select app</WizardStepTitle>
            <Content>
              <RadioGroup aria-label="App" defaultValue="WordPress" s={[1, 1]}>
                {apps.map((app) => (
                  <RadioButton key={app} value={app}>
                    {app}
                  </RadioButton>
                ))}
              </RadioGroup>
            </Content>
            <ActionGroup>
              <Action wizard="next">
                <Button>Next</Button>
              </Action>
              <Action closeModal>
                <Button variant="soft" color="secondary">
                  Abort
                </Button>
              </Action>
            </ActionGroup>
          </WizardStep>
          <WizardStep id="configure">
            <WizardStepTitle>Configure app</WizardStepTitle>
            <Content>
              <TextField>
                <Label>Name</Label>
              </TextField>
            </Content>
            <ActionGroup>
              <Action closeModal>
                <Button color="success">Install</Button>
              </Action>
              <Action wizard="previous">
                <Button>Back</Button>
              </Action>
              <Action closeModal>
                <Button variant="soft" color="secondary">
                  Abort
                </Button>
              </Action>
            </ActionGroup>
          </WizardStep>
        </Wizard>
      </Modal>
    </ModalTrigger>
  );
};

export const InModalWithoutStepList: Story = {
  render: (props) => <InstallAppWizard {...props} />,
};

export const InModalWithoutHeading: Story = {
  render: (props) => <InstallAppWizard {...props} withModalHeading={false} />,
};
