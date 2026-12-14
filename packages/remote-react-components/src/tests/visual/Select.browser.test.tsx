import { crossVersion, testEnvironments } from "@/tests/lib/environments";
import { test } from "vitest";
import { page } from "vitest/browser";
import { alphaColorAccentBoxBackground } from "@/tests/lib/alphaColorAccentBoxBackground";
import {
  alphaColors,
  isAlphaColor,
} from "@mittwald/flow-react-components/internal";
import { firstLetterToUppercase } from "@/tests/lib/firstLetterToUppercase";

test.each(testEnvironments)(
  "Select (%s)",
  async ({
    testScreenshot,
    render,
    components: { Flex, Select, Option, Label, FieldError, FieldDescription },
  }) => {
    await render(
      <Flex direction="column" gap="m">
        <Select isRequired>
          <Label>Default</Label>
          <Option>Option 1</Option>
          <Option>Option 2</Option>
          <FieldDescription>FieldDescription</FieldDescription>
        </Select>
        <Select isInvalid>
          <Label>Invalid</Label>
          <Option>Option 1</Option>
          <Option>Option 2</Option>
          <FieldError>FieldError</FieldError>
        </Select>
        <Select isReadOnly>
          <Label>Readonly</Label>
          <Option>Option 1</Option>
          <Option>Option 2</Option>
        </Select>
        <Select isDisabled>
          <Label>Disabled</Label>
          <Option>Option 1</Option>
          <Option>Option 2</Option>
        </Select>
        <Select value="1">
          <Label>Label</Label>
          <Option value="1">
            A long time ago in a galaxy far, far away, the Rebel Alliance struck
            a decisive blow against the Galactic Empire. Rebel spies managed to
            steal secret plans to the Empire's ultimate weapon, the Death Star,
            hidden on Scarif.
          </Option>
        </Select>
      </Flex>,
    );

    await testScreenshot("Select");
  },
);

test.each(testEnvironments)(
  "Select interaction (%s)",
  async ({
    testScreenshot,
    render,
    components: { Select, Label, Option, Badge },
  }) => {
    await render(
      <Select>
        <Label>Label</Label>
        <Option data-testid="option" textValue="Option 1">
          Option 1 <Badge>Badge</Badge>
        </Option>
        <Option textValue="Option 2">Option 2</Option>
      </Select>,
    );

    const select = page.getByLocator("button");
    const option = page.getByTestId("option");

    await select.click();

    await testScreenshot("Select interaction - options visible");

    await option.click();

    await testScreenshot("Select interaction - option selected");
  },
);

test.each(testEnvironments)(
  "Select multiple (%s)",
  async ({ testScreenshot, render, components: { Select, Label, Option } }) => {
    await render(
      <Select selectionMode="multiple">
        <Label>Label</Label>
        <Option data-testid="option1">Option 1</Option>
        <Option data-testid="option2">Option 2</Option>
        <Option>Option 3</Option>
      </Select>,
    );

    const select = page.getByLocator("button");
    const option1 = page.getByTestId("option1");
    const option2 = page.getByTestId("option2");

    await select.click();

    await testScreenshot("Select multiple - options visible");

    await option1.click();
    await option2.click();

    await testScreenshot("Select multiple - option selected");
  },
);

const colors = ["default", ...alphaColors] as const;

test.skipIf(crossVersion({ below: "1.10.0-next.2" })).each(testEnvironments)(
  "Select colors (%s)",
  async ({
    testScreenshot,
    render,
    components: {
      ColumnLayout,
      Flex,
      Wrap,
      AccentBox,
      Select,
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
                <Select color={color} defaultValue="1">
                  <Label>{firstLetterToUppercase(color)}</Label>
                  <Option value="1">Option 1</Option>
                  <Option value="2">Option 2</Option>
                  <FieldDescription>Description</FieldDescription>
                </Select>
                <Select color={color}>
                  <Label>Empty</Label>
                  <Option value="1">Option 1</Option>
                  <Option value="2">Option 2</Option>
                </Select>
              </Flex>
            </AccentBox>
          </Wrap>
        ))}
      </ColumnLayout>,
    );

    await testScreenshot("Select colors");
  },
);
