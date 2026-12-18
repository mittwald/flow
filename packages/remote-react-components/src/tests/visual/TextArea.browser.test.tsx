import { crossVersion, testEnvironments } from "@/tests/lib/environments";
import { alphaColorSurfaces } from "@/tests/lib/alphaColorSurfaces";
import { surfaceColorsSince } from "@/tests/lib/surfaceColorsSince";
import { test } from "vitest";
import { page, userEvent } from "vitest/browser";

test.each(testEnvironments)(
  "TextArea states (%s)",
  async ({
    testScreenshot,
    render,
    components: {
      Flex,
      TextArea,
      Label,
      FieldError,
      FieldDescription,
      ContextualHelpTrigger,
      ContextualHelp,
      Button,
    },
  }) => {
    await render(
      <Flex direction="column" gap="m">
        <TextArea rows={1} isRequired>
          <Label>
            Default
            <ContextualHelpTrigger>
              <Button />
              <ContextualHelp />
            </ContextualHelpTrigger>
          </Label>
          <FieldDescription>FieldDescription</FieldDescription>
        </TextArea>
        <TextArea rows={1} showCharacterCount>
          <Label>With character count</Label>
        </TextArea>
        <TextArea rows={1} isInvalid>
          <Label>Invalid</Label>
          <FieldError>FieldError</FieldError>
        </TextArea>
        <TextArea rows={1} isReadOnly>
          <Label>Readonly</Label>
        </TextArea>
        <TextArea rows={1} isDisabled>
          <Label>Disabled</Label>
          <FieldDescription>FieldDescription</FieldDescription>
        </TextArea>
        <TextArea rows={1} allowResize>
          <Label>Resizeable</Label>
        </TextArea>
      </Flex>,
    );

    await testScreenshot("TextArea states");
  },
);

test.each(testEnvironments)(
  "TextArea interaction (%s)",
  async ({ testScreenshot, render, components: { TextArea, Label } }) => {
    await render(
      <TextArea autoResizeMaxRows={3} rows={2}>
        <Label>Label</Label>
      </TextArea>,
    );

    const input = page.getByLocator("textarea");

    await userEvent.type(input, "A{Enter}B{Enter}C{Enter}D");

    /**
     * Scroll textarea to the end, because textarea with max-height and padding
     * does not scroll to the "full" end when adding new lines
     */
    input.element().scroll({
      top: 1000,
    });

    await testScreenshot("TextArea - text entered");
  },
);

test.each(testEnvironments)(
  "TextArea auto resize with an initial value (%s)",
  async ({ testScreenshot, render, components: { TextArea, Label } }) => {
    await render(
      <TextArea
        autoResizeMaxRows={5}
        rows={1}
        defaultValue={"Alderaan\nis\npeaceful\nwe\nhave no weapons"}
      >
        <Label>Label</Label>
      </TextArea>,
    );

    await testScreenshot("TextArea - initial value");
  },
);

test.skipIf(crossVersion({ below: surfaceColorsSince })).each(testEnvironments)(
  "TextArea colors (%s)",
  async ({ testScreenshot, render, components }) => {
    const { TextArea, Label, FieldDescription } = components;
    await render(
      alphaColorSurfaces(components, () => (
        <TextArea defaultValue="Value">
          <Label>Label</Label>
          <FieldDescription>FieldDescription</FieldDescription>
        </TextArea>
      )),
    );

    await testScreenshot("TextArea colors");
  },
);
