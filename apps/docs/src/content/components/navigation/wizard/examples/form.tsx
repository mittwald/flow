import {
  ActionGroup,
  Label,
  Section,
  Text,
  TextField,
  Wizard,
  WizardStep,
  WizardStepTitle,
  useWizardController,
} from "@mittwald/flow-react-components";
import {
  Form,
  SubmitButton,
  typedField,
} from "@mittwald/flow-react-components/react-hook-form";
import { useForm } from "react-hook-form";

export default () => {
  const wizard = useWizardController();
  const form = useForm<{ domain: string }>();
  const Field = typedField(form);

  return (
    <Wizard controller={wizard}>
      <WizardStep id="domain">
        <WizardStepTitle>Domain</WizardStepTitle>
        <Form
          form={form}
          onSubmit={async () => {
            /** ... submit logic */
            return wizard.next;
          }}
        >
          <Section>
            <Field
              name="domain"
              rules={{
                required: "Bitte gib eine Domain ein",
              }}
            >
              <TextField>
                <Label>Domain</Label>
              </TextField>
            </Field>
            <ActionGroup>
              <SubmitButton color="primary">
                Weiter
              </SubmitButton>
            </ActionGroup>
          </Section>
        </Form>
      </WizardStep>
      <WizardStep id="summary">
        <WizardStepTitle>Zusammenfassung</WizardStepTitle>
        <Text>
          {form.getValues("domain")} wird hinzugefügt.
        </Text>
      </WizardStep>
    </Wizard>
  );
};
