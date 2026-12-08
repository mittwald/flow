import { crossVersion, testEnvironments } from "@/tests/lib/environments";
import { alphaColorAccentBoxBackground } from "@/tests/lib/alphaColorAccentBoxBackground";
import {
  alphaColors,
  isAlphaColor,
} from "@mittwald/flow-react-components/internal";
import { test } from "vitest";
import { page } from "vitest/browser";

const colors = ["default", ...alphaColors] as const;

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

test.skipIf(crossVersion({ below: "1.9.0-next.15" })).each(testEnvironments)(
  "Slider colors (%s)",
  async ({
    testScreenshot,
    render,
    components: { Flex, AccentBox, Wrap, Slider, Label },
  }) => {
    await render(
      <Flex direction="column" gap="m">
        {colors.map((color) => (
          <Wrap if={isAlphaColor(color)} key={color}>
            <AccentBox backgroundColor={alphaColorAccentBoxBackground(color)}>
              <Slider color={color} defaultValue={20}>
                <Label>Label</Label>
              </Slider>
            </AccentBox>
          </Wrap>
        ))}
      </Flex>,
    );

    await testScreenshot("Slider colors");
  },
);
