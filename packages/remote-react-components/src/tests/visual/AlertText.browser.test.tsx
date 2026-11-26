import { crossVersion, testEnvironments } from "@/tests/lib/environments";
import { test } from "vitest";
import { alphaColorAccentBoxBackground } from "@/tests/lib/alphaColorAccentBoxBackground";
import { firstLetterToUppercase } from "@/tests/lib/firstLetterToUppercase";
import {
  alphaColors,
  isAlphaColor,
  statusTypes,
} from "@mittwald/flow-react-components/internal";

test.each(testEnvironments)(
  "AlertText (%s)",
  async ({
    testScreenshot,
    render,
    components: { Flex, AlertText, Text, Heading },
  }) => {
    await render(
      <Flex direction="column" gap="m">
        {statusTypes.map((status) => (
          <AlertText key={status} status={status}>
            {firstLetterToUppercase(status)}
          </AlertText>
        ))}
        <Flex direction="column">
          <AlertText>
            A long time ago in a galaxy far, far away, the Rebel Alliance struck
            a decisive blow against the Galactic Empire. Rebel spies managed to
            steal secret plans to the Empire's ultimate weapon, the Death Star,
            an armored space station.
          </AlertText>
          <Text>
            A long time ago in a galaxy far, far away the Rebel Alliance struck
            a blow against the Empire
            <AlertText>
              A long time ago in a galaxy far, far away the Rebel Alliance
              struck a blow against the Empire
            </AlertText>
            A long time ago in a galaxy far, far away the Rebel Alliance struck
            a blow against the Empire
          </Text>
          <Heading>
            <AlertText>
              A long time ago in a galaxy far, far away the Empire finally fell
            </AlertText>
          </Heading>
        </Flex>
      </Flex>,
    );

    await testScreenshot("AlertText");
  },
);

const colors = ["default", ...alphaColors] as const;

// The color prop ships after 1.9.0-next.1.
test.skipIf(crossVersion({ below: "1.9.0-next.2" })).each(testEnvironments)(
  "AlertText colors (%s)",
  async ({
    testScreenshot,
    render,
    components: { Flex, Wrap, AccentBox, AlertText },
  }) => {
    await render(
      <Flex gap="m">
        {colors.map((color) => (
          <Wrap if={isAlphaColor(color)} key={color}>
            <AccentBox backgroundColor={alphaColorAccentBoxBackground(color)}>
              <AlertText status="danger" color={color}>
                {firstLetterToUppercase(color)}
              </AlertText>
            </AccentBox>
          </Wrap>
        ))}
      </Flex>,
    );

    await testScreenshot("AlertText colors");
  },
);
