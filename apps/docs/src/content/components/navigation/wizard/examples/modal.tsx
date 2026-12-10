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
  <Button>Domain hinzufügen</Button>
  <Modal offCanvas>
    <Heading>Domain hinzufügen</Heading>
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
      <WizardStep id="summary">
        <WizardStepTitle>Zusammenfassung</WizardStepTitle>
        <Content>
          <Text>
            Prüfe deine Angaben, bevor du die Domain
            hinzufügst.
          </Text>
        </Content>
        <ActionGroup>
          <Action closeModal>
            <Button color="success">
              Domain hinzufügen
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
