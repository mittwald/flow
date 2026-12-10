import {
  AccentBox,
  Heading,
  Icon,
  Link,
  Section,
  Text,
} from "@mittwald/flow-react-components";
import { IconMessage } from "@tabler/icons-react";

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
  <div
    aria-hidden
    style={{
      position: "absolute",
      inset:
        "var(--accent-box--padding) var(--accent-box--padding) var(--accent-box--padding) auto",
      zIndex: -1,
      width: "clamp(160px, 35%, 320px)",
      backgroundColor:
        "var(--decorative-navy--color--quiet--200)",
      mask: "url(/assets/activityLayers.svg) no-repeat right center / contain",
    }}
  />
</AccentBox>;
