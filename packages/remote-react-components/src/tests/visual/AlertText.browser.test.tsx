import { crossVersion, testEnvironments } from "@/tests/lib/environments";
import { alphaColorSurfaces } from "@/tests/lib/alphaColorSurfaces";
import { surfaceColorsSince } from "@/tests/lib/surfaceColorsSince";
import { test } from "vitest";
import { firstLetterToUppercase } from "@/tests/lib/firstLetterToUppercase";
import { statusTypes } from "@mittwald/flow-react-components/internal";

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

// Older versions render these without their colors.
test.skipIf(crossVersion({ below: surfaceColorsSince })).each(testEnvironments)(
  "AlertText colors (%s)",
  async ({ testScreenshot, render, components }) => {
    const { AlertText, Flex } = components;
    await render(
      alphaColorSurfaces(components, () => (
        <Flex direction="column" gap="s">
          {statusTypes.map((status) => (
            <AlertText key={status} status={status}>
              {firstLetterToUppercase(status)}
            </AlertText>
          ))}
        </Flex>
      )),
    );

    await testScreenshot("AlertText colors");
  },
);
