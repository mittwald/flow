import {
  Action,
  ActionGroup,
  Button,
  Content,
  Text,
  Wizard,
  WizardStep,
  WizardStepList,
  WizardStepTitle,
} from "@mittwald/flow-react-components";

<Wizard>
  <WizardStepList aria-label="Domain hinzufügen" />
  <WizardStep id="domain">
    <WizardStepTitle>Domain</WizardStepTitle>
    <Content>
      <Text>
        Gib die Domain ein, die du hinzufügen möchtest.
      </Text>
    </Content>
    <ActionGroup>
      <Action wizard="next">
        <Button>Weiter</Button>
      </Action>
    </ActionGroup>
  </WizardStep>
  <WizardStep id="project">
    <WizardStepTitle>Projekt</WizardStepTitle>
    <Content>
      <Text>
        Wähle das Projekt, dem die Domain zugeordnet wird.
      </Text>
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
    <WizardStepTitle>Zusammenfassung</WizardStepTitle>
    <Content>
      <Text>
        Prüfe deine Angaben, bevor du die Domain hinzufügst.
      </Text>
    </Content>
    <ActionGroup>
      <Button color="success">Domain hinzufügen</Button>
      <Action wizard="previous">
        <Button>Zurück</Button>
      </Action>
    </ActionGroup>
  </WizardStep>
</Wizard>;
