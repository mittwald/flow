import { crossVersion, testEnvironments } from "@/tests/lib/environments";
import { alphaColorSurfaces } from "@/tests/lib/alphaColorSurfaces";
import { surfaceColorsSince } from "@/tests/lib/surfaceColorsSince";
import { test } from "vitest";
import { page } from "vitest/browser";

test.each(testEnvironments)(
  "Slider states (%s)",
  async ({
    testScreenshot,
    render,
    components: { Flex, Slider, Label, FieldError, FieldDescription },
  }) => {
    await render(
      <Flex direction="column" gap="m">
        <Slider defaultValue={20}>
          <Label>Default</Label>
          <FieldDescription>FieldDescription</FieldDescription>
        </Slider>
        <Slider isInvalid>
          <Label>Invalid</Label>
          <FieldError>FieldError</FieldError>
        </Slider>
        <Slider isReadOnly defaultValue={20}>
          <Label>Readonly</Label>
        </Slider>
        <Slider isDisabled defaultValue={20}>
          <Label>Disabled</Label>
        </Slider>
      </Flex>,
    );

    await testScreenshot("Slider states");
  },
);

test.each(testEnvironments)(
  "Slider interaction (%s)",
  async ({ testScreenshot, render, components: { Slider, Label } }) => {
    await render(
      <Slider defaultValue={2} minValue={0} maxValue={4} showInitialMarker>
        <Label>Label</Label>
      </Slider>,
    );

    const increment = page.getByLocator("[aria-label='Increment value']");
    const decrement = page.getByLocator("[aria-label='Decrement value']");

    await increment.click();
    await increment.click();
    await increment.click();

    await testScreenshot("Slider interaction - incremented");

    await decrement.click();

    await testScreenshot("Slider interaction - decremented");
  },
);

// Older versions render these without their colors.
test.skipIf(crossVersion({ below: surfaceColorsSince })).each(testEnvironments)(
  "Slider colors (%s)",
  async ({ testScreenshot, render, components }) => {
    const { Slider, Label, FieldDescription } = components;
    await render(
      alphaColorSurfaces(components, () => (
        <Slider defaultValue={20} showInitialMarker>
          <Label>Label</Label>
          <FieldDescription>FieldDescription</FieldDescription>
        </Slider>
      )),
    );

    await testScreenshot("Slider colors");
  },
);
