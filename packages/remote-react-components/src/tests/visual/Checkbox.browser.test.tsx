import { crossVersion, testEnvironments } from "@/tests/lib/environments";
import { alphaColorAccentBoxBackground } from "@/tests/lib/alphaColorAccentBoxBackground";
import {
  alphaColors,
  isAlphaColor,
} from "@mittwald/flow-react-components/internal";
import { test } from "vitest";

const colors = ["default", ...alphaColors] as const;

test.each(testEnvironments)(
  "Checkbox states (%s)",
  async ({ testScreenshot, render, components: { Flex, Checkbox, Text } }) => {
    await render(
      <Flex direction="column" gap="m">
        <Checkbox>Default</Checkbox>
        <Checkbox isSelected>Selected</Checkbox>
        <Checkbox isIndeterminate>Indeterminate</Checkbox>
        <Checkbox isReadOnly>Readonly</Checkbox>
        <Checkbox isDisabled>Disabled</Checkbox>
        <Checkbox isDisabled isSelected>
          Disabled Selected
        </Checkbox>
        {/* Emphasis in a disabled label stays disabled */}
        <Checkbox isDisabled>
          Disabled{" "}
          <Text>
            with <strong>Emphasis</strong>
          </Text>
        </Checkbox>
      </Flex>,
    );

    await testScreenshot("Checkbox states");
  },
);

// Element tree comparable from alpha.884 (CheckboxButton wrapper divs changed).
test.skipIf(crossVersion({ below: "0.2.0-alpha.884" })).each(testEnvironments)(
  "Checkbox edge cases(%s)",
  async ({ testScreenshot, render, components: { Checkbox } }) => {
    await render(
      <Checkbox>
        A long time ago in a galaxy far, far away, the Rebel Alliance struck a
        decisive blow against the Galactic Empire. Rebel spies managed to steal
        secret plans to the Empire's ultimate weapon, the Death Star, an armored
        space station with enough power to destroy an entire planet. Pursued by
        agents, Leia races home.
      </Checkbox>,
    );

    await testScreenshot("Checkbox edge cases");
  },
);

// The color prop ships after 1.9.0-next.1.
test.skipIf(crossVersion({ below: "1.9.0-next.2" })).each(testEnvironments)(
  "Checkbox colors (%s)",
  async ({
    testScreenshot,
    render,
    components: { Flex, AccentBox, Wrap, Checkbox },
  }) => {
    await render(
      <Flex gap="m">
        {colors.map((color) => (
          <Wrap if={isAlphaColor(color)} key={color}>
            <AccentBox backgroundColor={alphaColorAccentBoxBackground(color)}>
              <Flex direction="column" gap="s">
                <Checkbox color={color}>Default</Checkbox>
                <Checkbox color={color} isSelected>
                  Selected
                </Checkbox>
              </Flex>
            </AccentBox>
          </Wrap>
        ))}
      </Flex>,
    );

    await testScreenshot("Checkbox colors");
  },
);
