import { test } from "vitest";
import { alphaColorAccentBoxBackground } from "@/tests/lib/alphaColorAccentBoxBackground";
import {
  alphaColors,
  isAlphaColor,
} from "@mittwald/flow-react-components/internal";
import { firstLetterToUppercase } from "@/tests/lib/firstLetterToUppercase";
import { crossVersion, testEnvironments } from "@/tests/lib/environments";
import { page } from "vitest/browser";

test.each(testEnvironments)(
  "Accordion (%s)",
  async ({
    testScreenshot,
    render,
    components: {
      Flex,
      Accordion,
      Heading,
      Content,
      Text,
      Label,
      Badge,
      AlertBadge,
    },
  }) => {
    await render(
      <Flex direction="column" gap="m">
        <Accordion>
          <Heading>Default</Heading>
          <Content>Content</Content>
        </Accordion>
        <Accordion defaultExpanded>
          <Heading>
            Default Expanded
            <Badge>3 open</Badge>
            <AlertBadge status="warning">Overdue</AlertBadge>
          </Heading>
          <Content>Content</Content>
        </Accordion>
        <Accordion>
          <Text>Text</Text>
          <Content>Content</Content>
        </Accordion>
        <Accordion>
          <Text>
            Text with badge
            <Badge>Beta</Badge>
          </Text>
          <Content>Content</Content>
        </Accordion>
        <Accordion>
          <Label>Label</Label>
          <Content>Content</Content>
        </Accordion>
        <Accordion>
          <Heading>
            A long time ago in a galaxy far, far away, the Rebel Alliance struck
            a decisive blow against the Galactic Empire. Rebel spies managed to
            steal secret plans to the Empire's ultimate weapon, the Death Star,
            an armored space station with enough power to destroy an entire
            planet, and fled to the fourth moon of Yavin.
          </Heading>
          <Content>Content</Content>
        </Accordion>
      </Flex>,
    );

    await testScreenshot("Accordion");
  },
);

test.each(testEnvironments)(
  "Accordion clicked (%s)",
  async ({
    testScreenshot,
    render,
    components: { Accordion, Heading, Content },
  }) => {
    await render(
      <Accordion>
        <Heading data-testid="click">Heading</Heading>
        <Content>Content</Content>
      </Accordion>,
    );

    const click = page.getByTestId("click");

    await click.click();

    await testScreenshot("Accordion - expanded");

    await click.click();

    await testScreenshot("Accordion - collapsed");
  },
);

// AccordionGroup shipped in 1.5.0, no 1.5.0-next.N carries it.
test.skipIf(crossVersion({ below: "1.5.0" })).each(testEnvironments)(
  "AccordionGroup (%s)",
  async ({
    testScreenshot,
    render,
    components: { Section, AccordionGroup, Accordion, Heading, Content, Text },
  }) => {
    await render(
      <>
        <Section>
          <Heading>Separators</Heading>
          <AccordionGroup defaultExpandedKeys={["second"]}>
            <Accordion>
              <Heading>First</Heading>
              <Content>Content</Content>
            </Accordion>
            <Accordion id="second">
              <Heading>Second</Heading>
              <Content>Content</Content>
            </Accordion>
            <Accordion>
              <Heading>Third</Heading>
              <Content>Content</Content>
            </Accordion>
          </AccordionGroup>
        </Section>
        <Section>
          <Heading>Without separators</Heading>
          <AccordionGroup separators={false}>
            <Accordion>
              <Text>First</Text>
              <Content>Content</Content>
            </Accordion>
            <Accordion>
              <Text>Second</Text>
              <Content>Content</Content>
            </Accordion>
          </AccordionGroup>
        </Section>
      </>,
    );

    await testScreenshot("AccordionGroup");
  },
);

const colors = ["default", ...alphaColors] as const;

// The color prop ships after 1.9.0-next.1.
test.skipIf(crossVersion({ below: "1.9.0-next.2" })).each(testEnvironments)(
  "Accordion colors (%s)",
  async ({
    testScreenshot,
    render,
    components: { ColumnLayout, Wrap, AccentBox, Accordion, Heading, Content },
  }) => {
    await render(
      <ColumnLayout
        l={[1, 1, 1, 1, 1]}
        m={[1, 1, 1, 1, 1]}
        s={[1, 1, 1, 1, 1]}
        columnGap="xl"
      >
        {colors.map((color) => (
          <Wrap if={isAlphaColor(color)} key={color}>
            <AccentBox backgroundColor={alphaColorAccentBoxBackground(color)}>
              <Accordion color={color}>
                <Heading>{firstLetterToUppercase(color)}</Heading>
                <Content>Content</Content>
              </Accordion>
            </AccentBox>
          </Wrap>
        ))}
      </ColumnLayout>,
    );

    await testScreenshot("Accordion colors");
  },
);
