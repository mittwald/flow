import {
  Action,
  ActionGroup,
  AlertBadge,
  Button,
  Content,
  Heading,
  Modal,
  Text,
  useModalController,
} from "@mittwald/flow-react-components";

export default () => {
  const controller = useModalController();

  return (
    <>
      <AlertBadge
        status="warning"
        onPress={controller.open}
      >
        Update verfügbar
      </AlertBadge>

      <Modal controller={controller}>
        <Heading>App aktualisieren</Heading>
        <Content>
          <Text>
            Für deine App steht ein Update auf Version 2.4.0
            bereit.
          </Text>
        </Content>
        <ActionGroup>
          <Action closeModal>
            <Button>Jetzt aktualisieren</Button>
            <Button variant="soft" color="secondary">
              Abbrechen
            </Button>
          </Action>
        </ActionGroup>
      </Modal>
    </>
  );
};
