import { crossVersion, testEnvironments } from "@/tests/lib/environments";
import { test } from "vitest";
import { alphaColorSurfaces } from "@/tests/lib/alphaColorSurfaces";
import { surfaceColorsSince } from "@/tests/lib/surfaceColorsSince";

test.each(testEnvironments)(
  "Checkbox states (%s)",
  async ({ testScreenshot, render, components }) => {
    const { Flex, Checkbox, Text } = components;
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

test.skipIf(crossVersion({ below: surfaceColorsSince })).each(testEnvironments)(
  "Checkbox colors (%s)",
  async ({ testScreenshot, render, components }) => {
    const { Checkbox, Flex } = components;
    await render(
      alphaColorSurfaces(components, () => (
        <Flex direction="column" gap="s">
          <Checkbox>Default</Checkbox>
          <Checkbox isSelected>Selected</Checkbox>
        </Flex>
      )),
    );

    await testScreenshot("Checkbox colors");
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
