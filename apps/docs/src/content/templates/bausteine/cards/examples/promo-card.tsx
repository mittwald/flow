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
          Veröffentliche <strong>eigene Features</strong> im
          mStudio und stelle sie allen Organisationen
          bereit.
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
