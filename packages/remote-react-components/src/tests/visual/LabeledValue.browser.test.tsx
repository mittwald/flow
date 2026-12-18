import { testEnvironments } from "@/tests/lib/environments";
import { test } from "vitest";

test.each(testEnvironments)(
  "LabeledValue (%s)",
  async ({
    testScreenshot,
    render,
    components: {
      Flex,
      Label,
      ColumnLayout,
      LabeledValue,
      Content,
      CopyButton,
      InlineCode,
      Link,
      Button,
      ContextualHelpTrigger,
      ContextualHelp,
      Text,
    },
  }) => {
    await render(
      <Flex direction="column" gap="m">
        <ColumnLayout>
          <LabeledValue>
            <Label>Label</Label>
            <Content>Content</Content>
            <CopyButton text="Content" />
          </LabeledValue>
          <LabeledValue>
            <Label>Label</Label>
            <InlineCode>InlineCode</InlineCode>
            <CopyButton text="InlineCode" />
          </LabeledValue>
          <LabeledValue>
            <Label>Label</Label>
            <Text>
              <InlineCode>InlineCode</InlineCode>
            </Text>
            <CopyButton text="InlineCode" />
          </LabeledValue>
          <LabeledValue>
            <Label>Label</Label>
            <Link>Link</Link>
            <CopyButton text="Link" />
          </LabeledValue>
          <LabeledValue>
            <Label>Label</Label>
            <Button>Button</Button>
          </LabeledValue>
          <LabeledValue>
            <Label>
              Label
              <ContextualHelpTrigger>
                <Button />
                <ContextualHelp />
              </ContextualHelpTrigger>
            </Label>
            <Text>Text</Text>
          </LabeledValue>
        </ColumnLayout>
        <LabeledValue>
          <Label>
            A long time ago in a galaxy far, far away, the Rebel Alliance struck
            a decisive blow against the Galactic Empire. Rebel spies managed to
            steal secret plans to the Empire's ultimate weapon, the Death Star.
          </Label>
          <Content>
            A long time ago in a galaxy far, far away, the Rebel Alliance struck
            a decisive blow against the Galactic Empire. Rebel spies managed to
            steal secret plans to the Empire's ultimate weapon, the Death Star.
          </Content>
          <CopyButton text="Content" />
        </LabeledValue>
      </Flex>,
    );

    await testScreenshot("LabeledValue");
  },
);

test.each(testEnvironments)(
  "LabeledValue on colored backgrounds (%s)",
  async ({
    testScreenshot,
    render,
    components: { Flex, AccentBox, Label, LabeledValue, Content, Text },
  }) => {
    await render(
      <Flex direction="column" gap="m">
        {(["neutral", "salmon", "gradient-lilac"] as const).map((color) => (
          <AccentBox key={color} backgroundColor={color}>
            <Flex gap="l">
              <LabeledValue>
                <Label>Label</Label>
                <Content>Content</Content>
              </LabeledValue>
              <LabeledValue>
                <Label>Label</Label>
                <Text>Text</Text>
              </LabeledValue>
              <Text>
                Body text with <strong>emphasis</strong>
              </Text>
            </Flex>
          </AccentBox>
        ))}
      </Flex>,
    );

    await testScreenshot("LabeledValue on colored backgrounds");
  },
);
