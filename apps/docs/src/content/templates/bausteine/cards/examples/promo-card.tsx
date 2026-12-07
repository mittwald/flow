import {
  AccentBox,
  ColumnLayout,
  Flex,
  Heading,
  IconMittwald,
  Link,
  Section,
  Text,
} from "@mittwald/flow-react-components";

<AccentBox backgroundColor="gradient-navy">
  <ColumnLayout m={[1, 1]}>
    <Section>
      <Heading size="l">Gestalte mit Flow</Heading>
      <Text>
        Flow bündelt Komponenten, Templates und Richtlinien
        in einem Design System. So entstehen Oberflächen,
        die <strong>einheitlich</strong> aussehen und{" "}
        <strong>barrierefrei</strong> funktionieren, im
        mStudio und in jeder Extension.
      </Text>
      <Link href="/">Flow entdecken</Link>
    </Section>
    <AccentBox
      backgroundImage="https://flow.mittwald.de/assets/overview-band.webp"
      color="light-static"
      aspectRatio={1}
    >
      <Flex justify="end" grow>
        <IconMittwald size="l" color="light-static" />
      </Flex>
    </AccentBox>
  </ColumnLayout>
  <Link slot="action" href="/">
    Flow entdecken
  </Link>
</AccentBox>;
