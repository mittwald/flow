import {
  Action,
  ActionGroup,
  Button,
  Text,
  Wizard,
  WizardStep,
  WizardStepList,
  WizardStepTitle,
} from "@mittwald/flow-react-components";

<Wizard>
  <WizardStepList aria-label="Domain bestellen" />
  <WizardStep id="domain">
    <WizardStepTitle>Domain</WizardStepTitle>
    <Text>
      Du hast die Domain „mittwald.example“ gewählt.
    </Text>
    <ActionGroup>
      <Action wizard="next">
        <Button>Weiter</Button>
      </Action>
    </ActionGroup>
  </WizardStep>
  <WizardStep id="order" preventReturn>
    <WizardStepTitle>Bestellung</WizardStepTitle>
    <Text>
      Mit dem Absenden wird die Domain verbindlich bestellt.
    </Text>
    <ActionGroup>
      <Action wizard="next">
        <Button color="success">
          Kostenpflichtig bestellen
        </Button>
      </Action>
      <Action wizard="previous">
        <Button>Zurück</Button>
      </Action>
    </ActionGroup>
  </WizardStep>
  <WizardStep id="done">
    <WizardStepTitle>Bestätigung</WizardStepTitle>
    <Text>Deine Bestellung ist eingegangen.</Text>
  </WizardStep>
</Wizard>;
