import { crossVersion, testEnvironments } from "@/tests/lib/environments";
import { alphaColorSurfaces } from "@/tests/lib/alphaColorSurfaces";
import { surfaceColorsSince } from "@/tests/lib/surfaceColorsSince";
import { test } from "vitest";
import { page, userEvent } from "vitest/browser";

test.each(testEnvironments)(
  "SearchField states (%s)",
  async ({
    testScreenshot,
    render,
    components: {
      Flex,
      SearchField,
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
        <SearchField isRequired>
          <Label>
            Default
            <ContextualHelpTrigger>
              <Button />
              <ContextualHelp />
            </ContextualHelpTrigger>
          </Label>
          <FieldDescription>FieldDescription</FieldDescription>
        </SearchField>
        <SearchField isInvalid>
          <Label>Invalid</Label>
          <FieldError>FieldError</FieldError>
        </SearchField>
        <SearchField isReadOnly>
          <Label>Readonly</Label>
        </SearchField>
        <SearchField isDisabled>
          <Label>Disabled</Label>
        </SearchField>
      </Flex>,
    );

    await testScreenshot("SearchField states");
  },
);

test.each(testEnvironments)(
  "SearchField interaction (%s)",
  async ({ testScreenshot, render, components: { SearchField, Label } }) => {
    await render(
      <SearchField>
        <Label>Label</Label>
      </SearchField>,
    );

    const input = page.getByLocator("input");

    await userEvent.type(input, "asdf");

    await testScreenshot("SearchField interaction - text entered");
  },
);

test.skipIf(crossVersion({ below: surfaceColorsSince })).each(testEnvironments)(
  "SearchField colors (%s)",
  async ({ testScreenshot, render, components }) => {
    const { SearchField, Label, FieldDescription } = components;
    await render(
      alphaColorSurfaces(components, () => (
        <SearchField defaultValue="Value">
          <Label>Label</Label>
          <FieldDescription>FieldDescription</FieldDescription>
        </SearchField>
      )),
    );

    await testScreenshot("SearchField colors");
  },
);
