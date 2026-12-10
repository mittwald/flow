import {
  AccentBox,
  Button,
  Flex,
  Heading,
  Link,
  Section,
  Text,
} from "@mittwald/flow-react-components";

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
          Entwickle <strong>eigene Features</strong>,
          optimiere deine Workflows und teile deine Ideen
          mit der Community. Deiner Kreativität sind keine
          Grenzen gesetzt!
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
</AccentBox>;
