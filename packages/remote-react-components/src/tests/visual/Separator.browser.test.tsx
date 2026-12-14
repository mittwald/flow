import { crossVersion, testEnvironments } from "@/tests/lib/environments";
import { test } from "vitest";
import { alphaColorAccentBoxBackground } from "@/tests/lib/alphaColorAccentBoxBackground";
import { firstLetterToUppercase } from "@/tests/lib/firstLetterToUppercase";
import {
  alphaColors,
  isAlphaColor,
} from "@mittwald/flow-react-components/internal";

test.each(testEnvironments)(
  "Separator (%s)",
  async ({ testScreenshot, render, components: { Separator, Flex, Text } }) => {
    await render(
      <Flex direction="column" gap="xl">
        <Flex gap="m" direction="column">
          <Text align="center">
            A long time ago in a galaxy far, far away, the Rebel Alliance struck
            a blow against the Galactic Empire. Rebel spies stole secret plans
            to the Death Star, the Empire's ultimate weapon, from the fortress
            world of Scarif.
          </Text>
          <Separator />
          <Text align="center">
            A long time ago in a galaxy far, far away, the Rebel Alliance struck
            a blow against the Galactic Empire. Rebel spies stole secret plans
            to the Death Star, the Empire's ultimate weapon, from the fortress
            world of Scarif.
          </Text>
        </Flex>
        <Flex gap="m">
          <Text align="center">
            A long time ago in a galaxy far, far away, the Rebel Alliance struck
            a blow against the Galactic Empire. Rebel spies stole secret plans
            to the Death Star, the Empire's ultimate weapon, from the fortress
            world of Scarif.
          </Text>
          <Separator orientation="vertical" />
          <Text align="center">
            A long time ago in a galaxy far, far away, the Rebel Alliance struck
            a blow against the Galactic Empire. Rebel spies stole secret plans
            to the Death Star, the Empire's ultimate weapon, from the fortress
            world of Scarif.
          </Text>
        </Flex>
      </Flex>,
    );

    await testScreenshot("Separator");
  },
);

test.skipIf(crossVersion({ below: "1.10.0-next.2" })).each(testEnvironments)(
  "Separator colors (%s)",
  async ({
    testScreenshot,
    render,
    components: { ColumnLayout, Flex, Wrap, AccentBox, Text, Separator },
  }) => {
    await render(
      <ColumnLayout s={[1, 1]} m={[1, 1, 1]} l={[1, 1, 1]}>
        {(["default", ...alphaColors] as const).map((color) => (
          <Wrap if={isAlphaColor(color)} key={color}>
            <AccentBox
              color={color}
              backgroundColor={alphaColorAccentBoxBackground(color)}
            >
              <Flex direction="column" gap="m">
                <Text>{firstLetterToUppercase(color)}</Text>
                <Separator />
                <Text>Text</Text>
              </Flex>
            </AccentBox>
          </Wrap>
        ))}
      </ColumnLayout>,
    );

    await testScreenshot("Separator colors");
  },
);
