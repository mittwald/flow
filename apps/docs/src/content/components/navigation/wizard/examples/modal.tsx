import {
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
} from "@mittwald/flow-react-components";

<ModalTrigger>
  <Button>Tarif bestellen</Button>
  <Modal offCanvas>
    <Heading>Tarif bestellen</Heading>
    <Wizard>
      <WizardStepList aria-label="Tarif bestellen" />
      <WizardStep id="tariff">
        <WizardStepTitle>Tarif wählen</WizardStepTitle>
        <Content>
          <Text>Du hast den Tarif „proSpace“ gewählt.</Text>
        </Content>
        <ActionGroup>
          <Action wizard="next">
            <Button>Weiter</Button>
          </Action>
        </ActionGroup>
      </WizardStep>
      <WizardStep id="configure">
        <WizardStepTitle>Konfigurieren</WizardStepTitle>
        <Content>
          <Text>Lege Speicherplatz und Laufzeit fest.</Text>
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
      <WizardStep id="order">
        <WizardStepTitle>Bestellen</WizardStepTitle>
        <Content>
          <Text>
            Mit dem Absenden wird der Tarif verbindlich
            bestellt.
          </Text>
        </Content>
        <ActionGroup>
          <Action closeModal>
            <Button color="success">
              Kostenpflichtig bestellen
            </Button>
          </Action>
          <Action wizard="previous">
            <Button>Zurück</Button>
          </Action>
        </ActionGroup>
      </WizardStep>
    </Wizard>
  </Modal>
</ModalTrigger>;
