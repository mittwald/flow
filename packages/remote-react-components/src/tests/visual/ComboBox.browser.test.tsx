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
  "ComboBox (%s)",
  async ({
    testScreenshot,
    render,
    components: { Flex, ComboBox, Option, Label, FieldError, FieldDescription },
  }) => {
    await render(
      <Flex direction="column" gap="m">
        <ComboBox>
          <Label>Default</Label>
          <Option>Option 1</Option>
          <Option>Option 2</Option>
          <FieldDescription>FieldDescription</FieldDescription>
        </ComboBox>
        <ComboBox isInvalid>
          <Label>Invalid</Label>
          <Option>Option 1</Option>
          <Option>Option 2</Option>
          <FieldError>FieldError</FieldError>
        </ComboBox>
        <ComboBox isReadOnly>
          <Label>Readonly</Label>
          <Option>Option 1</Option>
          <Option>Option 2</Option>
        </ComboBox>
        <ComboBox isDisabled>
          <Label>Disabled</Label>
          <Option>Option 1</Option>
          <Option>Option 2</Option>
        </ComboBox>
        <ComboBox defaultInputValue=" A long time ago in a galaxy far, far away, the Rebel Alliance struck a decisive blow against the Galactic Empire. Rebel spies stole secret plans to the Empire's ultimate weapon, the Death Star, an armored station.">
          <Label>Label</Label>
        </ComboBox>
      </Flex>,
    );

    await testScreenshot("ComboBox");
  },
);

test.each(testEnvironments)(
  "ComboBox interaction (%s)",
  async ({
    testScreenshot,
    render,
    components: { ComboBox, Label, Option },
  }) => {
    await render(
      <ComboBox>
        <Label>Label</Label>
        <Option data-testid="option">Option 1</Option>
        <Option>Option 2</Option>
      </ComboBox>,
    );

    const input = page.getByLocator("input");
    const option = page.getByTestId("option");

    await userEvent.type(input, "o");

    await testScreenshot("ComboBox - options visible");

    await option.click();

    await testScreenshot("ComboBox - option selected");
  },
);

const colors = ["default", ...alphaColors] as const;

test.skipIf(crossVersion({ below: "1.10.0-next.2" })).each(testEnvironments)(
  "ComboBox colors (%s)",
  async ({
    testScreenshot,
    render,
    components: {
      ColumnLayout,
      Flex,
      Wrap,
      AccentBox,
      ComboBox,
      Label,
      FieldDescription,
      Option,
    },
  }) => {
    await render(
      <ColumnLayout s={[1, 1]} m={[1, 1, 1]} l={[1, 1, 1]}>
        {colors.map((color) => (
          <Wrap if={isAlphaColor(color)} key={color}>
            <AccentBox backgroundColor={alphaColorAccentBoxBackground(color)}>
              <Flex direction="column" gap="m">
                <ComboBox color={color} defaultSelectedKey="1">
                  <Label>{firstLetterToUppercase(color)}</Label>
                  <Option value="1">Option 1</Option>
                  <Option value="2">Option 2</Option>
                  <FieldDescription>Description</FieldDescription>
                </ComboBox>
                <ComboBox color={color}>
                  <Label>Empty</Label>
                  <Option value="1">Option 1</Option>
                  <Option value="2">Option 2</Option>
                </ComboBox>
              </Flex>
            </AccentBox>
          </Wrap>
        ))}
      </ColumnLayout>,
    );

    await testScreenshot("ComboBox colors");
  },
);
