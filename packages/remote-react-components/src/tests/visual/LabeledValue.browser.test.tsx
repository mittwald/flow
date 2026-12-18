import { crossVersion, testEnvironments } from "@/tests/lib/environments";
import { alphaColorSurfaces } from "@/tests/lib/alphaColorSurfaces";
import { surfaceColorsSince } from "@/tests/lib/surfaceColorsSince";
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

test.skipIf(crossVersion({ below: surfaceColorsSince })).each(testEnvironments)(
  "LabeledValue colors (%s)",
  async ({ testScreenshot, render, components }) => {
    const {
      LabeledValue,
      Label,
      Content,
      CopyButton,
      ContextualHelpTrigger,
      Button,
      ContextualHelp,
      InlineCode,
      Link,
      Flex,
    } = components;
    await render(
      alphaColorSurfaces(components, () => (
        <Flex direction="column" gap="m">
          <LabeledValue>
            <Label>
              Content
              <ContextualHelpTrigger>
                <Button />
                <ContextualHelp />
              </ContextualHelpTrigger>
            </Label>
            <Content>Millennium Falcon</Content>
            <CopyButton text="Millennium Falcon" />
          </LabeledValue>
          <LabeledValue>
            <Label>InlineCode</Label>
            <InlineCode>127.0.0.1</InlineCode>
            <CopyButton text="127.0.0.1" />
          </LabeledValue>
          <LabeledValue>
            <Label>Link</Label>
            <Link>https://mittwald.de</Link>
            <CopyButton text="https://mittwald.de" />
          </LabeledValue>
        </Flex>
      )),
    );

    await testScreenshot("LabeledValue colors");
  },
);
