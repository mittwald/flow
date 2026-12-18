import { crossVersion, testEnvironments } from "@/tests/lib/environments";
import { alphaColorSurfaces } from "@/tests/lib/alphaColorSurfaces";
import { surfaceColorsSince } from "@/tests/lib/surfaceColorsSince";
import { test } from "vitest";
import { page } from "vitest/browser";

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

test.skipIf(crossVersion({ below: surfaceColorsSince })).each(testEnvironments)(
  "Select colors (%s)",
  async ({ testScreenshot, render, components }) => {
    const { Select, Option, Label, FieldDescription } = components;
    await render(
      alphaColorSurfaces(components, () => (
        <Select value="1">
          <Label>Label</Label>
          <FieldDescription>FieldDescription</FieldDescription>
          <Option value="1">Option</Option>
        </Select>
      )),
    );

    await testScreenshot("Select colors");
  },
);
