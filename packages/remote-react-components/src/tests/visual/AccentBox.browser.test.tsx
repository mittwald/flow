import { test } from "vitest";
import { userEvent } from "vitest/browser";
import { waitForFocusInTheScenario } from "@/tests/lib/scenarioFocus";
import { testEnvironments } from "@/tests/lib/environments";
import { firstLetterToUppercase } from "@/tests/lib/firstLetterToUppercase";
import gopher from "@/tests/assets/gopher.webp";

const backgroundColors = [
  "neutral",
  "blue",
  "navy",
  "lilac",
  "sage",
  "salmon",
  "gradient-navy",
  "gradient-sage",
  "gradient-lilac",
  "gradient-salmon",
] as const;

test.each(testEnvironments)(
  "AccentBox colors (%s)",
  async ({
    testScreenshot,
    render,
    components: { ColumnLayout, AccentBox, Section, Heading, Text, Link },
  }) => {
    // Three columns: ten boxes in one or two columns outgrow the screenshot
    await render(
      <ColumnLayout l={[1, 1, 1]}>
        {backgroundColors.map((backgroundColor) => (
          <AccentBox key={backgroundColor} backgroundColor={backgroundColor}>
            <Section>
              <Heading>{firstLetterToUppercase(backgroundColor)}</Heading>
              <Text>Text</Text>
              <Link>Link</Link>
            </Section>
          </AccentBox>
        ))}
      </ColumnLayout>,
    );

    await testScreenshot("AccentBox colors");
  },
);

test.each(testEnvironments)(
  "AccentBox content (%s)",
  async ({
    testScreenshot,
    render,
    components: {
      ColumnLayout,
      AccentBox,
      Section,
      Heading,
      Content,
      Text,
      InlineCode,
      Badge,
      CopyButton,
      ActionGroup,
      Button,
      TextField,
      Label,
      FieldDescription,
    },
  }) => {
    await render(
      <ColumnLayout l={[1, 1, 1]} columnGap="xl">
        <AccentBox>
          <Section>
            <Heading>
              Heading
              <Badge>Badge</Badge>
            </Heading>
            <Content>
              <Text>
                Text with <InlineCode>InlineCode</InlineCode>
              </Text>
            </Content>
            <Badge>Badge</Badge>
            <CopyButton text="InlineCode" />
            <ActionGroup>
              <Button color="secondary" variant="soft">
                Secondary
              </Button>
              <Button>Primary</Button>
            </ActionGroup>
          </Section>
        </AccentBox>
        <AccentBox backgroundColor="lilac" color="dark">
          <Section>
            <Content>
              <Text>Text in Content</Text>
            </Content>
            <TextField>
              <Label>TextField</Label>
              <FieldDescription>FieldDescription</FieldDescription>
            </TextField>
            <ActionGroup>
              <Button>Solid</Button>
              <Button variant="plain">Plain</Button>
              <Button variant="outline" color="danger">
                Outline danger
              </Button>
            </ActionGroup>
          </Section>
        </AccentBox>
      </ColumnLayout>,
    );

    await testScreenshot("AccentBox content");
  },
);

test.each(testEnvironments)(
  "AccentBox edge cases (%s)",
  async ({
    testScreenshot,
    render,
    components: {
      AccentBox,
      Section,
      Heading,
      Text,
      Link,
      LayoutCard,
      ColumnLayout,
    },
  }) => {
    await render(
      <ColumnLayout l={[1, 1]}>
        <LayoutCard>
          <AccentBox>
            <Section>
              <Heading>In LayoutCard</Heading>
              <Text>Text</Text>
              <Link>Link</Link>
            </Section>
          </AccentBox>
        </LayoutCard>
        <Link>
          <AccentBox>
            <Section>
              <Heading>With Link</Heading>
              <Text>Text</Text>
              <Link>Link</Link>
            </Section>
          </AccentBox>
        </Link>
        <Link target="_blank">
          <LayoutCard>
            <AccentBox>
              <Section>
                <Heading>With Link in LayoutCard</Heading>
                <Text>Text</Text>
                <Link>Link</Link>
              </Section>
            </AccentBox>
          </LayoutCard>
        </Link>
        <AccentBox backgroundColor="#a5e86b" color="dark-static">
          <Section>
            <Heading>Custom color</Heading>
            <Text>Text</Text>
            <Link>Link</Link>
          </Section>
        </AccentBox>
        <AccentBox
          backgroundImage={gopher}
          backgroundPosition="center"
          backgroundSize="contain"
          color="light-static"
          aspectRatio={2}
        >
          <Section>
            <Heading>Background image</Heading>
            <Text>Text</Text>
            <Link>Link</Link>
          </Section>
        </AccentBox>
      </ColumnLayout>,
    );

    await testScreenshot("AccentBox edge cases");
  },
);

test.each(testEnvironments)(
  "AccentBox action (%s)",
  async ({
    testScreenshot,
    render,
    components: {
      AccentBox,
      Section,
      Heading,
      Text,
      Link,
      Button,
      ColumnLayout,
    },
  }) => {
    await render(
      <ColumnLayout columnGap="xl">
        <AccentBox backgroundColor="blue">
          <Section>
            <Heading>Focused link action</Heading>
            <Text>Text</Text>
            <Link slot="action" href="#">
              Link
            </Link>
          </Section>
        </AccentBox>
        <AccentBox backgroundColor="gradient-navy">
          <Section>
            <Heading>Button action</Heading>
            <Text>Text</Text>
            <Button slot="action">Button</Button>
            <Link>Nested link</Link>
          </Section>
        </AccentBox>
      </ColumnLayout>,
    );

    await userEvent.keyboard("{tab}");
    await waitForFocusInTheScenario();

    await testScreenshot("AccentBox action");
  },
);
