import {
  AccentBox,
  Breadcrumb,
  Button,
  ColumnLayout,
  Flex,
  Header,
  Heading,
  LayoutCard,
  Link,
  Section,
  Text,
} from "@mittwald/flow-react-components";

export default () => {
  return (
    <ColumnLayout l={[1]} m={[1]}>
      <Flex direction="column" gap="xs">
        <Breadcrumb color="dark">
          <Link href="#">Organisation</Link>
          <Link href="#">Dashboard</Link>
        </Breadcrumb>
        <Heading color="dark" level={1}>
          Dashboard
        </Heading>
      </Flex>
      <ColumnLayout l={[1, 1]} m={[1]}>
        <LayoutCard>
          <Section>
            <Header>
              <Heading>Vertragspartner</Heading>
              <Button
                onPress={() => alert("not implemented")}
                color="secondary"
                variant="soft"
              >
                Bearbeiten
              </Button>
            </Header>
            <Text>
              Mittwald CM Service GmbH & Co.KG
              <br />
              Max Mustermann
              <br />
              Königsberger Straße 4-6, 32339 Espelkamp
              <br />
              mittwald@mittwald.de
              <br />
              +49 1234 5678910
            </Text>
          </Section>
        </LayoutCard>
        <LayoutCard>
          <Section>
            <Header>
              <Heading>Rechnungsempfänger</Heading>
              <Button
                onPress={() => alert("not implemented")}
                color="secondary"
                variant="soft"
              >
                Bearbeiten
              </Button>
            </Header>
            <Text>
              <strong>Rechnung</strong>
            </Text>
            <Text>
              Max Mustermann
              <br />
              Königsberger Straße 4-6, 32339 Espelkamp
              <br />
              mittwald@mittwald.de
              <br />
              +49 1234 5678910
            </Text>
          </Section>
        </LayoutCard>
      </ColumnLayout>
      <LayoutCard>
        <AccentBox backgroundColor="gradient-salmon">
          <Flex
            align="center"
            justify="space-between"
            wrap="wrap"
            gap="m"
          >
            <Flex grow>
              <Section>
                <Heading size="l">
                  Entwickle deine eigene Extension
                </Heading>
                <Text>
                  Entwickle <strong>eigene Features</strong>
                  , optimiere deine Workflows und teile
                  deine Ideen mit der Community. Deiner
                  Kreativität sind keine Grenzen gesetzt!
                </Text>
              </Section>
            </Flex>
            <Link href="https://www.mittwald.de/lp/contributoren-marktplatz">
              <Button color="dark" variant="outline">
                Contributor werden
              </Button>
            </Link>
          </Flex>
          <Link
            slot="action"
            href="https://www.mittwald.de/lp/contributoren-marktplatz"
          >
            Contributor werden
          </Link>
        </AccentBox>
      </LayoutCard>
    </ColumnLayout>
  );
};
