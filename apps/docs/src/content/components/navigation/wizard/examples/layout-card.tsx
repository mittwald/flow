import {
  Action,
  ActionGroup,
  Button,
  Content,
  LayoutCard,
  Text,
  Wizard,
  WizardStep,
  WizardStepList,
  WizardStepTitle,
} from "@mittwald/flow-react-components";

<LayoutCard>
  <Wizard>
    <WizardStepList aria-label="Individuell konfigurieren" />
    <WizardStep id="resources">
      <WizardStepTitle>Ressourcen</WizardStepTitle>
      <Content>
        <Text>Wähle CPU und Arbeitsspeicher.</Text>
      </Content>
      <ActionGroup>
        <Action wizard="next">
          <Button>Weiter</Button>
        </Action>
      </ActionGroup>
    </WizardStep>
    <WizardStep id="storage">
      <WizardStepTitle>Speicher</WizardStepTitle>
      <Content>
        <Text>Wähle den Speicherplatz.</Text>
      </Content>
      <ActionGroup>
        <Action wizard="next">
          <Button>Weiter</Button>
        </Action>
        <Action wizard="previous">
          <Button>Zurück</Button>
        </Action>
      </ActionGroup>
    </WizardStep>
    <WizardStep id="summary">
      <WizardStepTitle>Übersicht</WizardStepTitle>
      <Content>
        <Text>Prüfe deine Konfiguration.</Text>
      </Content>
      <ActionGroup>
        <Button color="success">
          Kostenpflichtig bestellen
        </Button>
        <Action wizard="previous">
          <Button>Zurück</Button>
        </Action>
      </ActionGroup>
    </WizardStep>
  </Wizard>
</LayoutCard>;
