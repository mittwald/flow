import {
  Action,
  ActionGroup,
  Button,
  Label,
  Option,
  Select,
  Text,
  TextField,
  Wizard,
  WizardStep,
  WizardStepTitle,
} from "@mittwald/flow-react-components";

<Wizard>
  <WizardStep id="app">
    <WizardStepTitle>App auswählen</WizardStepTitle>
    <Select defaultSelectedKey="wordpress">
      <Label>App</Label>
      <Option value="wordpress">WordPress</Option>
      <Option value="shopware">Shopware</Option>
      <Option value="typo3">TYPO3</Option>
    </Select>
    <ActionGroup>
      <Action wizard="next">
        <Button>Weiter</Button>
      </Action>
    </ActionGroup>
  </WizardStep>
  <WizardStep id="configure">
    <WizardStepTitle>App konfigurieren</WizardStepTitle>
    <Text>
      Gib der App einen Namen, unter dem du sie im Projekt
      wiederfindest.
    </Text>
    <TextField>
      <Label>Name</Label>
    </TextField>
    <ActionGroup>
      <Button color="success">Anlegen</Button>
      <Action wizard="previous">
        <Button>Zurück</Button>
      </Action>
    </ActionGroup>
  </WizardStep>
</Wizard>;
