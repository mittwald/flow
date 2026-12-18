import { crossVersion, testEnvironments } from "@/tests/lib/environments";
import { test } from "vitest";
import { alphaColorSurfaces } from "@/tests/lib/alphaColorSurfaces";
import { surfaceColorsSince } from "@/tests/lib/surfaceColorsSince";

test.each(testEnvironments)(
  "Separator (%s)",
  async ({ testScreenshot, render, components }) => {
    const { Separator, Flex, Text } = components;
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

test.skipIf(crossVersion({ below: surfaceColorsSince })).each(testEnvironments)(
  "Separator colors (%s)",
  async ({ testScreenshot, render, components }) => {
    const { Flex, Separator, Text } = components;
    await render(
      alphaColorSurfaces(components, () => (
        <Flex direction="column" gap="m">
          <Text>Above</Text>
          <Separator />
          <Flex gap="m">
            <Text>Left</Text>
            <Separator orientation="vertical" />
            <Text>Right</Text>
          </Flex>
        </Flex>
      )),
    );

    await testScreenshot("Separator colors");
  },
);
