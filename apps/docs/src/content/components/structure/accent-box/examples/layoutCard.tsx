import {
  AccentBox,
  LayoutCard,
  Heading,
  Icon,
  Link,
  Section,
  Text,
} from "@mittwald/flow-react-components";
import { IconMessage } from "@tabler/icons-react";

<LayoutCard>
  <AccentBox backgroundColor="navy">
    <Section>
      <Heading>
        <Icon>
          <IconMessage />
        </Icon>
        Hilf uns, Flow noch besser zu machen
      </Heading>
      <Text>
        Fehlt dir eine Komponente oder etwas anderes? Teile
        dein Feedback auf GitHub mit uns.
      </Text>
      <Link
        href="https://github.com/mittwald/flow/issues/new?template=general-style-guide-feedback.md"
        target="_blank"
      >
        Feedback zu Flow geben
      </Link>
    </Section>
  </AccentBox>
</LayoutCard>;
