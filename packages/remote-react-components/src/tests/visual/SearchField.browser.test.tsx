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

const colors = ["default", ...alphaColors] as const;

test.skipIf(crossVersion({ below: "1.10.0-next.2" })).each(testEnvironments)(
  "SearchField colors (%s)",
  async ({
    testScreenshot,
    render,
    components: {
      ColumnLayout,
      Flex,
      Wrap,
      AccentBox,
      SearchField,
      Label,
      FieldDescription,
    },
  }) => {
    await render(
      <ColumnLayout s={[1, 1]} m={[1, 1, 1]} l={[1, 1, 1]}>
        {colors.map((color) => (
          <Wrap if={isAlphaColor(color)} key={color}>
            <AccentBox backgroundColor={alphaColorAccentBoxBackground(color)}>
              <Flex direction="column" gap="m">
                <SearchField color={color} defaultValue="Value">
                  <Label>{firstLetterToUppercase(color)}</Label>
                  <FieldDescription>Description</FieldDescription>
                </SearchField>
                <SearchField color={color}>
                  <Label>Empty</Label>
                </SearchField>
              </Flex>
            </AccentBox>
          </Wrap>
        ))}
      </ColumnLayout>,
    );

    await testScreenshot("SearchField colors");
  },
);
