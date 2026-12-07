import {
  AccentBox,
  Button,
  ColumnLayout,
  Heading,
  Image,
  Link,
  Section,
  Text,
} from "@mittwald/flow-react-components";

<ColumnLayout>
  <AccentBox
    backgroundImage="https://flow.mittwald.de/assets/developer-tile.webp"
    color="light-static"
  >
    <Section>
      <Image
        alt=""
        width={64}
        height={64}
        style={{ borderRadius: 12 }}
        src="https://flow.mittwald.de/assets/mittwald_logo_rgb.jpg"
      />
      <Heading>Flow</Heading>
      <Text>
        Das Design System von mittwald: Komponenten,
        Templates und Richtlinien für einheitliche
        Oberflächen.
      </Text>
      <Link slot="action" href="#">
        Flow ansehen
      </Link>
      <Button color="secondary">Installieren</Button>
    </Section>
  </AccentBox>
</ColumnLayout>;
