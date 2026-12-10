import {
  Action,
  ActionGroup,
  Button,
  Text,
  Wizard,
  WizardStep,
  WizardStepTitle,
  useWizardController,
} from "@mittwald/flow-react-components";

export default () => {
  const wizard = useWizardController();
  const currentStep = wizard.useCurrentStep();

  return (
    <>
      <Text>Aktueller Schritt: {currentStep}</Text>
      <Wizard controller={wizard}>
        <WizardStep id="domain">
          <WizardStepTitle>Domain</WizardStepTitle>
          <Text>
            Gib die Domain ein, die du hinzufügen möchtest.
          </Text>
          <ActionGroup>
            <Action wizard="next">
              <Button>Weiter</Button>
            </Action>
          </ActionGroup>
        </WizardStep>
        <WizardStep id="summary">
          <WizardStepTitle>Zusammenfassung</WizardStepTitle>
          <Text>
            Die Domain wird dem Projekt hinzugefügt.
          </Text>
          <ActionGroup>
            <Button onPress={wizard.reset}>
              Von vorne beginnen
            </Button>
          </ActionGroup>
        </WizardStep>
      </Wizard>
    </>
  );
};
