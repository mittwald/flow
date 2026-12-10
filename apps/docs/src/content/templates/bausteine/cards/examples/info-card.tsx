import {
  AccentBox,
  Heading,
  Icon,
  Link,
  Section,
  Text,
} from "@mittwald/flow-react-components";
import { IconBulb } from "@tabler/icons-react";

<AccentBox backgroundColor="blue">
  <Section>
    <Heading>
      <Icon>
        <IconBulb />
      </Icon>
      Automatisiere wiederkehrende Aufgaben
    </Heading>
    <Text>
      Mit der mittwald API steuerst du Projekte, Apps und
      Domains direkt aus deinen eigenen Tools.
    </Text>
    <Link
      href="https://developer.mittwald.de/docs/v2/api/intro/"
      target="_blank"
    >
      Zur API-Dokumentation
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
        "var(--decorative-blue--color--quiet--200)",
      mask: "url(/assets/dataBlocks.svg) no-repeat right center / contain",
    }}
  />
</AccentBox>;
