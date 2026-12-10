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
  <WizardStepList aria-label="Tarif bestellen" />
  <WizardStep id="tariff">
    <WizardStepTitle>Tarif</WizardStepTitle>
    <Text>Du hast den Tarif „proSpace“ gewählt.</Text>
    <ActionGroup>
      <Action wizard="next">
        <Button>Weiter</Button>
      </Action>
    </ActionGroup>
  </WizardStep>
  <WizardStep id="order">
    <WizardStepTitle>Bestellung</WizardStepTitle>
    <Text>
      Mit dem Absenden wird der Tarif verbindlich bestellt.
    </Text>
    <ActionGroup>
      <Action wizard="previous">
        <Button>Zurück</Button>
      </Action>
      <Button color="success">
        Kostenpflichtig bestellen
      </Button>
    </ActionGroup>
  </WizardStep>
</Wizard>;
