import { crossVersion, testEnvironments } from "@/tests/lib/environments";
import { test } from "vitest";
import { page, userEvent } from "vitest/browser";
import { alphaColorAccentBoxBackground } from "@/tests/lib/alphaColorAccentBoxBackground";
import {
  alphaColors,
  isAlphaColor,
} from "@mittwald/flow-react-components/internal";
import { firstLetterToUppercase } from "@/tests/lib/firstLetterToUppercase";

test.each(testEnvironments)(
  "MarkdownEditor states (%s)",
  async ({
    testScreenshot,
    render,
    components: { Button, IconPlus, Flex, MarkdownEditor, Label, FieldError },
  }) => {
    await render(
      <Flex direction="column" gap="m">
        <MarkdownEditor rows={1}>
          <Label>Default</Label>
        </MarkdownEditor>
        <MarkdownEditor rows={1} showCharacterCount>
          <Label>With character count</Label>
        </MarkdownEditor>
        <MarkdownEditor rows={1} isInvalid>
          <Label>Invalid</Label>
          <FieldError>FieldError</FieldError>
        </MarkdownEditor>
        <MarkdownEditor rows={1} isReadOnly>
          <Label>Readonly</Label>
        </MarkdownEditor>
        <MarkdownEditor rows={1} isDisabled>
          <Label>Disabled</Label>
        </MarkdownEditor>
      </Flex>,
    );

    await testScreenshot("MarkdownEditor states");

    await render(
      <MarkdownEditor rows={1}>
        <Label>Custom toolbar button</Label>
        <Button>
          <IconPlus />
        </Button>
      </MarkdownEditor>,
    );

    await testScreenshot("MarkdownEditor states - custom button");
  },
);

// accept and uploadFile exist from 1.4.0 (and 1.3.0-next.24), not on the 1.3 line.
test.skipIf(crossVersion({ below: "1.4.0-next.0" })).each(testEnvironments)(
  "MarkdownEditor attachment button (%s)",
  async ({ testScreenshot, render, components: { MarkdownEditor, Label } }) => {
    await render(
      <MarkdownEditor
        rows={1}
        accept="image/*"
        uploadFile={async () => ({ url: "https://example.com/a.png" })}
      >
        <Label>With attachment button</Label>
      </MarkdownEditor>,
    );

    await testScreenshot("MarkdownEditor states - attachment button");
  },
);

test.each(testEnvironments)(
  "MarkdownEditor interaction (%s)",
  async ({ testScreenshot, render, components: { MarkdownEditor, Label } }) => {
    await render(
      <MarkdownEditor autoResizeMaxRows={3} rows={2}>
        <Label>Label</Label>
      </MarkdownEditor>,
    );

    const input = page.getByLocator("textarea");
    const preview = page.getByText("Preview");

    await userEvent.type(input, "A{Enter}**B**{Enter}C{Enter}D");
    input.element().scroll({
      top: 1000,
    });

    await testScreenshot("MarkdownEditor - text entered");

    await preview.click();

    await testScreenshot("MarkdownEditor - preview");
  },
);

const colors = ["default", ...alphaColors] as const;

test.skipIf(crossVersion({ below: "1.10.0-next.2" })).each(testEnvironments)(
  "MarkdownEditor colors (%s)",
  async ({
    testScreenshot,
    render,
    components: {
      ColumnLayout,
      Wrap,
      AccentBox,
      MarkdownEditor,
      Label,
      FieldDescription,
    },
  }) => {
    await render(
      <ColumnLayout s={[1, 1]} m={[1, 1]} l={[1, 1]}>
        {colors.map((color) => (
          <Wrap if={isAlphaColor(color)} key={color}>
            <AccentBox backgroundColor={alphaColorAccentBoxBackground(color)}>
              <MarkdownEditor color={color} rows={1} defaultValue="**Value**">
                <Label>{firstLetterToUppercase(color)}</Label>
                <FieldDescription>Description</FieldDescription>
              </MarkdownEditor>
            </AccentBox>
          </Wrap>
        ))}
      </ColumnLayout>,
    );

    await testScreenshot("MarkdownEditor colors");
  },
);
